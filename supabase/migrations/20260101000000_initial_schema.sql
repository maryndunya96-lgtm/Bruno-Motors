-- Bruno Motor initial schema
-- Currency is Malawian Kwacha (MWK). All money columns use numeric(14,2).

create extension if not exists "pgcrypto";
create extension if not exists "btree_gist";

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  email text,
  phone text,
  avatar_url text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- vehicles
-- ---------------------------------------------------------------------------
create table if not exists public.vehicles (
  id uuid primary key default gen_random_uuid(),
  make text not null,
  model text not null,
  year integer not null check (year between 1950 and 2100),
  mileage integer not null default 0 check (mileage >= 0),
  transmission text not null check (transmission in ('automatic', 'manual')),
  fuel_type text not null check (fuel_type in ('petrol', 'diesel', 'hybrid', 'electric')),
  seats integer not null default 5 check (seats between 1 and 30),
  doors integer not null default 4 check (doors between 1 and 8),
  color text,
  registration_number text,
  purpose text not null default 'hire' check (purpose in ('hire', 'sale', 'both')),
  listing_status text not null default 'draft'
    check (listing_status in ('draft', 'published', 'reserved', 'sold', 'archived')),
  is_available boolean not null default true,
  is_featured boolean not null default false,
  daily_rate numeric(14, 2) check (daily_rate is null or daily_rate >= 0),
  sale_price numeric(14, 2) check (sale_price is null or sale_price >= 0),
  description text,
  features text[] not null default '{}',
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint vehicles_hire_rate_required check (
    listing_status <> 'published' or purpose = 'sale' or daily_rate is not null
  ),
  constraint vehicles_sale_price_required check (
    listing_status <> 'published' or purpose = 'hire' or sale_price is not null
  )
);

create index if not exists vehicles_status_purpose_idx
  on public.vehicles (listing_status, purpose);
create index if not exists vehicles_make_model_idx on public.vehicles (make, model);
create index if not exists vehicles_created_at_idx on public.vehicles (created_at desc);
create index if not exists vehicles_featured_idx on public.vehicles (is_featured)
  where listing_status = 'published';

-- ---------------------------------------------------------------------------
-- vehicle_images
-- ---------------------------------------------------------------------------
create table if not exists public.vehicle_images (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references public.vehicles (id) on delete cascade,
  storage_path text not null,
  url text not null,
  sort_order integer not null default 0,
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists vehicle_images_vehicle_idx
  on public.vehicle_images (vehicle_id, sort_order);

-- ---------------------------------------------------------------------------
-- rental_bookings
-- ---------------------------------------------------------------------------
create table if not exists public.rental_bookings (
  id uuid primary key default gen_random_uuid(),
  booking_ref text not null unique default (
    'BM-R-' || to_char(now(), 'YYMMDD') || '-' ||
    upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6))
  ),
  customer_id uuid not null references public.profiles (id) on delete restrict,
  vehicle_id uuid not null references public.vehicles (id) on delete restrict,
  pickup_date date not null,
  return_date date not null,
  pickup_location text not null,
  return_location text not null,
  days integer not null check (days >= 1),
  daily_rate numeric(14, 2) not null check (daily_rate >= 0),
  total_amount numeric(14, 2) not null check (total_amount >= 0),
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected', 'active', 'completed', 'cancelled')),
  customer_notes text,
  admin_notes text,
  approved_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint rental_dates_valid check (return_date > pickup_date)
);

alter table public.rental_bookings
  drop constraint if exists rental_bookings_no_overlap;
alter table public.rental_bookings
  add constraint rental_bookings_no_overlap
  exclude using gist (
    vehicle_id with =,
    daterange(pickup_date, return_date, '[]') with &&
  ) where (status in ('approved', 'active'));

create index if not exists rental_bookings_customer_idx
  on public.rental_bookings (customer_id, created_at desc);
create index if not exists rental_bookings_vehicle_idx
  on public.rental_bookings (vehicle_id, pickup_date);
create index if not exists rental_bookings_status_idx on public.rental_bookings (status);

-- ---------------------------------------------------------------------------
-- sales_enquiries
-- ---------------------------------------------------------------------------
create table if not exists public.sales_enquiries (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique default (
    'BM-S-' || to_char(now(), 'YYMMDD') || '-' ||
    upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6))
  ),
  customer_id uuid not null references public.profiles (id) on delete restrict,
  vehicle_id uuid not null references public.vehicles (id) on delete restrict,
  message text not null,
  contact_phone text not null,
  offered_price numeric(14, 2) check (offered_price is null or offered_price >= 0),
  status text not null default 'new'
    check (status in ('new', 'contacted', 'negotiating', 'reserved', 'completed', 'closed')),
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists sales_enquiries_customer_idx
  on public.sales_enquiries (customer_id, created_at desc);
