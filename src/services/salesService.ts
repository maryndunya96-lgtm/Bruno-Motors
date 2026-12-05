import { supabase } from '@/lib/supabase';
import type {
  AdminEnquiryRow,
  EnquiryWithVehicle,
  Profile,
  SalesEnquiry,
  Vehicle,
} from '@/types';
import type { SalesEnquiryStatus } from '@/types/database';

export type CreateEnquiryInput = {
  vehicleId: string;
  message: string;
  contactPhone: string;
  offeredPrice?: number | null;
};

async function attachVehicles(enquiries: SalesEnquiry[]): Promise<EnquiryWithVehicle[]> {
  if (!enquiries.length) return [];
  const ids = Array.from(new Set(enquiries.map((enquiry) => enquiry.vehicle_id)));
  const { data } = await supabase.from('vehicles').select('*').in('id', ids);
  const vehicles = (data ?? []) as Vehicle[];
  return enquiries.map((enquiry) => ({
    ...enquiry,
    vehicle: vehicles.find((vehicle) => vehicle.id === enquiry.vehicle_id) ?? null,
  }));
}

export async function createSalesEnquiry(
  input: CreateEnquiryInput,
  customerId: string
): Promise<SalesEnquiry> {
  const { data, error } = await supabase
    .from('sales_enquiries')
    .insert({
      customer_id: customerId,
      vehicle_id: input.vehicleId,
      message: input.message.trim(),
      contact_phone: input.contactPhone.trim(),
      offered_price:
        input.offeredPrice && Number.isFinite(input.offeredPrice) ? input.offeredPrice : null,
    })
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return data as SalesEnquiry;
}

export async function listMyEnquiries(customerId: string): Promise<EnquiryWithVehicle[]> {
  const { data, error } = await supabase
    .from('sales_enquiries')
    .select('*')
    .eq('customer_id', customerId)
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return attachVehicles((data ?? []) as SalesEnquiry[]);
}

export async function closeEnquiry(id: string): Promise<void> {
  const { error } = await supabase.rpc('close_my_enquiry', { p_enquiry_id: id });
  if (error) throw new Error(error.message);
}

export async function listAdminEnquiries(filters: {
  status?: SalesEnquiryStatus | 'all';
  search?: string;
}): Promise<AdminEnquiryRow[]> {
  let query = supabase.from('sales_enquiries').select('*');
  if (filters.status && filters.status !== 'all') query = query.eq('status', filters.status);
  const { data, error } = await query.order('created_at', { ascending: false }).limit(400);
  if (error) throw new Error(error.message);
  const enquiries = (data ?? []) as SalesEnquiry[];
  if (!enquiries.length) return [];

  const [vehiclesResult, customersResult] = await Promise.all([
    supabase
      .from('vehicles')
      .select('*')
      .in('id', Array.from(new Set(enquiries.map((enquiry) => enquiry.vehicle_id)))),
    supabase
      .from('profiles')
      .select('*')
      .in('id', Array.from(new Set(enquiries.map((enquiry) => enquiry.customer_id)))),
  ]);
  const vehicles = (vehiclesResult.data ?? []) as Vehicle[];
  const customers = (customersResult.data ?? []) as Profile[];

  let rows: AdminEnquiryRow[] = enquiries.map((enquiry) => ({
    ...enquiry,
    vehicle: vehicles.find((vehicle) => vehicle.id === enquiry.vehicle_id) ?? null,
    customer: customers.find((customer) => customer.id === enquiry.customer_id) ?? null,
  }));

  if (filters.search) {
    const term = filters.search.toLowerCase();
    rows = rows.filter(
      (row) =>
        row.reference.toLowerCase().includes(term) ||
        row.customer?.full_name.toLowerCase().includes(term) ||
        row.vehicle?.make.toLowerCase().includes(term) ||
        row.vehicle?.model.toLowerCase().includes(term)
    );
  }
  return rows;
}

export async function adminUpdateEnquiry(
  id: string,
  status: SalesEnquiryStatus,
  adminNotes?: string
): Promise<void> {
  const { error } = await supabase
    .from('sales_enquiries')
    .update({ status, admin_notes: adminNotes ?? null })
    .eq('id', id);
  if (error) throw new Error(error.message);
}

export async function markVehicleReserved(vehicleId: string): Promise<void> {
  const { error } = await supabase
    .from('vehicles')
    .update({ listing_status: 'reserved', is_available: false })
    .eq('id', vehicleId);
  if (error) throw new Error(error.message);
}

export async function completeVehicleSale(enquiryId: string, vehicleId: string): Promise<void> {
  const { error: vehicleError } = await supabase
    .from('vehicles')
    .update({ listing_status: 'sold', is_available: false })
    .eq('id', vehicleId);
  if (vehicleError) throw new Error(vehicleError.message);
  const { error } = await supabase
    .from('sales_enquiries')
    .update({ status: 'completed' })
    .eq('id', enquiryId);
  if (error) throw new Error(error.message);
}
