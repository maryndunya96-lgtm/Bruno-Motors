import type {
  FuelType,
  PaymentMethod,
  PaymentStatus,
  RentalStatus,
  RepairStatus,
  SalesEnquiryStatus,
  Transmission,
  VehicleListingStatus,
  VehiclePurpose,
} from '@/types/database';

export const BRAND = {
  name: 'Bruno Motor',
  tagline: 'Drive with confidence.',
  colors: {
    navy: '#101820',
    gold: '#D6A64F',
    background: '#FFFFFF',
    mist: '#F4F5F7',
    ink: '#20252B',
    success: '#16A34A',
    danger: '#DC2626',
    warning: '#D97706',
  },
};

export const BREAKPOINTS = {
  sm: 480,
  md: 768,
  lg: 1024,
  xl: 1280,
};

export const PUBLIC_NAV = [
  { label: 'Home', href: '/' },
  { label: 'Car Hire', href: '/hire' },
  { label: 'Cars for Sale', href: '/sales' },
  { label: 'Repairs', href: '/repairs' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
] as const;

export const RENTAL_STATUS: Record<
  RentalStatus,
  { label: string; tone: 'gold' | 'success' | 'danger' | 'navy' | 'muted' }
> = {
  pending: { label: 'Pending review', tone: 'gold' },
  approved: { label: 'Approved', tone: 'success' },
  rejected: { label: 'Rejected', tone: 'danger' },
  active: { label: 'Active rental', tone: 'navy' },
  completed: { label: 'Completed', tone: 'muted' },
  cancelled: { label: 'Cancelled', tone: 'danger' },
};

export const ENQUIRY_STATUS: Record<
  SalesEnquiryStatus,
  { label: string; tone: 'gold' | 'success' | 'danger' | 'navy' | 'muted' }
> = {
  new: { label: 'New enquiry', tone: 'gold' },
  contacted: { label: 'Contacted', tone: 'navy' },
  negotiating: { label: 'Negotiating', tone: 'gold' },
  reserved: { label: 'Reserved', tone: 'navy' },
  completed: { label: 'Sale completed', tone: 'success' },
  closed: { label: 'Closed', tone: 'muted' },
};

export const REPAIR_STATUS: Record<
  RepairStatus,
  { label: string; tone: 'gold' | 'success' | 'danger' | 'navy' | 'muted' }
> = {
  pending: { label: 'Pending review', tone: 'gold' },
  quoted: { label: 'Quotation ready', tone: 'navy' },
  approved: { label: 'Approved', tone: 'navy' },
  in_progress: { label: 'In progress', tone: 'gold' },
  completed: { label: 'Completed', tone: 'success' },
  cancelled: { label: 'Cancelled', tone: 'danger' },
};

export const PAYMENT_STATUS: Record<
  PaymentStatus,
  { label: string; tone: 'gold' | 'success' | 'danger' | 'navy' | 'muted' }
> = {
  pending: { label: 'Awaiting verification', tone: 'gold' },
  verified: { label: 'Verified', tone: 'success' },
  rejected: { label: 'Rejected', tone: 'danger' },
};

export const VEHICLE_LISTING_STATUS: Record<
  VehicleListingStatus,
  { label: string; tone: 'gold' | 'success' | 'danger' | 'navy' | 'muted' }
> = {
  draft: { label: 'Draft', tone: 'muted' },
  published: { label: 'Published', tone: 'success' },
  reserved: { label: 'Reserved', tone: 'gold' },
  sold: { label: 'Sold', tone: 'danger' },
  archived: { label: 'Archived', tone: 'muted' },
};

export const PAYMENT_METHODS: {
  value: PaymentMethod;
  label: string;
  description: string;
}[] = [
  { value: 'cash', label: 'Cash', description: 'Pay in person at our offices.' },
  {
    value: 'bank_transfer',
    label: 'Bank transfer',
    description: 'Transfer to the Bruno Motor bank account.',
  },
  {
    value: 'airtel_money',
    label: 'Airtel Money',
    description: 'Send money to the Airtel Money number.',
  },
  {
    value: 'tnm_mpamba',
    label: 'TNM Mpamba',
    description: 'Send money to the TNM Mpamba number.',
  },
];

export const TRANSMISSIONS: { value: Transmission; label: string }[] = [
  { value: 'automatic', label: 'Automatic' },
  { value: 'manual', label: 'Manual' },
];

export const FUEL_TYPES: { value: FuelType; label: string }[] = [
  { value: 'petrol', label: 'Petrol' },
  { value: 'diesel', label: 'Diesel' },
  { value: 'hybrid', label: 'Hybrid' },
  { value: 'electric', label: 'Electric' },
];

export const VEHICLE_PURPOSES: { value: VehiclePurpose; label: string }[] = [
  { value: 'hire', label: 'For hire' },
  { value: 'sale', label: 'For sale' },
  { value: 'both', label: 'Hire and sale' },
];

export const SEAT_OPTIONS = [2, 4, 5, 7, 8, 9, 12, 14];

export const PICKUP_LOCATIONS = [
  'Lilongwe – Area 3',
  'Lilongwe – City Centre',
  'Lilongwe – Kamuzu International Airport',
  'Blantyre – City Centre',
  'Blantyre – Chileka Airport',
  'Mzuzu – City Centre',
  'Other (arranged with Bruno Motor)',
];

export const COMPANY_FALLBACK = {
  company_name: 'Bruno Motor',
  tagline: 'Drive with confidence.',
  logo_url: null,
  phone: null,
  whatsapp: null,
  email: null,
  address: null,
  bank_details: null,
  airtel_money: null,
  tnm_mpamba: null,
  currency: 'MWK',
};

export const HERO_IMAGE =
  'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=2000&q=80';

export const SERVICE_IMAGES: Record<string, string> = {
  'engine-diagnostics':
    'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=1200&q=80',
  'oil-change':
    'https://images.unsplash.com/photo-1487754180451-c456f719a1fc?auto=format&fit=crop&w=1200&q=80',
  'brake-repairs':
    'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=1200&q=80',
  'tyre-services':
    'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=1200&q=80',
  'suspension-repairs':
    'https://images.unsplash.com/photo-1504222490345-c075b6008014?auto=format&fit=crop&w=1200&q=80',
  'electrical-repairs':
    'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1200&q=80',
  'general-maintenance':
    'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&q=80',
};

export const DEFAULT_SERVICE_IMAGES = [
  'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1200&q=80',
];
