-- Bruno Motor database functions, guards and notification triggers

-- ---------------------------------------------------------------------------
-- helpers
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

grant execute on function public.is_admin() to anon, authenticated;

-- ---------------------------------------------------------------------------
-- updated_at triggers
-- ---------------------------------------------------------------------------
drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists set_vehicles_updated_at on public.vehicles;
create trigger set_vehicles_updated_at before update on public.vehicles
for each row execute function public.set_updated_at();

drop trigger if exists set_rentals_updated_at on public.rental_bookings;
create trigger set_rentals_updated_at before update on public.rental_bookings
for each row execute function public.set_updated_at();

drop trigger if exists set_sales_updated_at on public.sales_enquiries;
create trigger set_sales_updated_at before update on public.sales_enquiries
for each row execute function public.set_updated_at();

drop trigger if exists set_services_updated_at on public.services;
create trigger set_services_updated_at before update on public.services
for each row execute function public.set_updated_at();

drop trigger if exists set_repairs_updated_at on public.repair_bookings;
create trigger set_repairs_updated_at before update on public.repair_bookings
for each row execute function public.set_updated_at();

drop trigger if exists set_payments_updated_at on public.payments;
create trigger set_payments_updated_at before update on public.payments
for each row execute function public.set_updated_at();

drop trigger if exists set_company_settings_updated_at on public.company_settings;
create trigger set_company_settings_updated_at before update on public.company_settings
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- new auth user -> profile (always CUSTOMER)
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, phone, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    new.email,
    new.raw_user_meta_data ->> 'phone',
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- guards: users can never promote themselves or alter protected fields
-- ---------------------------------------------------------------------------
create or replace function public.guard_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role then
    if coalesce(auth.role(), 'service_role') <> 'service_role' then
      raise exception 'Only a database administrator can change user roles';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists guard_profile_role_trigger on public.profiles;
create trigger guard_profile_role_trigger
before update on public.profiles
for each row execute function public.guard_profile_role();

create or replace function public.guard_rental_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or public.is_admin() then
    return new;
  end if;
  if new.vehicle_id is distinct from old.vehicle_id
     or new.customer_id is distinct from old.customer_id
     or new.daily_rate is distinct from old.daily_rate
     or new.days is distinct from old.days
     or new.total_amount is distinct from old.total_amount
     or new.pickup_date is distinct from old.pickup_date
     or new.return_date is distinct from old.return_date then
    raise exception 'Booking pricing and dates cannot be changed by customers';
  end if;
  if new.status is distinct from old.status then
    if not (old.status = 'pending' and new.status = 'cancelled') then
      raise exception 'You can only cancel a pending booking';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists guard_rental_update_trigger on public.rental_bookings;
create trigger guard_rental_update_trigger
before update on public.rental_bookings
for each row execute function public.guard_rental_update();

create or replace function public.guard_sales_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or public.is_admin() then
    return new;
  end if;
  if new.vehicle_id is distinct from old.vehicle_id
     or new.customer_id is distinct from old.customer_id
     or new.offered_price is distinct from old.offered_price
     or new.message is distinct from old.message then
    raise exception 'Enquiry details cannot be changed after submission';
  end if;
  if new.status is distinct from old.status
     and not (new.status = 'closed' and old.status in ('new', 'contacted')) then
    raise exception 'You can only close an enquiry that is still open';
  end if;
  return new;
end;
$$;

drop trigger if exists guard_sales_update_trigger on public.sales_enquiries;
create trigger guard_sales_update_trigger
before update on public.sales_enquiries
for each row execute function public.guard_sales_update();

create or replace function public.guard_repair_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or public.is_admin() then
    return new;
  end if;
  if new.service_id is distinct from old.service_id
     or new.customer_id is distinct from old.customer_id
     or new.quotation_amount is distinct from old.quotation_amount
     or new.quotation_notes is distinct from old.quotation_notes then
    raise exception 'Repair details and quotations cannot be changed by customers';
  end if;
  if new.status is distinct from old.status
     and not (old.status = 'pending' and new.status = 'cancelled') then
    raise exception 'You can only cancel a pending repair request';
  end if;
  return new;
end;
$$;

drop trigger if exists guard_repair_update_trigger on public.repair_bookings;
create trigger guard_repair_update_trigger
before update on public.repair_bookings
for each row execute function public.guard_repair_update();

create or replace function public.guard_notification_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or public.is_admin() then
    return new;
  end if;
  if new.user_id is distinct from old.user_id
     or new.title is distinct from old.title
     or new.body is distinct from old.body
     or new.type is distinct from old.type then
    raise exception 'Only the read status of a notification can be changed';
  end if;
  return new;
end;
$$;

drop trigger if exists guard_notification_update_trigger on public.notifications;
create trigger guard_notification_update_trigger
before update on public.notifications
for each row execute function public.guard_notification_update();

