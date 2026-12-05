import { format, startOfMonth, subMonths } from 'date-fns';

import { supabase } from '@/lib/supabase';
import { getOutstandingBalances } from '@/services/paymentService';
import type {
  Payment,
  Profile,
  RentalBooking,
  RepairBooking,
  SalesEnquiry,
  Vehicle,
} from '@/types';

export type DashboardStats = {
  totalCustomers: number;
  totalVehicles: number;
  hireVehicles: number;
  saleVehicles: number;
  pendingRentals: number;
  activeRentals: number;
  pendingRepairs: number;
  completedRepairs: number;
  verifiedRevenue: number;
  outstanding: number;
  pendingPayments: number;
};

export type SeriesPoint = { label: string; value: number };

async function countRows(
  table: 'profiles' | 'vehicles' | 'rental_bookings' | 'repair_bookings' | 'payments',
  build?: (query: ReturnType<typeof supabase.from>) => ReturnType<typeof supabase.from>
): Promise<number> {
  let query = supabase.from(table).select('*', { count: 'exact', head: true });
  if (build) query = build(query) as typeof query;
  const { count, error } = await query;
  if (error) return 0;
  return count ?? 0;
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const [
    totalCustomers,
    totalVehicles,
    hireVehicles,
    saleVehicles,
    pendingRentals,
    activeRentals,
    pendingRepairs,
    completedRepairs,
    pendingPayments,
    revenueResult,
    outstandingRows,
  ] = await Promise.all([
    countRows('profiles', (query) => query.eq('role', 'customer')),
    countRows('vehicles'),
    countRows('vehicles', (query) =>
      query.in('purpose', ['hire', 'both']).in('listing_status', ['published', 'reserved'])
    ),
    countRows('vehicles', (query) =>
      query.in('purpose', ['sale', 'both']).in('listing_status', ['published', 'reserved'])
    ),
    countRows('rental_bookings', (query) => query.eq('status', 'pending')),
    countRows('rental_bookings', (query) => query.eq('status', 'active')),
    countRows('repair_bookings', (query) => query.eq('status', 'pending')),
    countRows('repair_bookings', (query) => query.eq('status', 'completed')),
    countRows('payments', (query) => query.eq('status', 'pending')),
    supabase.from('payments').select('amount').eq('status', 'verified'),
    getOutstandingBalances(),
  ]);

  const verifiedRevenue = (revenueResult.data ?? []).reduce(
    (sum, row) => sum + Number(row.amount),
    0
  );
  const outstanding = outstandingRows.reduce((sum, row) => sum + row.balance, 0);

  return {
    totalCustomers,
    totalVehicles,
    hireVehicles,
    saleVehicles,
    pendingRentals,
    activeRentals,
    pendingRepairs,
    completedRepairs,
    verifiedRevenue,
    outstanding,
    pendingPayments,
  };
}

function monthKeys(count: number) {
  const now = new Date();
  return Array.from({ length: count }, (_, index) => {
    const date = subMonths(startOfMonth(now), count - 1 - index);
    return { key: format(date, 'yyyy-MM'), label: format(date, 'MMM') };
  });
}

function seriesFromRows(
  rows: { created_at: string }[],
  count: number,
  filter?: (row: { created_at: string }) => boolean
): SeriesPoint[] {
  const keys = monthKeys(count);
  return keys.map((month) => ({
    label: month.label,
    value: rows.filter(
      (row) => row.created_at.slice(0, 7) === month.key && (filter ? filter(row) : true)
    ).length,
  }));
}

export async function getRevenueSeries(): Promise<SeriesPoint[]> {
  const keys = monthKeys(12);
  const start = `${keys[0].key}-01`;
  const { data } = await supabase
    .from('payments')
    .select('amount, created_at')
    .eq('status', 'verified')
    .gte('created_at', start);
  const rows = data ?? [];
  return keys.map((month) => ({
    label: month.label,
    value: rows
      .filter((row) => row.created_at.slice(0, 7) === month.key)
      .reduce((sum, row) => sum + Number(row.amount), 0),
  }));
}

