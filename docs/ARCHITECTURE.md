# Architecture

One Next.js App Router application. Feature code lives under `src/features`. Stable contracts live under `src/domain`. Server adapters live under `src/services`. There is no separate backend service.

```text
Browser
  LocaleProvider -> AuthProvider -> AnalyticsProvider -> CartProvider
  pages call feature entry points
  cart is React context + localStorage key ntec.cart.v1

Next.js server
  catalogue adapter (mock today, Supabase later)
  POST /api/requests revalidates and stores a snapshot
  GET /api/auth/session and /auth/callback
  PostHog server capture after a successful save

Supabase
  Auth (Google), Postgres, Storage paths
  service role reads WhatsApp numbers and writes snapshots
```

## Routes

| Route | Owner | Behavior |
| --- | --- | --- |
| `/` | Catalogue | Public dish list |
| `/dishes/[dishId]` | Catalogue | Dish detail. Unknown ids 404 |
| `/cooks/[cookId]` | Cooks | Cook profile and dishes |
| `/cart` | Cart | Current request |
| `/checkout` | Checkout | Google gate, then handoff |
| `POST /api/requests` | Checkout | Create the snapshot |
| `GET /api/auth/session` | Auth | Current customer or anonymous |
| `GET /auth/callback` | Auth | Supabase OAuth code exchange |

Root layout composes `AppProviders` and `SiteHeader`. Feature providers take only `children`.

## Request flow

1. The client sends `CreateFoodRequestBody` with the locale, optional note, and lines. Each line includes `expectedUnitPriceCents` from the cart.
2. The server rejects the whole request when any check fails. There is no partial request.
3. Check order: body shape, duplicate dish ids, authentication, missing or unavailable dishes, inactive cook, mixed cooks, price mismatch, missing WhatsApp contact, then save.
4. The stored row uses the server price. The WhatsApp URL is returned only after the save.

## Development seams

- `getCatalogueAdapter()` returns the in-memory mock.
- `getFoodRequestStore()` uses memory outside production. With a service role configured it calls `supabaseFoodRequestStore`, which still throws until the checkout agent implements the insert. Production without a service role fails the save.
- `E2E_AUTH_STUB=1` plus header `x-ntec-dev-user: e2e` authenticates `DEV_AUTH_USER` only when `NODE_ENV` is not `production` and `VERCEL_ENV` is not `production`.

## Open decisions

- Default locale is `pt`. The root document starts in Portuguese. The client reads `ntec.locale` from localStorage after mount.
- No theme toggle. shadcn dark tokens exist, and the baseline stays on the light theme.
- `imagePath` is nullable. No image binaries are in the repo. Storage buckets are not created yet.
- Cook phone numbers stay out of the public catalogue. They appear only inside the `wa.me` URL returned after sign-in.
- The cart is per browser, not per account. It is not merged across devices.
- Public dish lists include unavailable dishes so the UI can mark them sold out. Checkout still rejects them.
- Cache Components rejects `dynamicParams`. Unknown dish and cook ids call `notFound()` when the page renders. `generateStaticParams` still prerenders the mock ids.
- Supabase CLI is not installed. Apply `supabase/migrations/0001_marketplace.sql` when a project exists.
- Dictionaries are per feature. `allMessages()` prefixes keys for the rare cross-feature lookup. Screens should import their own `i18n.ts`.
- `food_requests.status` stays `submitted` until a later product decision. Do not add order states in this baseline.
- Analytics must not include email, phone, note text, or display names. `auth_completed` carries only the user id and is left for the auth agent to fire once per new session.