-- ---------------------------------------------------------------------------
-- notifications
-- ---------------------------------------------------------------------------
create or replace function public.notify_rental_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_vehicle text;
  v_admin record;
begin
  select make || ' ' || model into v_vehicle from public.vehicles where id = new.vehicle_id;

  if tg_op = 'INSERT' then
    for v_admin in select id from public.profiles where role = 'admin' loop
      insert into public.notifications (user_id, title, body, type, entity_type, entity_id)
      values (
        v_admin.id,
        'New rental booking',
        'Booking ' || new.booking_ref || ' was submitted for the ' || coalesce(v_vehicle, 'vehicle') || '.',
        'rental',
        'rental_booking',
        new.id
      );
    end loop;
    insert into public.notifications (user_id, title, body, type, entity_type, entity_id)
    values (
      new.customer_id,
      'Booking received',
      'We received rental booking ' || new.booking_ref || '. Our team will review it shortly.',
      'rental',
      'rental_booking',
      new.id
    );
  elsif tg_op = 'UPDATE' and new.status is distinct from old.status then
    insert into public.notifications (user_id, title, body, type, entity_type, entity_id)
    values (
      new.customer_id,
      'Rental booking ' || replace(new.status, '_', ' '),
      'Booking ' || new.booking_ref || ' is now ' || replace(new.status, '_', ' ') || '.',
      'rental',
      'rental_booking',
      new.id
    );
  end if;
  return new;
end;
$$;

drop trigger if exists notify_rental_change_trigger on public.rental_bookings;
create trigger notify_rental_change_trigger
after insert or update on public.rental_bookings
for each row execute function public.notify_rental_change();

create or replace function public.notify_sales_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_vehicle text;
  v_admin record;
begin
  select make || ' ' || model into v_vehicle from public.vehicles where id = new.vehicle_id;

  if tg_op = 'INSERT' then
    for v_admin in select id from public.profiles where role = 'admin' loop
      insert into public.notifications (user_id, title, body, type, entity_type, entity_id)
      values (
        v_admin.id,
        'New purchase enquiry',
        'Enquiry ' || new.reference || ' for the ' || coalesce(v_vehicle, 'vehicle') || '.',
        'sales',
        'sales_enquiry',
        new.id
      );
    end loop;
    insert into public.notifications (user_id, title, body, type, entity_type, entity_id)
    values (
      new.customer_id,
      'Enquiry received',
      'We received your purchase enquiry ' || new.reference || '. A member of our team will contact you.',
      'sales',
      'sales_enquiry',
      new.id
    );
  elsif tg_op = 'UPDATE' and new.status is distinct from old.status then
    insert into public.notifications (user_id, title, body, type, entity_type, entity_id)
    values (
      new.customer_id,
      'Purchase enquiry updated',
      'Enquiry ' || new.reference || ' is now ' || replace(new.status, '_', ' ') || '.',
      'sales',
      'sales_enquiry',
      new.id
    );
  end if;
  return new;
end;
$$;

drop trigger if exists notify_sales_change_trigger on public.sales_enquiries;
create trigger notify_sales_change_trigger
after insert or update on public.sales_enquiries
for each row execute function public.notify_sales_change();

create or replace function public.notify_repair_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_admin record;
begin
  if tg_op = 'INSERT' then
    for v_admin in select id from public.profiles where role = 'admin' loop
      insert into public.notifications (user_id, title, body, type, entity_type, entity_id)
      values (
        v_admin.id,
        'New repair request',
        'Repair request ' || new.reference || ' for ' || new.vehicle_make || ' ' || new.vehicle_model || '.',
        'repair',
        'repair_booking',
        new.id
      );
    end loop;
    insert into public.notifications (user_id, title, body, type, entity_type, entity_id)
    values (
      new.customer_id,
      'Repair request received',
      'We received repair request ' || new.reference || '. We will review it and send a quotation.',
      'repair',
      'repair_booking',
      new.id
    );
  elsif tg_op = 'UPDATE' then
    if new.status is distinct from old.status then
      insert into public.notifications (user_id, title, body, type, entity_type, entity_id)
      values (
        new.customer_id,
        'Repair status updated',
        'Repair ' || new.reference || ' is now ' || replace(new.status, '_', ' ') || '.',
        'repair',
        'repair_booking',
        new.id
      );
    elsif new.quotation_amount is distinct from old.quotation_amount
          and new.quotation_amount is not null then
      insert into public.notifications (user_id, title, body, type, entity_type, entity_id)
      values (
        new.customer_id,
        'Quotation ready',
        'A quotation of MWK ' || to_char(new.quotation_amount, 'FM999G999G999G990D00') ||
          ' is ready for repair ' || new.reference || '.',
        'repair',
        'repair_booking',
        new.id
      );
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists notify_repair_change_trigger on public.repair_bookings;
create trigger notify_repair_change_trigger
after insert or update on public.repair_bookings
for each row execute function public.notify_repair_change();