export async function getRentalSeries(): Promise<SeriesPoint[]> {
  const start = subMonths(startOfMonth(new Date()), 5).toISOString();
  const { data } = await supabase
    .from('rental_bookings')
    .select('created_at')
    .gte('created_at', start);
  return seriesFromRows(data ?? [], 6);
}

export async function getSalesSeries(): Promise<SeriesPoint[]> {
  const start = subMonths(startOfMonth(new Date()), 5).toISOString();
  const { data } = await supabase
    .from('sales_enquiries')
    .select('created_at')
    .gte('created_at', start);
  return seriesFromRows(data ?? [], 6);
}

export async function getRepairSeries(): Promise<SeriesPoint[]> {
  const start = subMonths(startOfMonth(new Date()), 5).toISOString();
  const { data } = await supabase
    .from('repair_bookings')
    .select('created_at')
    .gte('created_at', start);
  return seriesFromRows(data ?? [], 6);
}

export type ReportDataset = {
  rentals: (RentalBooking & { vehicle: Vehicle | null; customer: Profile | null })[];
  enquiries: (SalesEnquiry & { vehicle: Vehicle | null; customer: Profile | null })[];
  repairs: (RepairBooking & { customer: Profile | null })[];
  payments: (Payment & { customer: Profile | null })[];
  customers: Profile[];
};

export async function getReportDataset(from: string, to: string): Promise<ReportDataset> {
  const fromIso = `${from}T00:00:00.000Z`;
  const toIso = `${to}T23:59:59.999Z`;

  const [rentalsResult, enquiriesResult, repairsResult, paymentsResult, customersResult] =
    await Promise.all([
      supabase.from('rental_bookings').select('*').gte('created_at', fromIso).lte('created_at', toIso),
      supabase.from('sales_enquiries').select('*').gte('created_at', fromIso).lte('created_at', toIso),
      supabase.from('repair_bookings').select('*').gte('created_at', fromIso).lte('created_at', toIso),
      supabase.from('payments').select('*').gte('created_at', fromIso).lte('created_at', toIso),
      supabase.from('profiles').select('*').gte('created_at', fromIso).lte('created_at', toIso),
    ]);

  const rentals = rentalsResult.data ?? [];
  const enquiries = enquiriesResult.data ?? [];
  const repairs = repairsResult.data ?? [];
  const payments = paymentsResult.data ?? [];

  const [vehiclesResult, profilesResult] = await Promise.all([
    supabase
      .from('vehicles')
      .select('*')
      .in('id', Array.from(new Set([
        ...rentals.map((row) => row.vehicle_id),
        ...enquiries.map((row) => row.vehicle_id),
      ]))),
    supabase.from('profiles').select('*'),
  ]);

  const vehicles = vehiclesResult.data ?? [];
  const profiles = (profilesResult.data ?? []) as Profile[];

  return {
    rentals: rentals.map((rental) => ({
      ...rental,
      vehicle: vehicles.find((vehicle) => vehicle.id === rental.vehicle_id) ?? null,
      customer: profiles.find((profile) => profile.id === rental.customer_id) ?? null,
    })),
    enquiries: enquiries.map((enquiry) => ({
      ...enquiry,
      vehicle: vehicles.find((vehicle) => vehicle.id === enquiry.vehicle_id) ?? null,
      customer: profiles.find((profile) => profile.id === enquiry.customer_id) ?? null,
    })),
    repairs: repairs.map((repair) => ({
      ...repair,
      customer: profiles.find((profile) => profile.id === repair.customer_id) ?? null,
    })),
    payments: payments.map((payment) => ({
      ...payment,
      customer: profiles.find((profile) => profile.id === payment.customer_id) ?? null,
    })),
    customers: (customersResult.data ?? []) as Profile[],
  };
}
