import { supabase } from '@/lib/supabase';
import type { Payment, Profile, RentalBooking, RepairBooking, SalesEnquiry } from '@/types';
import type { PaymentMethod, PaymentStatus } from '@/types/database';

export type SubmitPaymentInput = {
  amount: number;
  method: PaymentMethod;
  reference: string;
  notes?: string;
  rentalBookingId?: string | null;
  repairBookingId?: string | null;
  salesEnquiryId?: string | null;
};

export type PaymentDisplayRow = Payment & {
  purposeLabel: string;
  purposeReference: string | null;
};

export type OutstandingRow = {
  id: string;
  type: 'Rental' | 'Repair' | 'Vehicle sale';
  reference: string;
  customerId: string;
  customerName: string;
  total: number;
  paid: number;
  balance: number;
};

export async function submitPayment(
  input: SubmitPaymentInput,
  customerId: string
): Promise<Payment> {
  const { data, error } = await supabase
    .from('payments')
    .insert({
      customer_id: customerId,
      amount: input.amount,
      method: input.method,
      reference: input.reference.trim(),
      notes: input.notes?.trim() || null,
      rental_booking_id: input.rentalBookingId ?? null,
      repair_booking_id: input.repairBookingId ?? null,
      sales_enquiry_id: input.salesEnquiryId ?? null,
    })
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return data as Payment;
}

export async function listMyPayments(customerId: string): Promise<PaymentDisplayRow[]> {
  const { data, error } = await supabase
    .from('payments')
    .select('*')
    .eq('customer_id', customerId)
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  const payments = (data ?? []) as Payment[];
  return decoratePayments(payments);
}

async function decoratePayments(payments: Payment[]): Promise<PaymentDisplayRow[]> {
  if (!payments.length) return [];
  const rentalIds = payments.map((payment) => payment.rental_booking_id).filter(Boolean) as string[];
  const repairIds = payments.map((payment) => payment.repair_booking_id).filter(Boolean) as string[];
  const enquiryIds = payments.map((payment) => payment.sales_enquiry_id).filter(Boolean) as string[];

  const [rentals, repairs, enquiries] = await Promise.all([
    rentalIds.length
      ? supabase.from('rental_bookings').select('id, booking_ref').in('id', rentalIds)
      : Promise.resolve({ data: [] as { id: string; booking_ref: string }[] }),
    repairIds.length
      ? supabase.from('repair_bookings').select('id, reference').in('id', repairIds)
      : Promise.resolve({ data: [] as { id: string; reference: string }[] }),
    enquiryIds.length
      ? supabase.from('sales_enquiries').select('id, reference').in('id', enquiryIds)
      : Promise.resolve({ data: [] as { id: string; reference: string }[] }),
  ]);

  const rentalMap = new Map((rentals.data ?? []).map((row) => [row.id, row.booking_ref]));
  const repairMap = new Map((repairs.data ?? []).map((row) => [row.id, row.reference]));
  const enquiryMap = new Map((enquiries.data ?? []).map((row) => [row.id, row.reference]));

  return payments.map((payment) => {
    if (payment.rental_booking_id) {
      return {
        ...payment,
        purposeLabel: 'Rental booking',
        purposeReference: rentalMap.get(payment.rental_booking_id) ?? null,
      };
    }
    if (payment.repair_booking_id) {
      return {
        ...payment,
        purposeLabel: 'Repair service',
        purposeReference: repairMap.get(payment.repair_booking_id) ?? null,
      };
    }
    return {
      ...payment,
      purposeLabel: 'Vehicle purchase',
      purposeReference: payment.sales_enquiry_id
        ? enquiryMap.get(payment.sales_enquiry_id) ?? null
        : null,
    };
  });
}

export async function listAdminPayments(filters: {
  status?: PaymentStatus | 'all';
  search?: string;
}): Promise<(PaymentDisplayRow & { customer: Profile | null })[]> {
  let query = supabase.from('payments').select('*');
  if (filters.status && filters.status !== 'all') query = query.eq('status', filters.status);
  const { data, error } = await query.order('created_at', { ascending: false }).limit(400);
  if (error) throw new Error(error.message);
  const payments = (data ?? []) as Payment[];
  if (!payments.length) return [];

  const decorated = await decoratePayments(payments);
  const { data: customersData } = await supabase
    .from('profiles')
    .select('*')
    .in('id', Array.from(new Set(payments.map((payment) => payment.customer_id))));
  const customers = (customersData ?? []) as Profile[];

  let rows = decorated.map((payment) => ({
    ...payment,
    customer: customers.find((customer) => customer.id === payment.customer_id) ?? null,
  }));

  if (filters.search) {
    const term = filters.search.toLowerCase();
    rows = rows.filter(
      (row) =>
        row.reference.toLowerCase().includes(term) ||
        row.customer?.full_name.toLowerCase().includes(term) ||
        row.purposeReference?.toLowerCase().includes(term)
    );
  }
  return rows;
}

export async function verifyPayment(
  paymentId: string,
  status: 'verified' | 'rejected',
  adminNotes?: string
): Promise<void> {
  const { error } = await supabase.rpc('admin_verify_payment', {
    p_payment_id: paymentId,
    p_status: status,
    p_admin_notes: adminNotes ?? null,
  });
  if (error) throw new Error(error.message);
}

