# Data model

Schema expectation: `supabase/migrations/0001_marketplace.sql`. The Next.js app does not apply it.

The Worker talks to Supabase over HTTPS with the anon key and, on the server only, the service-role key. There is no direct Postgres connection and no pool. The service-role key is a Wrangler secret for staging and production.

Monetary amounts are `integer` cents. `currency` is always `EUR`. Localized copy is stored as `*_pt` and `*_en` columns. Domain objects use `{ pt, en }`.

## Tables

- `cooks` — public profile plus `whatsapp_e164`. The phone is not in `cooks_public`.
- `dishes` — menu items. `price_cents > 0`. `allergens` is a text array of the codes in `ALLERGENS`.
- `customers` — one row per `auth.users` id, created by `handle_new_user`.
- `food_requests` — immutable snapshot. `status` can only be `submitted`.
- `food_request_lines` — names and prices copied at submit time. `line_total_cents = quantity * unit_price_cents`. `dish_id` is not a foreign key so a later menu edit does not rewrite history.

## Access

- Anonymous and signed-in users can read `cooks_public` and available dishes of active cooks.
- `cook_is_active` is `security definer` so the dish policy can see cook status without granting `select` on `cooks`.
- Customers can read and update their own profile. They can read their own requests and lines.
- There is no update or delete policy on requests. Snapshots stay as sent.
- The service role bypasses RLS. Checkout uses it to read `whatsapp_e164` and to insert the snapshot. The customer id comes from the verified session, never from the JSON body.

## Images

`image_path` is reserved. Expected later paths are `cooks/{cookId}/avatar` and `dishes/{dishId}/photo` in a public Storage bucket. The mock data uses `null`.

## Local substitute

Until Supabase is configured, `src/data/mock` is the catalogue. Phone numbers for the five cooks live in `src/data/mock/cook-contacts.server.ts` and are fictional (`+351910000001` through `+351910000005`). Request snapshots sit in a process-local map outside production.
