# 02 — Database, backend and security

- Branch: `feature/backend`
- Baseline: `6db1acbc09f5b3a844b0c6bd5f5305773f6a34a1`
- Implementation: `b3f07b7b43d5cf74628488c5cd663cb769629342`

## What landed

Public catalogue reads go through the anon key and explicit column lists. `cooks.whatsapp_e164` is not in `cooks_public` or the dish select list. Sold-out dishes stay visible. Dishes of inactive cooks are filtered out. `getCook` can still return an inactive cook when the service role can call `read_cook_public`; the anon view stays limited to active cooks.

`POST /api/requests` still uses `getRequestSession` and `createFoodRequest`. With `SUPABASE_SERVICE_ROLE_KEY` set, the snapshot is inserted only by `public.create_food_request` (service role, `search_path = public`). The RPC locks the cook and dishes, recomputes integer-cent totals from database prices, and writes the request and line snapshots in one transaction. Customers no longer have an insert policy or insert grant on requests or lines.

The browser's `Idempotency-Key` header (already sent by checkout) is hashed with the session user id into `req_` plus 32 hex chars. The same key and payload replays. The same key with a different payload returns `validation`. Ten stored requests per user per hour also return `validation`. Price or availability drift at commit time returns `price_changed` or `unavailable` and does not insert a changed snapshot.

The WhatsApp URL is `https://wa.me/<digits>?text=<encodeURIComponent(message)>`. The message includes the reference, lines, quantities, prices, subtotal, optional note, and a request to confirm availability and fulfilment. Nothing is sent to WhatsApp.

## Files

- `supabase/migrations/0002_checkout_security.sql`
- `supabase/seed.sql`
- `supabase/OPERATIONS.md`
- `src/lib/supabase/service.ts`
- `src/services/catalogue/index.ts`
- `src/services/catalogue/mock-catalogue-adapter.ts`
- `src/services/catalogue/supabase-catalogue-adapter.ts`
- `src/data/supabase/*`
- `src/services/checkout/*` persistence, idempotency, and message changes
- `src/app/api/requests/route.ts`

Domain types were not changed. No dependency was added.

## Interfaces

- `CatalogueAdapter` via `getCatalogueAdapter()`. Mock stays in place until `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are set.
- `FoodRequestStore.save` via `getFoodRequestStore()`. Service role selects the Supabase store.
- `CookContactLookup` via `getCookContactLookup()`. Service role reads `id, whatsapp_e164, active` on the server. Otherwise the fictional mock numbers remain.
- Session user comes from `getRequestSession`. The customer id is never taken from the JSON body.
- Header: `Idempotency-Key`, 8–128 characters from `[A-Za-z0-9._:-]`.

## Tests and commands

`npm run test`: 12 files, 55 tests, passed. Coverage includes sold-out versus inactive-cook visibility, column lists, forged customer/total fields, quantity and duplicate-dish rejection, commit-time `price_changed`, idempotent replay versus conflicting key, WhatsApp digit and query encoding, and static checks of the migration grants.

Not run against Postgres. `psql` and Docker are not installed, and there are no Supabase credentials. Unverified: applying both migrations, RLS as `anon` and as two authenticated users, storage uploads, the RPC transaction rolling back, and concurrent idempotency locks.

`npx tsc --noEmit` and `npm run build` passed on this branch after setting aside three untracked specs that are not part of this commit: `e2e/auth.spec.ts`, `e2e/cart.spec.ts`, and `e2e/checkout.spec.ts`. They import `../../src/domain/cart`, which points one directory above the repo, so a dirty tree fails typecheck. `npm run build:worker` passed in this session for these server modules (`nodejs_compat` is already set). `npm run lint` reported no errors in this code. Warnings were limited to an existing `.open-next` build artifact.

## Mock versus real

Local dev without Supabase env keeps the mock catalogue and the in-memory request store. The dev user `usr_e2e_customer` is not an Auth UUID, so a configured service role rejects that id instead of writing it. Production without the service role still fails the save closed.

## Integration

1. Apply `supabase/migrations/0001_marketplace.sql`, then `0002_checkout_security.sql`, on a disposable Supabase project.
2. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` on the Worker. Do not prefix the service role with `NEXT_PUBLIC_`.
3. Seed only a local database. Uncomment the `set_config` line in `supabase/seed.sql` there. Do not run the seed on shared production.
4. Operator edits and the Storage bucket `catalogue` are described in `supabase/OPERATIONS.md`.

A build with the public Supabase variables inlined will query Supabase during catalogue prerender. An empty public env keeps the mock catalogue.

## Contract gaps

The foundation schema has no kitchen name, fulfilment methods, minimum-order amount, dish category, dietary tags, display order, or separate hidden flag. Those were not added. `available = false` means visible and not orderable. An inactive cook hides that cook's dishes. Checkout copy already says no minimum is set.

There is no checkout error code for idempotency conflicts or the hourly cap, so both use `validation`. A retry after a real price change returns `price_changed` from the catalogue check before the RPC replays the old row.

## Blockers

- No isolated database was available, so RLS and the RPC were not executed.
- Direct PostgREST calls were not issued.
- The three untracked e2e specs above break `npm run typecheck` and `npm run build` until their imports are corrected or removed. They are outside this commit.
