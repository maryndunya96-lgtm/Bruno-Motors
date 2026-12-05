-- Bruno Motor storage buckets and object policies

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('vehicle-images', 'vehicle-images', true, 10485760, array['image/jpeg', 'image/png', 'image/webp']),
  ('repair-images', 'repair-images', false, 10485760, array['image/jpeg', 'image/png', 'image/webp']),
  ('profile-images', 'profile-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- vehicle-images: public read, admin write -----------------------------------
drop policy if exists "vehicle_images_storage_public_read" on storage.objects;
create policy "vehicle_images_storage_public_read"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'vehicle-images');

drop policy if exists "vehicle_images_storage_admin_write" on storage.objects;
create policy "vehicle_images_storage_admin_write"
on storage.objects for insert
to authenticated
with check (bucket_id = 'vehicle-images' and public.is_admin());

drop policy if exists "vehicle_images_storage_admin_update" on storage.objects;
create policy "vehicle_images_storage_admin_update"
on storage.objects for update
to authenticated
using (bucket_id = 'vehicle-images' and public.is_admin())
with check (bucket_id = 'vehicle-images' and public.is_admin());

drop policy if exists "vehicle_images_storage_admin_delete" on storage.objects;
create policy "vehicle_images_storage_admin_delete"
on storage.objects for delete
to authenticated
using (bucket_id = 'vehicle-images' and public.is_admin());

-- repair-images: private, owner folder or admin ------------------------------
drop policy if exists "repair_images_storage_owner_read" on storage.objects;
create policy "repair_images_storage_owner_read"
on storage.objects for select
to authenticated
using (
  bucket_id = 'repair-images'
  and (
    public.is_admin()
    or (storage.foldername(name))[1] = auth.uid()::text
  )
);

drop policy if exists "repair_images_storage_owner_insert" on storage.objects;
create policy "repair_images_storage_owner_insert"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'repair-images'
  and (
    public.is_admin()
    or (storage.foldername(name))[1] = auth.uid()::text
  )
);

drop policy if exists "repair_images_storage_owner_delete" on storage.objects;
create policy "repair_images_storage_owner_delete"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'repair-images'
  and (
    public.is_admin()
    or (storage.foldername(name))[1] = auth.uid()::text
  )
);

-- profile-images: public read, owner folder write ----------------------------
drop policy if exists "profile_images_storage_public_read" on storage.objects;
create policy "profile_images_storage_public_read"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'profile-images');

drop policy if exists "profile_images_storage_owner_insert" on storage.objects;
create policy "profile_images_storage_owner_insert"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'profile-images'
  and (
    public.is_admin()
    or (storage.foldername(name))[1] = auth.uid()::text
  )
);

drop policy if exists "profile_images_storage_owner_update" on storage.objects;
create policy "profile_images_storage_owner_update"
on storage.objects for update
to authenticated
using (
  bucket_id = 'profile-images'
  and (
    public.is_admin()
    or (storage.foldername(name))[1] = auth.uid()::text
  )
)
with check (
  bucket_id = 'profile-images'
  and (
    public.is_admin()
    or (storage.foldername(name))[1] = auth.uid()::text
  )
);

drop policy if exists "profile_images_storage_owner_delete" on storage.objects;
create policy "profile_images_storage_owner_delete"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'profile-images'
  and (
    public.is_admin()
    or (storage.foldername(name))[1] = auth.uid()::text
  )
);
