-- Bruno Motor row level security

alter table public.profiles enable row level security;
alter table public.vehicles enable row level security;
alter table public.vehicle_images enable row level security;
alter table public.rental_bookings enable row level security;
alter table public.sales_enquiries enable row level security;
alter table public.services enable row level security;
alter table public.repair_bookings enable row level security;
alter table public.repair_images enable row level security;
alter table public.payments enable row level security;
alter table public.notifications enable row level security;
alter table public.reviews enable row level security;
alter table public.company_settings enable row level security;

-- profiles -------------------------------------------------------------------
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin"
on public.profiles for select
to authenticated
using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles_insert_self_customer" on public.profiles;
create policy "profiles_insert_self_customer"
on public.profiles for insert
to authenticated
with check (id = auth.uid() and role = 'customer');

drop policy if exists "profiles_update_own_or_admin" on public.profiles;
create policy "profiles_update_own_or_admin"
on public.profiles for update
to authenticated
using (id = auth.uid() or public.is_admin())
with check (id = auth.uid() or public.is_admin());

drop policy if exists "profiles_delete_admin" on public.profiles;
create policy "profiles_delete_admin"
on public.profiles for delete
to authenticated
using (public.is_admin());

-- vehicles -------------------------------------------------------------------
drop policy if exists "vehicles_public_read_published" on public.vehicles;
create policy "vehicles_public_read_published"
on public.vehicles for select
to anon, authenticated
using (listing_status in ('published', 'reserved') or public.is_admin());

drop policy if exists "vehicles_admin_insert" on public.vehicles;
create policy "vehicles_admin_insert"
on public.vehicles for insert
to authenticated
with check (public.is_admin());

drop policy if exists "vehicles_admin_update" on public.vehicles;
create policy "vehicles_admin_update"
on public.vehicles for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "vehicles_admin_delete" on public.vehicles;
create policy "vehicles_admin_delete"
on public.vehicles for delete
to authenticated
using (public.is_admin());

-- vehicle_images -------------------------------------------------------------
drop policy if exists "vehicle_images_public_read" on public.vehicle_images;
create policy "vehicle_images_public_read"
on public.vehicle_images for select
to anon, authenticated
using (
  exists (
    select 1 from public.vehicles v
    where v.id = vehicle_id and (v.listing_status in ('published', 'reserved') or public.is_admin())
  )
);

drop policy if exists "vehicle_images_admin_write" on public.vehicle_images;
create policy "vehicle_images_admin_write"
on public.vehicle_images for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- rental_bookings ------------------------------------------------------------
drop policy if exists "rentals_select_own_or_admin" on public.rental_bookings;
create policy "rentals_select_own_or_admin"
on public.rental_bookings for select
to authenticated
using (customer_id = auth.uid() or public.is_admin());

-- Customer cancellations go through public.cancel_my_rental (security definer).
-- Direct customer updates are intentionally not granted.

drop policy if exists "rentals_admin_update" on public.rental_bookings;
create policy "rentals_admin_update"
on public.rental_bookings for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "rentals_admin_delete" on public.rental_bookings;
create policy "rentals_admin_delete"
on public.rental_bookings for delete
to authenticated
using (public.is_admin());

-- sales_enquiries ------------------------------------------------------------
drop policy if exists "sales_select_own_or_admin" on public.sales_enquiries;
create policy "sales_select_own_or_admin"
on public.sales_enquiries for select
to authenticated
using (customer_id = auth.uid() or public.is_admin());

drop policy if exists "sales_insert_own" on public.sales_enquiries;
create policy "sales_insert_own"
on public.sales_enquiries for insert
to authenticated
with check (customer_id = auth.uid() and status = 'new');

-- Customer enquiry closure goes through public.close_my_enquiry (security definer).

drop policy if exists "sales_admin_update" on public.sales_enquiries;
create policy "sales_admin_update"
on public.sales_enquiries for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "sales_admin_delete" on public.sales_enquiries;
create policy "sales_admin_delete"
on public.sales_enquiries for delete
to authenticated
using (public.is_admin());

-- services -------------------------------------------------------------------
drop policy if exists "services_public_read_active" on public.services;
create policy "services_public_read_active"
on public.services for select
to anon, authenticated
using (is_active or public.is_admin());

drop policy if exists "services_admin_write" on public.services;
create policy "services_admin_write"
on public.services for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- repair_bookings ------------------------------------------------------------
drop policy if exists "repairs_select_own_or_admin" on public.repair_bookings;
create policy "repairs_select_own_or_admin"
on public.repair_bookings for select
to authenticated
using (customer_id = auth.uid() or public.is_admin());

drop policy if exists "repairs_insert_own_pending" on public.repair_bookings;
create policy "repairs_insert_own_pending"
on public.repair_bookings for insert
to authenticated
with check (
  customer_id = auth.uid()
  and status = 'pending'
  and quotation_amount is null
  and quotation_notes is null
);

