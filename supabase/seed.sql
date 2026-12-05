-- Bruno Motor seed data
-- Run after the migrations. The sample vehicles below are clearly marked
-- inventory records so the site can be tested end to end. Delete them from the
-- admin dashboard when real stock is added.

-- ---------------------------------------------------------------------------
-- company settings (contact details are configured by the administrator)
-- ---------------------------------------------------------------------------
update public.company_settings
set
  company_name = 'Bruno Motor',
  tagline = 'Drive with confidence.',
  address = 'Lilongwe, Malawi',
  currency = 'MWK'
where id = 1;

-- ---------------------------------------------------------------------------
-- service catalogue
-- ---------------------------------------------------------------------------
insert into public.services (name, slug, description, category, base_price_from, estimated_duration, sort_order)
values
  (
    'Engine Diagnostics',
    'engine-diagnostics',
    'Computerised fault finding for warning lights, poor performance, starting problems and emissions. We explain exactly what is wrong before any work begins.',
    'diagnostics',
    25000,
    '1–2 hours',
    1
  ),
  (
    'Oil Changes',
    'oil-change',
    'Manufacturer-grade engine oil and filter replacement, fluid top-ups and a complimentary multi-point safety check.',
    'maintenance',
    35000,
    '45–90 minutes',
    2
  ),
  (
    'Brake Repairs',
    'brake-repairs',
    'Brake pad and disc replacement, calliper servicing, brake bleeding and handbrake adjustment for confident stopping.',
    'repairs',
    45000,
    '2–4 hours',
    3
  ),
  (
    'Tyre Services',
    'tyre-services',
    'Tyre fitting, balancing, rotation, puncture repairs, wheel alignment and pressure checks.',
    'tyres',
    15000,
    '30–90 minutes',
    4
  ),
  (
    'Suspension Repairs',
    'suspension-repairs',
    'Shock absorbers, springs, bushes, ball joints and steering components for a smooth, stable ride.',
    'repairs',
    60000,
    '3–6 hours',
    5
  ),
  (
    'Electrical Repairs',
    'electrical-repairs',
    'Battery, alternator, starter, lighting, wiring, air conditioning and electronic module repairs.',
    'electrical',
    30000,
    '1–4 hours',
    6
  ),
  (
    'General Maintenance',
    'general-maintenance',
    'Scheduled servicing, filter replacement, fluid changes, belt inspection and a full vehicle health report.',
    'maintenance',
    50000,
    '2–4 hours',
    7
  )
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------------
-- sample vehicles (replace with real inventory)
-- ---------------------------------------------------------------------------
insert into public.vehicles (
  id, make, model, year, mileage, transmission, fuel_type, seats, doors, color,
  registration_number, purpose, listing_status, is_available, is_featured,
  daily_rate, sale_price, description, features
) values
  (
    '11111111-1111-4111-8111-111111111111',
    'Toyota', 'Land Cruiser Prado', 2019, 86000, 'automatic', 'diesel', 7, 5, 'Pearl White',
    'BM-HR-001', 'both', 'published', true, true,
    120000, 38500000,
    'A dependable full-size 4x4 for executive travel, upcountry trips and family journeys. Serviced on schedule with a full service history.',
    array['Air conditioning', 'Leather seats', 'Reverse camera', 'Cruise control', 'Alloy wheels']
  ),
  (
    '22222222-2222-4222-8222-222222222222',
    'Toyota', 'Hilux Double Cab', 2021, 54000, 'manual', 'diesel', 5, 4, 'Silver',
    'BM-HR-002', 'both', 'published', true, true,
    95000, 32000000,
    'Hard-working double cab with a canopy, tow bar and excellent ground clearance. Ideal for site visits and cargo runs.',
    array['Canopy', 'Tow bar', 'Air conditioning', 'Bluetooth', 'Bull bar']
  ),
  (
    '33333333-3333-4333-8333-333333333333',
    'Nissan', 'X-Trail', 2018, 98000, 'automatic', 'petrol', 5, 5, 'Gun Metallic',
    'BM-HR-003', 'hire', 'published', true, true,
    65000, null,
    'Comfortable compact SUV with generous boot space and smooth automatic transmission. Popular for city and airport transfers.',
    array['Air conditioning', 'Reverse camera', 'Bluetooth', 'Roof rails', 'Keyless entry']
  ),
  (
    '44444444-4444-4444-8444-444444444444',
    'Toyota', 'Corolla', 2020, 47000, 'automatic', 'petrol', 5, 4, 'Attitude Black',
    'BM-HR-004', 'both', 'published', true, false,
    55000, 16500000,
    'Economical and reliable sedan with low mileage. A sensible choice for business travel and everyday hire.',
    array['Air conditioning', 'Bluetooth', 'Reverse camera', 'USB charging', 'Cruise control']
  ),
  (
    '55555555-5555-4555-8555-555555555555',
    'Mercedes-Benz', 'C200', 2017, 72000, 'automatic', 'petrol', 5, 4, 'Obsidian Black',
    'BM-SL-005', 'sale', 'published', false, true,
    null, 21000000,
    'Elegant executive sedan with a well-kept interior, full leather and a documented service history. Available for viewing in Lilongwe.',
    array['Leather seats', 'Sunroof', 'Parking sensors', 'Alloy wheels', 'Memory seats']
  ),
  (
    '66666666-6666-4666-8666-666666666666',
    'Toyota', 'Hiace', 2016, 186000, 'manual', 'diesel', 14, 4, 'White',
    'BM-HR-006', 'hire', 'published', true, false,
    90000, null,
    'Fourteen-seater minibus for group transfers, conferences and tours. Regularly serviced and available with a professional driver.',
    array['Air conditioning', '14 seats', 'Luggage space', 'PA system', 'USB charging']
  ),
  (
    '77777777-7777-4777-8777-777777777777',
    'Ford', 'Ranger Wildtrak', 2020, 61000, 'automatic', 'diesel', 5, 4, 'Sea Grey',
    'BM-SL-007', 'both', 'published', true, false,
    100000, 29000000,
    'Powerful and comfortable double cab with leather interior, roll bar and tow bar. Suitable for both hire and purchase.',
    array['Leather seats', 'Tow bar', 'Reverse camera', 'Cruise control', 'Roll bar']
  ),
  (
    '88888888-8888-4888-8888-888888888888',
    'Honda', 'Fit', 2017, 112000, 'automatic', 'petrol', 5, 5, 'Premium White',
    'BM-SL-008', 'sale', 'published', false, false,
    null, 8500000,
    'Compact, fuel-efficient hatchback ideal for daily commuting. Clean interior and ready for inspection.',
    array['Air conditioning', 'Bluetooth', 'Reverse camera', 'Alloy wheels']
  )
