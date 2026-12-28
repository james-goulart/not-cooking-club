# Catalogue operations

The app does not apply SQL. Run it in the Supabase SQL editor or with the Supabase CLI against a disposable project. Do not run the fixture seed on the shared production database.

## Schema

1. Apply `supabase/migrations/0001_marketplace.sql`.
2. Apply `supabase/migrations/0002_checkout_security.sql`.
3. Confirm the API reload finished (`notify pgrst` is at the end of the second migration).

`0002` removes direct inserts into `food_requests`. Snapshots are created only by `create_food_request`, which is granted to `service_role`. Anonymous and signed-in clients can read `cooks_public` and dishes of active cooks, including sold-out dishes. They cannot read `cooks.whatsapp_e164`.

## Local fixture seed

The seed inserts the five fictional cooks and fifty fictional dishes, including fictional WhatsApp numbers. It aborts unless the session opts in.

Uncomment this line in `supabase/seed.sql` on a disposable database only, then run the file:

```sql
select set_config('ntec.allow_fixture_seed', 'on', true);
```

Leave that line commented in any copy that could be pasted into production.

## Worker configuration

Set these as Worker secrets or in local `.env.local` / `.dev.vars`. Never prefix the service role with `NEXT_PUBLIC_` and never commit it.

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

With the public URL and anon key set, catalogue reads use Supabase. Without them, local development (`APP_ENV` unset or `development`) uses the fictional mock catalogue. Staging and production without those public variables serve an empty catalogue, not the mock. Without the service role, request snapshots stay in the process-local store outside production and fail closed in production. The dev header user `usr_e2e_customer` is not an Auth UUID, so it cannot be stored in `customers`.

A build that has the public Supabase variables inlined will call Supabase while prerendering catalogue pages. A build with those variables empty keeps using the mock catalogue.

## Manual catalogue edits

Use the Supabase dashboard as an operator (the dashboard uses a privileged role). The browser client cannot insert cooks, dishes, or requests.

- Cooks live in `public.cooks`. `active = false` hides that cook and all of their dishes from the public catalogue and from direct reads of `dishes`. The phone stays on `cooks`, not on `cooks_public`.
- Dishes live in `public.dishes`. `available = false` keeps the dish visible and blocks checkout. There is no separate hidden flag and no minimum-order column.
- Prices are integer EUR cents. Changing a price does not rewrite old `food_request_lines`.
- Images go in the public Storage bucket `catalogue`. Expected object names are `cooks/{cookId}/avatar` and `dishes/{dishId}/photo`. Store that path in `image_path`. Anonymous and signed-in users can read objects in the bucket. They have no insert, update, or delete policy. Upload from the dashboard or with the service role. The bucket allows JPEG, PNG, and WebP up to 5 MB.
- Customers are created by the `handle_new_user` trigger on `auth.users`. Do not insert passwords or a second user table.
- Requests are rows in `food_requests` plus `food_request_lines`. Status stays `submitted`. That is not a confirmed order. Do not edit a snapshot to match a later price change.

## Checkout limits

The server accepts 1–30 lines, quantities 1–20, and a note up to 500 characters. `create_food_request` rejects an account that already stored 10 requests in the past hour. Retries of the same idempotency key do not count again.

The browser sends `Idempotency-Key`. The server derives the public reference from that key and the authenticated user id. The same key and the same payload return the original request. The same key with a different payload is rejected. A price or availability change returns `price_changed` or `unavailable` and does not insert a second snapshot.

## Google sign-in branding

Google's account picker and consent page do not read the app's `productName`. They show the **OAuth consent screen** in the Google Cloud project that owns the Web client id pasted into Supabase Auth → Providers → Google.

Set that screen so customers see **Not Cooking Club**, not the Supabase or GCP project id:

1. Open [Google Cloud Console → APIs & Services → OAuth consent screen](https://console.cloud.google.com/apis/credentials/consent) for the project that created the OAuth client.
2. Branding / App information: App name `Not Cooking Club`. User support email: a real inbox you monitor.
3. App logo is optional. A square PNG at least 120×120 looks better than Google's letter avatar.
4. Authorized domains must include `supabase.co` (required because the redirect URI is `https://<project-ref>.supabase.co/auth/v1/callback`). After a custom Auth domain is attached in Supabase, add that host too.
5. Save. The next Google sign-in uses the new name. Existing sessions do not need to sign out first.

The line that still says **Continue to `<project-ref>.supabase.co`** is the OAuth redirect host, not the app name. Hiding that hostname needs a [Supabase custom domain](https://supabase.com/docs/guides/platform/custom-domains) on Auth, then the same host on the Google client's Authorized redirect URIs. The Next.js `/auth/callback` route is the app return URL; do not put it on the Google client.

Do not use Supabase's shared Google client in production. A shared client brands as Supabase. Paste this project's own client id and secret into the Google provider.
