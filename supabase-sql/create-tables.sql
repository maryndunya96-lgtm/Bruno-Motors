-- ============================================================
-- BRUNO MOTOR - Supabase Database Schema
-- ============================================================

-- 1. PROFILES TABLE - User accounts with roles
-- ============================================================
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  avatar_url TEXT,
  role USER_ROLE DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Enable RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Users can view their own profile
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

-- RLS Policy: Users can update their own profile
CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- RLS Policy: Admin full access (you can customize this)
CREATE POLICY "Admin full access" ON public.profiles
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- 2. VEHICLES TABLE - Vehicle listings
-- ============================================================
CREATE TABLE public.vehicles (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  make TEXT NOT NULL,
  model TEXT NOT NULL,
  year INTEGER NOT NULL CHECK (year >= 1900 AND year <= 2030),
  transmission TRANSMISSION DEFAULT 'automatic' CHECK (transmission IN ('automatic', 'manual')),
  fuel_type FUEL_TYPE DEFAULT 'petrol' CHECK (fuel_type IN ('petrol', 'diesel', 'hybrid', 'electric')),
  seats INTEGER DEFAULT 5 CHECK (seats > 0),
  doors INTEGER DEFAULT 4 CHECK (doors > 0),
  color TEXT,
  registration_number TEXT UNIQUE,
  purpose VEHICLE_PURPOSE DEFAULT 'hire' CHECK (purpose IN ('hire', 'sale', 'both')),
  listing_status VEHICLE_LISTING_STATUS DEFAULT 'draft' CHECK (listing_status IN ('draft', 'published', 'reserved', 'sold', 'archived')),
  is_available BOOLEAN DEFAULT TRUE,
  is_featured BOOLEAN DEFAULT FALSE,
  daily_rate NUMERIC(10, 2) DEFAULT 0 CHECK (daily_rate >= 0),
  sale_price NUMERIC(12, 2),
  description TEXT,
  features JSONB DEFAULT '[]',
  created_by UUID REFERENCES auth.users,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Enable RLS
ALTER TABLE public.vehicles ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Anyone can view published vehicles
CREATE POLICY "Vehicles are viewable by everyone" ON public.vehicles
  FOR SELECT USING (listing_status = 'published');

-- RLS Policy: Users can create vehicles (if allowed)
CREATE POLICY "Vehicles can be inserted by authenticated users" ON public.vehicles
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- RLS Policy: Owners can update their vehicles
CREATE POLICY "Users can update own vehicles" ON public.vehicles
  FOR UPDATE USING (
    auth.role() = 'authenticated' AND created_by = auth.uid()
  );

-- RLS Policy: Admins can do anything
CREATE POLICY "Admin full access vehicles" ON public.vehicles
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- 3. VEHICLE IMAGES TABLE - Photos for vehicles
-- ============================================================
CREATE TABLE public.vehicle_images (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  vehicle_id UUID REFERENCES public.vehicles ON DELETE CASCADE NOT NULL,
  storage_path TEXT NOT NULL,
  url TEXT NOT NULL,
  sort_order INTEGER DEFAULT 0,
  is_primary BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.vehicle_images ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Vehicle images are viewable by everyone" ON public.vehicle_images
  FOR SELECT USING (true);

CREATE POLICY "Vehicle images can be inserted by authenticated users" ON public.vehicle_images
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- 4. RENTAL BOOKINGS TABLE - Customer vehicle rentals
-- ============================================================
CREATE TABLE public.rental_bookings (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  booking_ref TEXT UNIQUE NOT NULL,
  customer_id UUID REFERENCES public.profiles ON DELETE CASCADE NOT NULL,
  vehicle_id UUID REFERENCES public.vehicles ON DELETE RESTRICT NOT NULL,
  pickup_date TIMESTAMP WITH TIME ZONE NOT NULL,
  return_date TIMESTAMP WITH TIME ZONE NOT NULL,
  pickup_location TEXT,
  return_location TEXT,
  days INTEGER DEFAULT 1 CHECK (days > 0),
  daily_rate NUMERIC(10, 2) DEFAULT 0 CHECK (daily_rate >= 0),
  total_amount NUMERIC(12, 2) DEFAULT 0 CHECK (total_amount >= 0),
  status RENTAL_STATUS DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'active', 'completed', 'cancelled')),
  customer_notes TEXT,
  admin_notes TEXT,
  approved_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.rental_bookings ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Users can view their own bookings
CREATE POLICY "Users can view own rentals" ON public.rental_bookings
  FOR SELECT USING (auth.uid() = customer_id);

-- RLS Policy: Users can create bookings
CREATE POLICY "Rentals can be created by authenticated users" ON public.rental_bookings
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- RLS Policy: Admins can manage all bookings
CREATE POLICy "Admin full access rentals" ON public.rental_bookings
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- 5. REPAIR BOOKINGS TABLE - Customer repair/services
-- ============================================================
CREATE TABLE public.repair_bookings (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  reference TEXT UNIQUE NOT NULL,
  customer_id UUID REFERENCES public.profiles ON DELETE CASCADE NOT NULL,
  service_id UUID,
  vehicle_registration TEXT,
  vehicle_make TEXT,
  vehicle_model TEXT,
  description TEXT,
  preferred_date TIMESTAMP WITH TIME ZONE,
  status REPAIR_STATUS DEFAULT 'pending' CHECK (status IN ('pending', 'quoted', 'approved', 'in_progress', 'completed', 'cancelled')),
  quotation_amount NUMERIC(12, 2),
  quotation_notes TEXT,
  admin_notes TEXT,
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.repair_bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own repairs" ON public.repair_bookings
  FOR SELECT USING (auth.uid() = customer_id);

CREATE POLICY "Repairs can be created by authenticated users" ON public.repair_bookings
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Admin full access repairs" ON public.repair_bookings
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- 6. SALES ENQUIRIES TABLE - Sales leads
-- ============================================================
CREATE TABLE public.sales_enquiries (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  reference TEXT UNIQUE NOT NULL,
  customer_id UUID REFERENCES public.profiles ON DELETE SET NULL NOT NULL,
  vehicle_id UUID REFERENCES public.vehicles ON DELETE SET NULL,
  message TEXT NOT NULL,
  contact_phone TEXT,
  offered_price NUMERIC(12, 2),
  status SALES_ENQUIRY_STATUS DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'negotiating', 'reserved', 'completed', 'closed')),
  admin_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.sales_enquiries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own enquiries" ON public.sales_enquiries
  FOR SELECT USING (auth.uid() = customer_id);

CREATE POLICY "Enquiries can be created by authenticated users" ON public.sales_enquiries
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Admin full access enquiries" ON public.sales_enquiries
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- 7. PAYMENTS TABLE - Payment records
-- ============================================================
CREATE TABLE public.payments (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  reference TEXT UNIQUE NOT NULL,
  customer_id UUID REFERENCES public.profiles ON DELETE SET NULL NOT NULL,
  rental_booking_id UUID REFERENCES public.rental_bookings ON DELETE SET NULL,
  repair_booking_id UUID REFERENCES public.repair_bookings ON DELETE SET NULL,
  sales_enquiry_id UUID REFERENCES public.sales_enquiries ON DELETE SET NULL,
  amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
  method PAYMENT_METHOD DEFAULT 'cash' CHECK (method IN ('cash', 'bank_transfer', 'airtel_money', 'tnm_mpamba')),
  status PAYMENT_STATUS DEFAULT 'pending' CHECK (status IN ('pending', 'verified', 'rejected')),
  notes TEXT,
  verified_by UUID REFERENCES auth.users,
  verified_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own payments" ON public.payments
  FOR SELECT USING (auth.uid() = customer_id);

CREATE POLICY "Payments can be created by authenticated users" ON public.payments
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Admin full access payments" ON public.payments
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- 8. NOTIFICATIONS TABLE - System notifications
-- ============================================================
CREATE TABLE public.notifications (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  type TEXT,
  entity_type TEXT,
  entity_id UUID,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own notifications" ON public.notifications
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Notifications can be inserted by authenticated users" ON public.notifications
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- 9. REVIEWS TABLE - Customer reviews
-- ============================================================
CREATE TABLE public.reviews (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  customer_id UUID REFERENCES public.profiles ON DELETE CASCADE NOT NULL,
  vehicle_id UUID REFERENCES public.vehicles ON DELETE SET NULL,
  rating INTEGER DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  is_published BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Reviews are viewable by everyone" ON public.reviews
  FOR SELECT USING (is_published = true);

CREATE POLICY "Users can insert reviews" ON public.reviews
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- 10. COMPANY SETTINGS TABLE - Application configuration
-- ============================================================
CREATE TABLE public.company_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  company_name TEXT NOT NULL DEFAULT 'Bruno Motor',
  tagline TEXT,
  logo_url TEXT,
  phone TEXT,
  whatsapp TEXT,
  email TEXT,
  address TEXT,
  airtel_money TEXT,
  tnm_mpamba TEXT,
  currency TEXT DEFAULT 'USD',
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Add a trigger to ensure only one row exists
CREATE OR REPLACE FUNCTION public.ensure_single_company_setting()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    -- If row exists, update it; otherwise insert
    UPDATE public.company_settings SET
      company_name = NEW.company_name,
      tagline = NEW.tagline,
      logo_url = NEW.logo_url,
      phone = NEW.phone,
      whatsapp = NEW.whatsapp,
      email = NEW.email,
      address = NEW.address,
      airtel_money = NEW.airtel_money,
      tnm_mpamba = NEW.tnm_mpamba,
      currency = NEW.currency,
      updated_at = timezone('utc'::text, now())
    WHERE id = NEW.id;
    RETURN NEW;
  ELSIF TG_OP = 'UPDATE' THEN
    UPDATE public.company_settings SET
      company_name = NEW.company_name,
      tagline = NEW.tagline,
      logo_url = NEW.logo_url,
      phone = NEW.phone,
      whatsapp = NEW.whatsapp,
      email = NEW.email,
      address = NEW.address,
      airtel_money = NEW.airtel_money,
      tnm_mpamba = NEW.tnm_mpamba,
      currency = NEW.currency,
      updated_at = timezone('utc'::text, now()
    WHERE id = NEW.id;
    RETURN NEW;
  END IF;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER single_company_setting_trigger
BEFORE INSERT OR UPDATE ON public.company_settings
EXECUTE FUNCTION public.ensure_single_company_setting();

ALTER TABLE public.company_settings ENABLE ROW LEVEL SECURITY;

-- Default settings insert (runs once)
DO $$
BEGIN
  INSERT INTO public.company_settings (id, company_name, tagline, currency)
  VALUES (1, 'Bruno Motor', 'Hire a vehicle, buy with confidence or book a repair. One account for every Bruno Motor service.', 'USD')
  ON CONFLICT (id) DO NOTHING;
END$$;

-- Grant public access to authenticated users
GRANT ALL ON public.profiles TO authenticated;
GRANT ALL ON public.vehicles TO authenticated;
GRANT ALL ON public.vehicle_images TO authenticated;
GRANT ALL ON public.rental_bookings TO authenticated;
GRANT ALL ON public.repair_bookings TO authenticated;
GRANT ALL ON public.sales_enquiries TO authenticated;
GRANT ALL ON public.payments TO authenticated;
GRANT ALL ON public.notifications TO authenticated;
GRANT ALL ON public.reviews TO authenticated;
GRANT ALL ON public.company_settings TO authenticated;

-- Grant select to public (for published vehicles)
GRANT SELECT ON public.vehicles TO public;
GRANT SELECT ON public.company_settings TO public;

-- ============================================================
-- ENUM TYPES (create after tables)
-- ============================================================

-- User roles
CREATE TYPE public.USER_ROLE AS ENUM ('customer', 'admin');

-- Vehicle transmission
CREATE TYPE public.TRANSMISSION AS ENUM ('automatic', 'manual');

-- Vehicle fuel type
CREATE TYPE public.FUEL_TYPE AS ENUM ('petrol', 'diesel', 'hybrid', 'electric');

-- Vehicle purpose
CREATE TYPE public.VEHICLE_PURPOSE AS ENUM ('hire', 'sale', 'both');

-- Vehicle listing status
CREATE TYPE public.VEHICLE_LISTING_STATUS AS ENUM ('draft', 'published', 'reserved', 'sold', 'archived');

-- Rental status
CREATE TYPE public.RENTAL_STATUS AS ENUM ('pending', 'approved', 'rejected', 'active', 'completed', 'cancelled');

-- Repair status
CREATE TYPE public.REPAIR_STATUS AS ENUM ('pending', 'quoted', 'approved', 'in_progress', 'completed', 'cancelled');

-- Sales enquiry status
CREATE TYPE public.SALES_ENQUIRY_STATUS AS ENUM ('new', 'contacted', 'negotiating', 'reserved', 'completed', 'closed');

-- Payment method
CREATE TYPE public.PAYMENT_METHOD AS ENUM ('cash', 'bank_transfer', 'airtel_money', 'tnm_mpamba');

-- Payment status
CREATE TYPE public.PAYMENT_STATUS AS ENUM ('pending', 'verified', 'rejected');

-- ============================================================
-- INDEXES FOR PERFORMANCE
-- ============================================================

-- Profiles
CREATE INDEX idx_profiles_role ON public.profiles(role);
CREATE INDEX idx_profiles_email ON public.profiles(email);

-- Vehicles
CREATE INDEX idx_vehicles_listing_status ON public.vehicles(listing_status);
CREATE INDEX idx_vehicles_is_available ON public.vehicles(is_available);
CREATE INDEX idx_vehicles_featured ON public.vehicles(is_featured);

-- Rental bookings
CREATE INDEX idx_rental_bookings_status ON public.rental_bookings(status);
CREATE INDEX idx_rental_bookings_customer ON public.rental_bookings(customer_id);

-- Repair bookings
CREATE INDEX idx_repair_bookings_status ON public.repair_bookings(status);
CREATE INDEX idx_repair_bookings_customer ON public.repair_bookings(customer_id);

-- Sales enquiries
CREATE INDEX idx_sales_enquiries_status ON public.sales_enquiries(status);
CREATE INDEX idx_sales_enquiries_customer ON public.sales_enquiries(customer_id);

-- Payments
CREATE INDEX idx_payments_status ON public.payments(status);
CREATE INDEX idx_payments_customer ON public.payments(customer_id);

-- Notifications
CREATE INDEX idx_notifications_user ON public.notifications(user_id);
CREATE INDEX idx_notifications_read ON public.notifications(is_read);

-- Reviews
CREATE INDEX idx_reviews_vehicle ON public.reviews(vehicle_id);

-- Company settings (already single row, but index for safety)
CREATE INDEX idx_company_settings_id ON public.company_settings(id);

-- ============================================================
-- TRIGGERS FOR updated_at
-- ============================================================

-- Create function for updated_at trigger
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = timezone('utc'::text, now());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at trigger to tables (excluding company_settings which has its own trigger)
CREATE TRIGGER handle_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER handle_vehicles_updated_at
  BEFORE UPDATE ON public.vehicles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER handle_rental_bookings_updated_at
  BEFORE UPDATE ON public.rental_bookings
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER handle_repair_bookings_updated_at
  BEFORE UPDATE ON public.repair_bookings
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER handle_sales_enquiries_updated_at
  BEFORE UPDATE ON public.sales_enquiries
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER handle_payments_updated_at
  BEFORE UPDATE ON public.payments
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER handle_notifications_updated_at
  BEFORE UPDATE ON public.notifications
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER handle_reviews_updated_at
  BEFORE UPDATE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================
-- SCHEMA COMPLETE
-- ============================================================
-- Run: supabase start
-- Then: Execute this SQL in the Supabase SQL editor
-- ============================================================