-- Customer cancellations go through public.cancel_my_repair (security definer).
-- Direct customer updates are intentionally not granted.

drop policy if exists "repairs_admin_update" on public.repair_bookings;
create policy "repairs_admin_update"
on public.repair_bookings for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "repairs_admin_delete" on public.repair_bookings;
create policy "repairs_admin_delete"
on public.repair_bookings for delete
to authenticated
using (public.is_admin());

-- repair_images --------------------------------------------------------------
drop policy if exists "repair_images_owner_read" on public.repair_images;
create policy "repair_images_owner_read"
on public.repair_images for select
to authenticated
using (
  exists (
    select 1 from public.repair_bookings r
    where r.id = repair_id and (r.customer_id = auth.uid() or public.is_admin())
  )
);

drop policy if exists "repair_images_owner_insert" on public.repair_images;
create policy "repair_images_owner_insert"
on public.repair_images for insert
to authenticated
with check (
  exists (
    select 1 from public.repair_bookings r
    where r.id = repair_id
      and (public.is_admin() or (r.customer_id = auth.uid() and r.status = 'pending'))
  )
);

drop policy if exists "repair_images_owner_delete" on public.repair_images;
create policy "repair_images_owner_delete"
on public.repair_images for delete
to authenticated
using (
  exists (
    select 1 from public.repair_bookings r
    where r.id = repair_id and (r.customer_id = auth.uid() or public.is_admin())
  )
);

-- payments -------------------------------------------------------------------
drop policy if exists "payments_select_own_or_admin" on public.payments;
create policy "payments_select_own_or_admin"
on public.payments for select
to authenticated
using (customer_id = auth.uid() or public.is_admin());

drop policy if exists "payments_insert_own_pending" on public.payments;
create policy "payments_insert_own_pending"
on public.payments for insert
to authenticated
with check (
  customer_id = auth.uid()
  and status = 'pending'
  and verified_by is null
  and verified_at is null
  and (
    (rental_booking_id is not null and exists (
      select 1 from public.rental_bookings r
      where r.id = rental_booking_id and r.customer_id = auth.uid()
    ))
    or (repair_booking_id is not null and exists (
      select 1 from public.repair_bookings r
      where r.id = repair_booking_id and r.customer_id = auth.uid()
    ))
    or (sales_enquiry_id is not null and exists (
      select 1 from public.sales_enquiries s
      where s.id = sales_enquiry_id and s.customer_id = auth.uid()
    ))
  )
);

drop policy if exists "payments_admin_insert" on public.payments;
create policy "payments_admin_insert"
on public.payments for insert
to authenticated
with check (public.is_admin());

drop policy if exists "payments_admin_update" on public.payments;
create policy "payments_admin_update"
on public.payments for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "payments_admin_delete" on public.payments;
create policy "payments_admin_delete"
on public.payments for delete
to authenticated
using (public.is_admin());

-- notifications --------------------------------------------------------------
drop policy if exists "notifications_select_own_or_admin" on public.notifications;
create policy "notifications_select_own_or_admin"
on public.notifications for select
to authenticated
using (user_id = auth.uid() or public.is_admin());

drop policy if exists "notifications_update_own" on public.notifications;
create policy "notifications_update_own"
on public.notifications for update
to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

drop policy if exists "notifications_admin_insert" on public.notifications;
create policy "notifications_admin_insert"
on public.notifications for insert
to authenticated
with check (public.is_admin());

drop policy if exists "notifications_delete_own_or_admin" on public.notifications;
create policy "notifications_delete_own_or_admin"
on public.notifications for delete
to authenticated
using (user_id = auth.uid() or public.is_admin());

-- reviews --------------------------------------------------------------------
drop policy if exists "reviews_public_read_published" on public.reviews;
create policy "reviews_public_read_published"
on public.reviews for select
to anon, authenticated
using (is_published or customer_id = auth.uid() or public.is_admin());

drop policy if exists "reviews_insert_own_unpublished" on public.reviews;
create policy "reviews_insert_own_unpublished"
on public.reviews for insert
to authenticated
with check (customer_id = auth.uid() and is_published = false);

drop policy if exists "reviews_update_admin" on public.reviews;
create policy "reviews_update_admin"
on public.reviews for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "reviews_delete_admin" on public.reviews;
create policy "reviews_delete_admin"
on public.reviews for delete
to authenticated
using (public.is_admin());

-- company_settings -----------------------------------------------------------
drop policy if exists "company_settings_public_read" on public.company_settings;
create policy "company_settings_public_read"
on public.company_settings for select
to anon, authenticated
using (true);

drop policy if exists "company_settings_admin_write" on public.company_settings;
create policy "company_settings_admin_write"
on public.company_settings for all
to authenticated
using (public.is_admin())
with check (public.is_admin());
