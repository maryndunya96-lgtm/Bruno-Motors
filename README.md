# Bruno Motor

Bruno Motor is a vehicle sales and hire website with a customer portal and an admin workspace. Customers can browse vehicles, create sales enquiries, request rentals or repairs, submit payment records for manual verification, and view account notifications. Admins manage stock, bookings, repairs, customers, payment verification, reports, and company settings.

The frontend is an Expo Router / React Native application exported for the web. Supabase provides authentication, PostgreSQL, row-level security, storage, and realtime notifications. Railway hosts the exported web app; it does not replace Supabase.

## Run locally

1. Install Node.js 22 and dependencies with `npm ci`.
2. Copy `.env.example` to `.env.local` and fill in the Supabase project URL and public anon/publishable key.
3. Run `npm start` for Expo development, or `npm run build:web` to export the web app to `dist/`.

## Deploy the web app to Railway

Create a Railway project and deploy this repository as a service. Railway detects the root `Dockerfile`. The Docker build exports Expo's web bundle and serves it with the small Node server in `server.mjs`, including client-side route fallback. In the Railway service settings, set the health check path to `/health`.

Set these service variables in Railway before the first deploy:

| Variable | Value |
| --- | --- |
| `EXPO_PUBLIC_SUPABASE_URL` | Supabase Project URL, e.g. `https://your-project.supabase.co` |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Supabase publishable/anon key |
| `EXPO_PUBLIC_SITE_URL` | Optional production site origin; if omitted, password recovery uses the browser's current origin |

Expo embeds `EXPO_PUBLIC_*` values into the browser bundle during the Docker build. These two values must be set in Railway's service variables before building. The anon/publishable key is public by design; never use a Supabase service-role key here. After deployment, generate a Railway domain or attach a custom domain, then add that production origin and `/reset-password` path to Supabase Authentication's allowed redirect URLs. Set the production site URL in Supabase Authentication URL Configuration as well.

The deployment serves the web application only. Android and iOS binaries still need a mobile build and distribution workflow, such as EAS Build.

## Supabase setup

1. Create a Supabase project and place its Project URL and anon/publishable key in `.env.local` for local development.
2. Apply the SQL files in `supabase/migrations/` in filename order, then run `supabase/seed.sql` if sample listings are wanted.
3. Configure the Supabase Authentication site URL and redirect URLs for localhost and the deployed Railway domain.
4. Register the first account, then promote it to admin using the SQL procedure in [supabase/README.md](supabase/README.md).

Never expose the Supabase service-role key in Expo variables or the client bundle.

## Project commands

- `npm start` — start Expo development server
- `npm run web` — run the web app locally
- `npm run build:web` — export web files to `dist/`
- `npm run typecheck` — run TypeScript checks
- `npm run lint` — run Expo ESLint
