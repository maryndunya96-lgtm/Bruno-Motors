import { z } from 'zod';

const phone = z
  .string()
  .trim()
  .min(9, 'Enter a valid phone number')
  .max(16, 'Enter a valid phone number')
  .regex(/^[+0-9 ()-]+$/, 'Use digits, spaces, +, - or brackets only');

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use the date picker');

export const loginSchema = z.object({
  email: z.email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const registerSchema = z
  .object({
    full_name: z.string().trim().min(2, 'Enter your full name').max(120),
    email: z.email('Enter a valid email address'),
    phone,
    password: z.string().min(8, 'Use at least 8 characters'),
    confirm_password: z.string(),
  })
  .refine((data) => data.password === data.confirm_password, {
    path: ['confirm_password'],
    message: 'Passwords do not match',
  });

export const forgotPasswordSchema = z.object({
  email: z.email('Enter a valid email address'),
});

export const resetPasswordSchema = z
  .object({
    password: z.string().min(8, 'Use at least 8 characters'),
    confirm_password: z.string(),
  })
  .refine((data) => data.password === data.confirm_password, {
    path: ['confirm_password'],
    message: 'Passwords do not match',
  });

export const profileSchema = z.object({
  full_name: z.string().trim().min(2, 'Enter your full name').max(120),
  phone,
});

export const rentalBookingSchema = z
  .object({
    pickup_date: isoDate,
    return_date: isoDate,
    pickup_location: z.string().trim().min(2, 'Select a pickup location'),
    return_location: z.string().trim().min(2, 'Select a return location'),
    customer_notes: z.string().trim().max(1000).optional().or(z.literal('')),
  })
  .refine((data) => data.return_date > data.pickup_date, {
    path: ['return_date'],
    message: 'Return date must be after the pickup date',
  })
  .refine((data) => data.pickup_date >= new Date().toISOString().slice(0, 10), {
    path: ['pickup_date'],
    message: 'Pickup date cannot be in the past',
  });

export const salesEnquirySchema = z.object({
  message: z.string().trim().min(10, 'Tell us a little more (at least 10 characters)').max(1500),
  contact_phone: phone,
  offered_price: z
    .union([z.number().positive('Enter a valid amount'), z.literal('')])
    .optional(),
});

export const repairRequestSchema = z.object({
  service_id: z.string().uuid('Select a service'),
  vehicle_registration: z.string().trim().min(2, 'Enter the registration number').max(30),
  vehicle_make: z.string().trim().min(2, 'Enter the vehicle make').max(60),
  vehicle_model: z.string().trim().min(1, 'Enter the vehicle model').max(60),
  description: z.string().trim().min(15, 'Describe the problem (at least 15 characters)').max(2000),
  preferred_date: isoDate,
});

export const paymentSchema = z
  .object({
    amount: z.number().positive('Enter the amount paid'),
    method: z.enum(['cash', 'bank_transfer', 'airtel_money', 'tnm_mpamba']),
    reference: z.string().trim().min(3, 'Enter the payment reference').max(120),
    notes: z.string().trim().max(500).optional().or(z.literal('')),
    rental_booking_id: z.string().uuid().optional().nullable(),
    repair_booking_id: z.string().uuid().optional().nullable(),
    sales_enquiry_id: z.string().uuid().optional().nullable(),
  })
  .refine(
    (data) => Boolean(data.rental_booking_id || data.repair_booking_id || data.sales_enquiry_id),
    { message: 'Select what this payment is for', path: ['rental_booking_id'] }
  );

export const paymentFormSchema = z.object({
  purpose: z.string().min(1, 'Select what this payment is for'),
  amount: z.number().positive('Enter the amount paid'),
  method: z.enum(['cash', 'bank_transfer', 'airtel_money', 'tnm_mpamba']),
  reference: z.string().trim().min(3, 'Enter the payment reference').max(120),
  notes: z.string().trim().max(500).optional().or(z.literal('')),
});

export const vehicleSchema = z.object({
  make: z.string().trim().min(2, 'Enter the make').max(60),
  model: z.string().trim().min(1, 'Enter the model').max(60),
  year: z.number().int().min(1980).max(new Date().getFullYear() + 1),
  mileage: z.number().int().min(0).max(2_000_000),
  transmission: z.enum(['automatic', 'manual']),
  fuel_type: z.enum(['petrol', 'diesel', 'hybrid', 'electric']),
  seats: z.number().int().min(1).max(30),
  doors: z.number().int().min(1).max(8),
  color: z.string().trim().max(40).optional().or(z.literal('')),
  registration_number: z.string().trim().max(30).optional().or(z.literal('')),
  purpose: z.enum(['hire', 'sale', 'both']),
  listing_status: z.enum(['draft', 'published', 'reserved', 'sold', 'archived']),
  is_available: z.boolean(),
  is_featured: z.boolean(),
  daily_rate: z.union([z.number().min(0), z.literal('')]).optional(),
  sale_price: z.union([z.number().min(0), z.literal('')]).optional(),
  description: z.string().trim().max(3000).optional().or(z.literal('')),
  features: z.string().max(500).optional().or(z.literal('')),
});

export const companySettingsSchema = z.object({
  company_name: z.string().trim().min(2, 'Enter the company name').max(120),
  tagline: z.string().trim().max(160).optional().or(z.literal('')),
  phone: z.string().trim().max(30).optional().or(z.literal('')),
  whatsapp: z.string().trim().max(30).optional().or(z.literal('')),
  email: z.union([z.email(), z.literal('')]).optional(),
  address: z.string().trim().max(300).optional().or(z.literal('')),
  bank_details: z.string().trim().max(1000).optional().or(z.literal('')),
  airtel_money: z.string().trim().max(1000).optional().or(z.literal('')),
  tnm_mpamba: z.string().trim().max(1000).optional().or(z.literal('')),
  currency: z.string().trim().min(2).max(8),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type RentalBookingInput = z.infer<typeof rentalBookingSchema>;
export type SalesEnquiryInput = z.infer<typeof salesEnquirySchema>;
export type RepairRequestInput = z.infer<typeof repairRequestSchema>;
export type PaymentInput = z.infer<typeof paymentSchema>;
export type PaymentFormInput = z.infer<typeof paymentFormSchema>;
export type VehicleInput = z.infer<typeof vehicleSchema>;
export type CompanySettingsInput = z.infer<typeof companySettingsSchema>;
