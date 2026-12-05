import type { Tables } from './database';

export type Profile = Tables<'profiles'>;
export type Vehicle = Tables<'vehicles'>;
export type VehicleImage = Tables<'vehicle_images'>;
export type RentalBooking = Tables<'rental_bookings'>;
export type SalesEnquiry = Tables<'sales_enquiries'>;
export type Service = Tables<'services'>;
export type RepairBooking = Tables<'repair_bookings'>;
export type RepairImage = Tables<'repair_images'>;
export type RepairImageWithUrl = RepairImage & { url: string | null };
export type Payment = Tables<'payments'>;
export type Notification = Tables<'notifications'>;
export type Review = Tables<'reviews'>;
export type CompanySettings = Tables<'company_settings'>;

export type VehicleWithImages = Vehicle & { images: VehicleImage[] };

export type RentalWithVehicle = RentalBooking & { vehicle: Vehicle | null };
export type EnquiryWithVehicle = SalesEnquiry & { vehicle: Vehicle | null };
export type RepairWithService = RepairBooking & {
  service: Service | null;
  images: RepairImageWithUrl[];
};
export type PaymentWithRelations = Payment & {
  rental?: RentalBooking | null;
  repair?: RepairBooking | null;
  enquiry?: SalesEnquiry | null;
};

export type AdminRentalRow = RentalBooking & {
  vehicle: Vehicle | null;
  customer: Profile | null;
};
export type AdminEnquiryRow = SalesEnquiry & {
  vehicle: Vehicle | null;
  customer: Profile | null;
};
export type AdminRepairRow = RepairBooking & {
  service: Service | null;
  customer: Profile | null;
};
export type AdminPaymentRow = Payment & {
  customer: Profile | null;
};

export type AsyncStatus = 'idle' | 'loading' | 'success' | 'error';