on conflict (id) do nothing;

insert into public.vehicle_images (vehicle_id, storage_path, url, sort_order, is_primary)
values
  ('11111111-1111-4111-8111-111111111111', 'external/prado-1.jpg', 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1400&q=80', 0, true),
  ('11111111-1111-4111-8111-111111111111', 'external/prado-2.jpg', 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1400&q=80', 1, false),
  ('22222222-2222-4222-8222-222222222222', 'external/hilux-1.jpg', 'https://images.unsplash.com/photo-1550355291-bbee04a92027?auto=format&fit=crop&w=1400&q=80', 0, true),
  ('22222222-2222-4222-8222-222222222222', 'external/hilux-2.jpg', 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1400&q=80', 1, false),
  ('33333333-3333-4333-8333-333333333333', 'external/xtrail-1.jpg', 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=1400&q=80', 0, true),
  ('33333333-3333-4333-8333-333333333333', 'external/xtrail-2.jpg', 'https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1400&q=80', 1, false),
  ('44444444-4444-4444-8444-444444444444', 'external/corolla-1.jpg', 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1400&q=80', 0, true),
  ('44444444-4444-4444-8444-444444444444', 'external/corolla-2.jpg', 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1400&q=80', 1, false),
  ('55555555-5555-4555-8555-555555555555', 'external/c200-1.jpg', 'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1400&q=80', 0, true),
  ('55555555-5555-4555-8555-555555555555', 'external/c200-2.jpg', 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=1400&q=80', 1, false),
  ('66666666-6666-4666-8666-666666666666', 'external/hiace-1.jpg', 'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=1400&q=80', 0, true),
  ('77777777-7777-4777-8777-777777777777', 'external/ranger-1.jpg', 'https://images.unsplash.com/photo-1550355291-bbee04a92027?auto=format&fit=crop&w=1400&q=80', 0, true),
  ('88888888-8888-4888-8888-888888888888', 'external/fit-1.jpg', 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1400&q=80', 0, true)
on conflict do nothing;
