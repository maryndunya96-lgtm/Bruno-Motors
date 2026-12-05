import { supabase } from '@/lib/supabase';
import type {
  AdminRentalRow,
  Profile,
  RentalBooking,
  RentalWithVehicle,
  Vehicle,
} from '@/types';
import type { RentalStatus } from '@/types/database';

export type CreateRentalInput = {
  vehicleId: string;
  pickupDate: string;
  returnDate: string;
  pickupLocation: string;
  returnLocation: string;
  notes?: string;
};

async function attachVehicles(bookings: RentalBooking[]): Promise<RentalWithVehicle[]> {
  if (!bookings.length) return [];
  const ids = Array.from(new Set(bookings.map((booking) => booking.vehicle_id)));
  const { data } = await supabase.from('vehicles').select('*').in('id', ids);
  const vehicles = (data ?? []) as Vehicle[];
  return bookings.map((booking) => ({
    ...booking,
    vehicle: vehicles.find((vehicle) => vehicle.id === booking.vehicle_id) ?? null,
  }));
}

export async function listMyRentals(customerId: string): Promise<RentalWithVehicle[]> {
  const { data, error } = await supabase
    .from('rental_bookings')
    .select('*')
    .eq('customer_id', customerId)
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return attachVehicles((data ?? []) as RentalBooking[]);
}

export async function getMyRental(
  id: string,
  customerId: string
): Promise<RentalWithVehicle | null> {
  const { data, error } = await supabase
    .from('rental_bookings')
    .select('*')
    .eq('id', id)
    .eq('customer_id', customerId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  const [booking] = await attachVehicles([data as RentalBooking]);
  return booking ?? null;
}

export async function createRentalBooking(input: CreateRentalInput): Promise<string> {
  const { data, error } = await supabase.rpc('create_rental_booking', {
    p_vehicle_id: input.vehicleId,
    p_pickup_date: input.pickupDate,
    p_return_date: input.returnDate,
    p_pickup_location: input.pickupLocation,
    p_return_location: input.returnLocation,
    p_notes: input.notes ?? null,
  });
  if (error) throw new Error(error.message);
  return data as string;
}

export async function cancelRentalBooking(id: string): Promise<void> {
  const { error } = await supabase.rpc('cancel_my_rental', { p_booking_id: id });
  if (error) throw new Error(error.message);
}

export async function listAdminRentals(filters: {
  status?: RentalStatus | 'all';
  search?: string;
}): Promise<AdminRentalRow[]> {
  let query = supabase.from('rental_bookings').select('*');
  if (filters.status && filters.status !== 'all') query = query.eq('status', filters.status);
  const { data, error } = await query.order('created_at', { ascending: false }).limit(400);
  if (error) throw new Error(error.message);
  const bookings = (data ?? []) as RentalBooking[];
  if (!bookings.length) return [];

  const vehicleIds = Array.from(new Set(bookings.map((booking) => booking.vehicle_id)));
  const customerIds = Array.from(new Set(bookings.map((booking) => booking.customer_id)));
  const [vehiclesResult, customersResult] = await Promise.all([
    supabase.from('vehicles').select('*').in('id', vehicleIds),
    supabase.from('profiles').select('*').in('id', customerIds),
  ]);
  const vehicles = (vehiclesResult.data ?? []) as Vehicle[];
  const customers = (customersResult.data ?? []) as Profile[];

  let rows: AdminRentalRow[] = bookings.map((booking) => ({
    ...booking,
    vehicle: vehicles.find((vehicle) => vehicle.id === booking.vehicle_id) ?? null,
    customer: customers.find((customer) => customer.id === booking.customer_id) ?? null,
  }));

  if (filters.search) {
    const term = filters.search.toLowerCase();
    rows = rows.filter(
      (row) =>
        row.booking_ref.toLowerCase().includes(term) ||
        row.customer?.full_name.toLowerCase().includes(term) ||
        row.customer?.email?.toLowerCase().includes(term) ||
        row.vehicle?.make.toLowerCase().includes(term) ||
        row.vehicle?.model.toLowerCase().includes(term)
    );
  }
  return rows;
}

export async function adminUpdateRentalStatus(
  id: string,
  status: RentalStatus,
  adminNotes?: string
): Promise<void> {
  const { error } = await supabase.rpc('admin_update_rental_status', {
    p_booking_id: id,
    p_status: status,
    p_admin_notes: adminNotes ?? null,
  });
  if (error) throw new Error(error.message);
}

export async function getCustomerRentals(customerId: string): Promise<RentalWithVehicle[]> {
  return listMyRentals(customerId);
}
