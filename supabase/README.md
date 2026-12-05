# Bruno Motor Supabase setup

## 1. Create the project

1. Create a project at https://supabase.com.
2. Open **Project Settings → API** and copy:
   - Project URL
   - Publishable / anon key (never the service role key)
3. Paste them into `.env.local`:

```
EXPO_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=YOUR-ANON-KEY
EXPO_PUBLIC_SITE_URL=http://localhost:8081
```

## 2. Apply the database

Using the Supabase CLI from the project root:

```bash
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase db push
```

Or paste the migration files into the SQL Editor in filename order:

1. `migrations/20260101000000_initial_schema.sql`
2. `migrations/20260101000100_functions_and_triggers.sql`
3. `migrations/20260101000200_rls_policies.sql`
4. `migrations/20260101000300_storage.sql`
5. `seed.sql`

The storage migration creates the `vehicle-images` (public), `repair-images`
(private) and `profile-images` (public, owner-write) buckets with file type and
size restrictions.

## 3. Auth settings

In **Authentication → URL Configuration**:

- Site URL: `http://localhost:8081` for development, your Railway domain in production.
- Redirect URLs: `http://localhost:8081/reset-password`, `http://localhost:8081/login`,
  and `https://YOUR-RAILWAY-DOMAIN/reset-password` plus the production login route.

For Railway, also set `EXPO_PUBLIC_SUPABASE_URL` and
`EXPO_PUBLIC_SUPABASE_ANON_KEY` as service variables before deployment. Expo
embeds these public values during the web build. Optionally set
`EXPO_PUBLIC_SITE_URL` to the production origin.

New sign-ups always receive the `customer` role through the
`handle_new_user` trigger. A database trigger blocks every non-service-role
attempt to change `profiles.role`, so customers cannot promote themselves.

## 4. Create the first administrator

Register a normal account in the app, then run this in the SQL Editor (the SQL
Editor runs as a trusted role, which the role guard allows):

```sql
update public.profiles
set role = 'admin'
where email = 'admin@example.com';
```

Sign out and sign back in to be routed to the admin dashboard.

## 5. Realtime

The migrations add `notifications`, `rental_bookings`, `repair_bookings`,
`sales_enquiries` and `payments` to the `supabase_realtime` publication. If your
project has Realtime disabled, enable it under **Database → Replication**.

## 6. Security notes

- The anon/publishable key is the only key used by the app.
- Row Level Security is enabled on every table.
- Customers can only read their own records; vehicle prices, quotations,
  booking totals and payment verification are protected by policies, guards and
  security-definer functions.
- Only verified payments count towards revenue in reports.