create or replace function public.notify_payment_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_admin record;
begin
  if tg_op = 'INSERT' then
    for v_admin in select id from public.profiles where role = 'admin' loop
      insert into public.notifications (user_id, title, body, type, entity_type, entity_id)
      values (
        v_admin.id,
        'Payment submitted',
        'A payment of MWK ' || to_char(new.amount, 'FM999G999G999G990D00') ||
          ' was submitted for verification.',
        'payment',
        'payment',
        new.id
      );
    end loop;
  elsif tg_op = 'UPDATE' and new.status is distinct from old.status then
    insert into public.notifications (user_id, title, body, type, entity_type, entity_id)
    values (
      new.customer_id,
      'Payment ' || new.status,
      'Your payment of MWK ' || to_char(new.amount, 'FM999G999G999G990D00') ||
        ' has been ' || new.status || '.',
      'payment',
      'payment',
      new.id
    );
  end if;
  return new;
end;
$$;

drop trigger if exists notify_payment_change_trigger on public.payments;
create trigger notify_payment_change_trigger
after insert or update on public.payments
for each row execute function public.notify_payment_change();

-- ---------------------------------------------------------------------------
-- secure customer operation: create rental booking
-- ---------------------------------------------------------------------------
create or replace function public.create_rental_booking(
  p_vehicle_id uuid,
  p_pickup_date date,
  p_return_date date,
  p_pickup_location text,
  p_return_location text,
  p_notes text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_vehicle public.vehicles;
  v_days integer;
  v_total numeric(14, 2);
  v_id uuid;
begin
  if v_uid is null then
    raise exception 'You must be signed in to book a vehicle';
  end if;
  if p_pickup_date is null or p_return_date is null then
    raise exception 'Select a pickup and return date';
  end if;
  if p_return_date <= p_pickup_date then
    raise exception 'Return date must be after the pickup date';
  end if;
  if p_pickup_date < current_date then
    raise exception 'Pickup date cannot be in the past';
  end if;
  if coalesce(trim(p_pickup_location), '') = '' or coalesce(trim(p_return_location), '') = '' then
    raise exception 'Select pickup and return locations';
  end if;

  select * into v_vehicle from public.vehicles where id = p_vehicle_id;
  if not found then
    raise exception 'Vehicle not found';
  end if;
  if v_vehicle.listing_status <> 'published'
     or v_vehicle.purpose not in ('hire', 'both')
     or not v_vehicle.is_available then
    raise exception 'This vehicle is not available for hire';
  end if;
  if v_vehicle.daily_rate is null then
    raise exception 'This vehicle does not have a rental rate yet';
  end if;

  if exists (
    select 1 from public.rental_bookings
    where vehicle_id = p_vehicle_id
      and status in ('approved', 'active')
      and daterange(pickup_date, return_date, '[]') &&
          daterange(p_pickup_date, p_return_date, '[]')
  ) then
    raise exception 'Those dates are already booked for this vehicle';
  end if;

  v_days := (p_return_date - p_pickup_date);
  v_total := v_days * v_vehicle.daily_rate;

  insert into public.rental_bookings (
    customer_id, vehicle_id, pickup_date, return_date, pickup_location,
    return_location, days, daily_rate, total_amount, status, customer_notes
  ) values (
    v_uid, p_vehicle_id, p_pickup_date, p_return_date, trim(p_pickup_location),
    trim(p_return_location), v_days, v_vehicle.daily_rate, v_total, 'pending',
    nullif(trim(coalesce(p_notes, '')), '')
  )
  returning id into v_id;

  return v_id;
end;
$$;

revoke all on function public.create_rental_booking(uuid, date, date, text, text, text) from public;
grant execute on function public.create_rental_booking(uuid, date, date, text, text, text)
  to authenticated;

-- ---------------------------------------------------------------------------
-- secure admin operations
-- ---------------------------------------------------------------------------
create or replace function public.admin_update_rental_status(
  p_booking_id uuid,
  p_status text,
  p_admin_notes text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_booking public.rental_bookings;
begin
  if not public.is_admin() then
    raise exception 'Administrator access required';
  end if;
  if p_status not in ('pending', 'approved', 'rejected', 'active', 'completed', 'cancelled') then
    raise exception 'Invalid rental status';
  end if;

  select * into v_booking from public.rental_bookings where id = p_booking_id;
  if not found then
    raise exception 'Booking not found';
  end if;

  if p_status in ('approved', 'active') then
    if exists (
      select 1 from public.rental_bookings
      where id <> p_booking_id
        and vehicle_id = v_booking.vehicle_id
        and status in ('approved', 'active')
        and daterange(pickup_date, return_date, '[]') &&
            daterange(v_booking.pickup_date, v_booking.return_date, '[]')
    ) then
      raise exception 'Another approved rental overlaps these dates';
    end if;
  end if;

  update public.rental_bookings
  set
    status = p_status,
    admin_notes = coalesce(p_admin_notes, admin_notes),
    approved_at = case
      when p_status = 'approved' and approved_at is null then now()
      else approved_at
    end,
    completed_at = case
      when p_status = 'completed' and completed_at is null then now()
      else completed_at
    end
  where id = p_booking_id;
end;
$$;

create or replace function public.admin_verify_payment(
  p_payment_id uuid,
  p_status text,
  p_admin_notes text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Administrator access required';
  end if;
  if p_status not in ('verified', 'rejected') then
    raise exception 'Invalid payment status';
  end if;
  update public.payments
  set
    status = p_status,
    admin_notes = coalesce(p_admin_notes, admin_notes),
    verified_by = auth.uid(),
    verified_at = now()
  where id = p_payment_id;
end;
$$;

create or replace function public.admin_send_quotation(
  p_repair_id uuid,
  p_amount numeric,
  p_notes text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Administrator access required';
  end if;
  if p_amount is null or p_amount <= 0 then
    raise exception 'Enter a valid quotation amount';
  end if;
  update public.repair_bookings
  set
    quotation_amount = p_amount,
    quotation_notes = p_notes,
    status = 'quoted'
  where id = p_repair_id;
end;
$$;

create or replace function public.admin_update_repair_status(
  p_repair_id uuid,
  p_status text,
  p_admin_notes text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Administrator access required';
  end if;
  if p_status not in ('pending', 'quoted', 'approved', 'in_progress', 'completed', 'cancelled') then
    raise exception 'Invalid repair status';
  end if;
  update public.repair_bookings
  set
    status = p_status,
    admin_notes = coalesce(p_admin_notes, admin_notes),
    completed_at = case
      when p_status = 'completed' and completed_at is null then now()
      else completed_at
    end
  where id = p_repair_id;
end;
$$;

revoke all on function public.admin_update_rental_status(uuid, text, text) from public;
revoke all on function public.admin_verify_payment(uuid, text, text) from public;
revoke all on function public.admin_send_quotation(uuid, numeric, text) from public;
revoke all on function public.admin_update_repair_status(uuid, text, text) from public;

grant execute on function public.admin_update_rental_status(uuid, text, text) to authenticated;
grant execute on function public.admin_verify_payment(uuid, text, text) to authenticated;
grant execute on function public.admin_send_quotation(uuid, numeric, text) to authenticated;
grant execute on function public.admin_update_repair_status(uuid, text, text) to authenticated;

-- ---------------------------------------------------------------------------
-- realtime
-- ---------------------------------------------------------------------------
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'notifications'
  ) then
    alter publication supabase_realtime add table public.notifications;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'rental_bookings'
  ) then
    alter publication supabase_realtime add table public.rental_bookings;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'repair_bookings'
  ) then
    alter publication supabase_realtime add table public.repair_bookings;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'sales_enquiries'
  ) then
    alter publication supabase_realtime add table public.sales_enquiries;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'payments'
  ) then
    alter publication supabase_realtime add table public.payments;
  end if;