create index if not exists sales_enquiries_vehicle_idx on public.sales_enquiries (vehicle_id);
create index if not exists sales_enquiries_status_idx on public.sales_enquiries (status);

-- ---------------------------------------------------------------------------
-- services
-- ---------------------------------------------------------------------------
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null,
  category text not null default 'maintenance',
  base_price_from numeric(14, 2) check (base_price_from is null or base_price_from >= 0),
  estimated_duration text,
  image_url text,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- repair_bookings
-- ---------------------------------------------------------------------------
create table if not exists public.repair_bookings (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique default (
    'BM-REP-' || to_char(now(), 'YYMMDD') || '-' ||
    upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6))
  ),
  customer_id uuid not null references public.profiles (id) on delete restrict,
  service_id uuid not null references public.services (id) on delete restrict,
  vehicle_registration text not null,
  vehicle_make text not null,
  vehicle_model text not null,
  description text not null,
  preferred_date date not null,
  status text not null default 'pending'
    check (status in ('pending', 'quoted', 'approved', 'in_progress', 'completed', 'cancelled')),
  quotation_amount numeric(14, 2) check (quotation_amount is null or quotation_amount >= 0),
  quotation_notes text,
  admin_notes text,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists repair_bookings_customer_idx
  on public.repair_bookings (customer_id, created_at desc);
create index if not exists repair_bookings_status_idx on public.repair_bookings (status);
create index if not exists repair_bookings_service_idx on public.repair_bookings (service_id);

-- ---------------------------------------------------------------------------
-- repair_images
-- ---------------------------------------------------------------------------
create table if not exists public.repair_images (
  id uuid primary key default gen_random_uuid(),
  repair_id uuid not null references public.repair_bookings (id) on delete cascade,
  storage_path text not null,
  created_at timestamptz not null default now()
);

create index if not exists repair_images_repair_idx on public.repair_images (repair_id);

-- ---------------------------------------------------------------------------
-- payments
-- ---------------------------------------------------------------------------
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  reference text not null,
  customer_id uuid not null references public.profiles (id) on delete restrict,
  rental_booking_id uuid references public.rental_bookings (id) on delete set null,
  repair_booking_id uuid references public.repair_bookings (id) on delete set null,
  sales_enquiry_id uuid references public.sales_enquiries (id) on delete set null,
  amount numeric(14, 2) not null check (amount > 0),
  method text not null check (method in ('cash', 'bank_transfer', 'airtel_money', 'tnm_mpamba')),
  status text not null default 'pending'
    check (status in ('pending', 'verified', 'rejected')),
  notes text,
  admin_notes text,
  verified_by uuid references public.profiles (id) on delete set null,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint payment_has_purpose check (
    rental_booking_id is not null or
    repair_booking_id is not null or
    sales_enquiry_id is not null
  )
);

create index if not exists payments_customer_idx on public.payments (customer_id, created_at desc);
create index if not exists payments_status_idx on public.payments (status);
create index if not exists payments_created_at_idx on public.payments (created_at desc);

-- ---------------------------------------------------------------------------
-- notifications
-- ---------------------------------------------------------------------------
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  body text not null,
  type text not null default 'general',
  entity_type text,
  entity_id uuid,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists notifications_user_idx
  on public.notifications (user_id, is_read, created_at desc);

-- ---------------------------------------------------------------------------
-- reviews
-- ---------------------------------------------------------------------------
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles (id) on delete cascade,
  vehicle_id uuid references public.vehicles (id) on delete set null,
  rating integer not null check (rating between 1 and 5),
  comment text not null,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists reviews_published_idx on public.reviews (is_published, created_at desc);

-- ---------------------------------------------------------------------------
-- company_settings (single row)
-- ---------------------------------------------------------------------------
create table if not exists public.company_settings (
  id integer primary key default 1 check (id = 1),
  company_name text not null default 'Bruno Motor',
  tagline text not null default 'Drive with confidence.',
  logo_url text,
  phone text,
  whatsapp text,
  email text,
  address text,
  bank_details text,
  airtel_money text,
  tnm_mpamba text,
  currency text not null default 'MWK',
  updated_at timestamptz not null default now()
);

insert into public.company_settings (id)
values (1)
on conflict (id) do nothing;