export async function recordCashPayment(
  input: SubmitPaymentInput,
  customerId: string,
  adminId: string
): Promise<Payment> {
  const { data, error } = await supabase
    .from('payments')
    .insert({
      customer_id: customerId,
      amount: input.amount,
      method: 'cash',
      reference: input.reference.trim(),
      notes: input.notes?.trim() || null,
      rental_booking_id: input.rentalBookingId ?? null,
      repair_booking_id: input.repairBookingId ?? null,
      sales_enquiry_id: input.salesEnquiryId ?? null,
      status: 'verified',
      verified_by: adminId,
      verified_at: new Date().toISOString(),
    })
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return data as Payment;
}

export async function getOutstandingBalances(): Promise<OutstandingRow[]> {
  const [rentalsResult, repairsResult, enquiriesResult, paymentsResult, profilesResult] =
    await Promise.all([
      supabase
        .from('rental_bookings')
        .select('*')
        .in('status', ['approved', 'active', 'completed']),
      supabase
        .from('repair_bookings')
        .select('*')
        .in('status', ['quoted', 'approved', 'in_progress', 'completed'])
        .not('quotation_amount', 'is', null),
      supabase.from('sales_enquiries').select('*').eq('status', 'completed'),
      supabase.from('payments').select('*').eq('status', 'verified'),
      supabase.from('profiles').select('*'),
    ]);

  const rentals = (rentalsResult.data ?? []) as RentalBooking[];
  const repairs = (repairsResult.data ?? []) as RepairBooking[];
  const enquiries = (enquiriesResult.data ?? []) as SalesEnquiry[];
  const payments = (paymentsResult.data ?? []) as Payment[];
  const profiles = (profilesResult.data ?? []) as Profile[];

  const { data: vehiclesData } = await supabase
    .from('vehicles')
    .select('id, sale_price')
    .in('id', enquiries.map((enquiry) => enquiry.vehicle_id));
  const vehiclePrices = new Map((vehiclesData ?? []).map((vehicle) => [vehicle.id, vehicle.sale_price]));

  const paidForRental = new Map<string, number>();
  const paidForRepair = new Map<string, number>();
  const paidForEnquiry = new Map<string, number>();
  for (const payment of payments) {
    if (payment.rental_booking_id) {
      paidForRental.set(
        payment.rental_booking_id,
        (paidForRental.get(payment.rental_booking_id) ?? 0) + Number(payment.amount)
      );
    }
    if (payment.repair_booking_id) {
      paidForRepair.set(
        payment.repair_booking_id,
        (paidForRepair.get(payment.repair_booking_id) ?? 0) + Number(payment.amount)
      );
    }
    if (payment.sales_enquiry_id) {
      paidForEnquiry.set(
        payment.sales_enquiry_id,
        (paidForEnquiry.get(payment.sales_enquiry_id) ?? 0) + Number(payment.amount)
      );
    }
  }

  const rows: OutstandingRow[] = [];

  for (const rental of rentals) {
    const total = Number(rental.total_amount);
    const paid = paidForRental.get(rental.id) ?? 0;
    if (total - paid > 0.01) {
      rows.push({
        id: rental.id,
        type: 'Rental',
        reference: rental.booking_ref,
        customerId: rental.customer_id,
        customerName: profiles.find((profile) => profile.id === rental.customer_id)?.full_name ?? 'Customer',
        total,
        paid,
        balance: total - paid,
      });
    }
  }
  for (const repair of repairs) {
    const total = Number(repair.quotation_amount ?? 0);
    const paid = paidForRepair.get(repair.id) ?? 0;
    if (total - paid > 0.01) {
      rows.push({
        id: repair.id,
        type: 'Repair',
        reference: repair.reference,
        customerId: repair.customer_id,
        customerName: profiles.find((profile) => profile.id === repair.customer_id)?.full_name ?? 'Customer',
        total,
        paid,
        balance: total - paid,
      });
    }
  }
  for (const enquiry of enquiries) {
    const total = Number(vehiclePrices.get(enquiry.vehicle_id) ?? 0);
    const paid = paidForEnquiry.get(enquiry.id) ?? 0;
    if (total - paid > 0.01) {
      rows.push({
        id: enquiry.id,
        type: 'Vehicle sale',
        reference: enquiry.reference,
        customerId: enquiry.customer_id,
        customerName: profiles.find((profile) => profile.id === enquiry.customer_id)?.full_name ?? 'Customer',
        total,
        paid,
        balance: total - paid,
      });
    }
  }
  return rows.sort((a, b) => b.balance - a.balance);
}

export async function getPaymentInstructions(method: PaymentMethod): Promise<string | null> {
  const { data } = await supabase
    .from('company_settings')
    .select('bank_details, airtel_money, tnm_mpamba')
    .eq('id', 1)
    .maybeSingle();
  if (!data) return null;
  if (method === 'bank_transfer') return data.bank_details;
  if (method === 'airtel_money') return data.airtel_money;
  if (method === 'tnm_mpamba') return data.tnm_mpamba;
  return 'Pay in person at the Bruno Motor offices. A receipt will be issued and recorded by our team.';
}