end;
$$;

-- ---------------------------------------------------------------------------
-- Customer self-service transitions (only safe fields/status changes)
-- ---------------------------------------------------------------------------

create or replace function public.cancel_my_rental(p_booking_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.rental_bookings
  set status = 'cancelled'
  where id = p_booking_id
    and customer_id = auth.uid()
    and status = 'pending';

  if not found then
    raise exception 'This booking can no longer be cancelled.';
  end if;
end;
$$;

revoke all on function public.cancel_my_rental(uuid) from public;
grant execute on function public.cancel_my_rental(uuid) to authenticated;

create or replace function public.cancel_my_repair(p_repair_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.repair_bookings
  set status = 'cancelled'
  where id = p_repair_id
    and customer_id = auth.uid()
    and status = 'pending';

  if not found then
    raise exception 'This repair request can no longer be cancelled.';
  end if;
end;
$$;

revoke all on function public.cancel_my_repair(uuid) from public;
grant execute on function public.cancel_my_repair(uuid) to authenticated;

create or replace function public.close_my_enquiry(p_enquiry_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.sales_enquiries
  set status = 'closed'
  where id = p_enquiry_id
    and customer_id = auth.uid()
    and status in ('new', 'contacted');

  if not found then
    raise exception 'This enquiry can no longer be closed.';
  end if;
end;
$$;

revoke all on function public.close_my_enquiry(uuid) from public;
grant execute on function public.close_my_enquiry(uuid) to authenticated;
