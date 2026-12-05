import { supabase } from '@/lib/supabase';
import { getPublicUrl, removeObject, uploadImage, type UploadAsset } from '@/lib/storage';
import type {
  EnquiryWithVehicle,
  Payment,
  Profile,
  RentalWithVehicle,
  RepairWithService,
} from '@/types';

export type CustomerSummary = Profile & {
  rentals: number;
  activeRentals: number;
  enquiries: number;
  repairs: number;
  verifiedPaid: number;
};

export async function getProfile(id: string): Promise<Profile | null> {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', id).maybeSingle();
  if (error) throw new Error(error.message);
  return (data as Profile | null) ?? null;
}

export async function listCustomersWithStats(search = ''): Promise<CustomerSummary[]> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('role', 'customer')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  const customers = (data ?? []) as Profile[];
  if (!customers.length) return [];

  const [rentals, enquiries, repairs, payments] = await Promise.all([
    supabase.from('rental_bookings').select('customer_id, status'),
    supabase.from('sales_enquiries').select('customer_id'),
    supabase.from('repair_bookings').select('customer_id'),
    supabase.from('payments').select('customer_id, amount, status').eq('status', 'verified'),
  ]);

  const rentalRows = rentals.data ?? [];
  const enquiryRows = enquiries.data ?? [];
  const repairRows = repairs.data ?? [];
  const paymentRows = payments.data ?? [];

  let rows: CustomerSummary[] = customers.map((customer) => ({
    ...customer,
    rentals: rentalRows.filter((row) => row.customer_id === customer.id).length,
    activeRentals: rentalRows.filter(
      (row) => row.customer_id === customer.id && row.status === 'active'
    ).length,
    enquiries: enquiryRows.filter((row) => row.customer_id === customer.id).length,
    repairs: repairRows.filter((row) => row.customer_id === customer.id).length,
    verifiedPaid: paymentRows
      .filter((row) => row.customer_id === customer.id)
      .reduce((sum, row) => sum + Number(row.amount), 0),
  }));

  if (search) {
    const term = search.toLowerCase();
    rows = rows.filter(
      (row) =>
        row.full_name.toLowerCase().includes(term) ||
        row.email?.toLowerCase().includes(term) ||
        row.phone?.toLowerCase().includes(term)
    );
  }
  return rows;
}

export async function getCustomerDetail(customerId: string) {
  const [profile, rentalsResult, enquiriesResult, repairsResult, paymentsResult] = await Promise.all([
    getProfile(customerId),
    supabase
      .from('rental_bookings')
      .select('*')
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false }),
    supabase
      .from('sales_enquiries')
      .select('*')
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false }),
    supabase
      .from('repair_bookings')
      .select('*')
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false }),
    supabase
      .from('payments')
      .select('*')
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false }),
  ]);

  const rentals = rentalsResult.data ?? [];
  const enquiries = enquiriesResult.data ?? [];
  const repairs = repairsResult.data ?? [];

  const [vehiclesResult, servicesResult] = await Promise.all([
    supabase
      .from('vehicles')
      .select('*')
      .in('id', Array.from(new Set([
        ...rentals.map((row) => row.vehicle_id),
        ...enquiries.map((row) => row.vehicle_id),
      ]))),
    supabase
      .from('services')
      .select('*')
      .in('id', Array.from(new Set(repairs.map((row) => row.service_id)))),
  ]);

  const vehicles = vehiclesResult.data ?? [];
  const services = servicesResult.data ?? [];

  return {
    profile,
    rentals: rentals.map((rental) => ({
      ...rental,
      vehicle: vehicles.find((vehicle) => vehicle.id === rental.vehicle_id) ?? null,
    })) as RentalWithVehicle[],
    enquiries: enquiries.map((enquiry) => ({
      ...enquiry,
      vehicle: vehicles.find((vehicle) => vehicle.id === enquiry.vehicle_id) ?? null,
    })) as EnquiryWithVehicle[],
    repairs: repairs.map((repair) => ({
      ...repair,
      service: services.find((service) => service.id === repair.service_id) ?? null,
      images: [],
    })) as RepairWithService[],
    payments: (paymentsResult.data ?? []) as Payment[],
  };
}

export async function uploadAvatar(userId: string, asset: UploadAsset): Promise<string> {
  const path = `${userId}/avatar-${Date.now()}.jpg`;
  await uploadImage('profile-images', path, asset);
  const url = getPublicUrl('profile-images', path);
  const { error } = await supabase.from('profiles').update({ avatar_url: url }).eq('id', userId);
  if (error) throw new Error(error.message);
  return url;
}

export async function removeAvatar(userId: string, avatarUrl: string): Promise<void> {
  const marker = '/profile-images/';
  const index = avatarUrl.indexOf(marker);
  if (index >= 0) {
    const path = avatarUrl.slice(index + marker.length).split('?')[0];
    await removeObject('profile-images', decodeURIComponent(path));
  }
  const { error } = await supabase.from('profiles').update({ avatar_url: null }).eq('id', userId);
  if (error) throw new Error(error.message);
}
