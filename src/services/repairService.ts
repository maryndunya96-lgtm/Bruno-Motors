import { supabase } from '@/lib/supabase';
import { getSignedUrl, removeObject, uploadImage, type UploadAsset } from '@/lib/storage';
import type {
  AdminRepairRow,
  Profile,
  RepairBooking,
  RepairImage,
  RepairImageWithUrl,
  RepairWithService,
  Service,
} from '@/types';
import type { RepairStatus } from '@/types/database';

export type CreateRepairInput = {
  serviceId: string;
  vehicleRegistration: string;
  vehicleMake: string;
  vehicleModel: string;
  description: string;
  preferredDate: string;
};

async function signedImages(images: RepairImage[]): Promise<RepairImageWithUrl[]> {
  return Promise.all(
    images.map(async (image) => ({
      ...image,
      url: await getSignedUrl('repair-images', image.storage_path, 3600),
    }))
  );
}

export async function listServices(includeInactive = false): Promise<Service[]> {
  let query = supabase.from('services').select('*');
  if (!includeInactive) query = query.eq('is_active', true);
  const { data, error } = await query.order('sort_order', { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as Service[];
}

export async function listMyRepairs(customerId: string): Promise<RepairWithService[]> {
  const { data, error } = await supabase
    .from('repair_bookings')
    .select('*')
    .eq('customer_id', customerId)
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  const repairs = (data ?? []) as RepairBooking[];
  if (!repairs.length) return [];
  const { data: servicesData } = await supabase
    .from('services')
    .select('*')
    .in('id', Array.from(new Set(repairs.map((repair) => repair.service_id))));
  const services = (servicesData ?? []) as Service[];
  return repairs.map((repair) => ({
    ...repair,
    service: services.find((service) => service.id === repair.service_id) ?? null,
    images: [],
  }));
}

export async function getMyRepair(
  id: string,
  customerId: string
): Promise<RepairWithService | null> {
  const { data, error } = await supabase
    .from('repair_bookings')
    .select('*')
    .eq('id', id)
    .eq('customer_id', customerId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  const repair = data as RepairBooking;
  const [serviceResult, imagesResult] = await Promise.all([
    supabase.from('services').select('*').eq('id', repair.service_id).maybeSingle(),
    supabase.from('repair_images').select('*').eq('repair_id', repair.id),
  ]);
  const images = await signedImages((imagesResult.data ?? []) as RepairImage[]);
  return {
    ...repair,
    service: (serviceResult.data as Service | null) ?? null,
    images,
  };
}

export async function createRepairRequest(
  input: CreateRepairInput,
  customerId: string,
  assets: UploadAsset[] = []
): Promise<{ repair: RepairBooking; uploadErrors: string[] }> {
  const { data, error } = await supabase
    .from('repair_bookings')
    .insert({
      customer_id: customerId,
      service_id: input.serviceId,
      vehicle_registration: input.vehicleRegistration.trim().toUpperCase(),
      vehicle_make: input.vehicleMake.trim(),
      vehicle_model: input.vehicleModel.trim(),
      description: input.description.trim(),
      preferred_date: input.preferredDate,
    })
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  const repair = data as RepairBooking;

  const uploadErrors: string[] = [];
  for (let index = 0; index < assets.length; index += 1) {
    const asset = assets[index];
    try {
      const extension = /\.(png|webp|jpe?g)(?:\?|$)/i.exec(asset.fileName ?? asset.uri)?.[1] ?? 'jpg';
      const path = `${customerId}/${repair.id}-${Date.now()}-${index}.${extension.toLowerCase()}`;
      await uploadImage('repair-images', path, asset);
      const { error: imageError } = await supabase
        .from('repair_images')
        .insert({ repair_id: repair.id, storage_path: path });
      if (imageError) uploadErrors.push(imageError.message);
    } catch (caught) {
      uploadErrors.push(caught instanceof Error ? caught.message : 'Image upload failed.');
    }
  }
  return { repair, uploadErrors };
}

export async function cancelRepairRequest(id: string): Promise<void> {
  const { error } = await supabase.rpc('cancel_my_repair', { p_repair_id: id });
  if (error) throw new Error(error.message);
}

export async function listAdminRepairs(filters: {
  status?: RepairStatus | 'all';
  search?: string;
}): Promise<AdminRepairRow[]> {
  let query = supabase.from('repair_bookings').select('*');
  if (filters.status && filters.status !== 'all') query = query.eq('status', filters.status);
  const { data, error } = await query.order('created_at', { ascending: false }).limit(400);
  if (error) throw new Error(error.message);
  const repairs = (data ?? []) as RepairBooking[];
  if (!repairs.length) return [];

  const [servicesResult, customersResult] = await Promise.all([
    supabase
      .from('services')
      .select('*')
      .in('id', Array.from(new Set(repairs.map((repair) => repair.service_id)))),
    supabase
      .from('profiles')
      .select('*')
      .in('id', Array.from(new Set(repairs.map((repair) => repair.customer_id)))),
  ]);
  const services = (servicesResult.data ?? []) as Service[];
  const customers = (customersResult.data ?? []) as Profile[];

  let rows: AdminRepairRow[] = repairs.map((repair) => ({
    ...repair,
    service: services.find((service) => service.id === repair.service_id) ?? null,
    customer: customers.find((customer) => customer.id === repair.customer_id) ?? null,
  }));

  if (filters.search) {
    const term = filters.search.toLowerCase();
    rows = rows.filter(
      (row) =>
        row.reference.toLowerCase().includes(term) ||
        row.customer?.full_name.toLowerCase().includes(term) ||
        row.vehicle_registration.toLowerCase().includes(term) ||
        row.vehicle_make.toLowerCase().includes(term)
    );
  }
  return rows;
}

export async function getAdminRepair(id: string): Promise<AdminRepairRow | null> {
  const { data, error } = await supabase
    .from('repair_bookings')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  const repair = data as RepairBooking;
  const [serviceResult, customerResult] = await Promise.all([
    supabase.from('services').select('*').eq('id', repair.service_id).maybeSingle(),
    supabase.from('profiles').select('*').eq('id', repair.customer_id).maybeSingle(),
  ]);
  return {
    ...repair,
    service: (serviceResult.data as Service | null) ?? null,
    customer: (customerResult.data as Profile | null) ?? null,
  };
}

export async function updateServicePricing(
  serviceId: string,
  basePriceFrom: number | null,
  isActive: boolean
): Promise<void> {
  const { error } = await supabase
    .from('services')
    .update({ base_price_from: basePriceFrom, is_active: isActive })
    .eq('id', serviceId);
  if (error) throw new Error(error.message);
}

export async function adminSendQuotation(
  repairId: string,
  amount: number,
  notes?: string
): Promise<void> {
  const { error } = await supabase.rpc('admin_send_quotation', {
    p_repair_id: repairId,
    p_amount: amount,
    p_notes: notes ?? null,
  });
  if (error) throw new Error(error.message);
}

export async function adminUpdateRepairStatus(
  repairId: string,
  status: RepairStatus,
  adminNotes?: string
): Promise<void> {
  const { error } = await supabase.rpc('admin_update_repair_status', {
    p_repair_id: repairId,
    p_status: status,
    p_admin_notes: adminNotes ?? null,
  });
  if (error) throw new Error(error.message);
}

export async function getRepairImages(repairId: string): Promise<RepairImageWithUrl[]> {
  const { data, error } = await supabase
    .from('repair_images')
    .select('*')
    .eq('repair_id', repairId);
  if (error) throw new Error(error.message);
  return signedImages((data ?? []) as RepairImage[]);
}

export async function deleteRepairImage(image: RepairImage): Promise<void> {
  await removeObject('repair-images', image.storage_path);
  const { error } = await supabase.from('repair_images').delete().eq('id', image.id);
  if (error) throw new Error(error.message);
}
