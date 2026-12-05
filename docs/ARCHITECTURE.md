# Architecture

One Next.js App Router application deployed as a single Cloudflare Worker. Feature code lives under `src/features`. Stable contracts live under `src/domain`. Server adapters live under `src/services`. There is no separate backend service and no Vercel or GitHub Pages hosting.

## Hosting

`@opennextjs/cloudflare@1.20.20` adapts `next build` for Workers. Wrangler `4.171.0` serves the Worker and the static assets in `.open-next/assets` through the `ASSETS` binding. Pages and route handlers share that origin.

vinext is Cloudflare's recommended path for new Next.js apps, and it is still in beta. This foundation uses OpenNext plus Wrangler because that pair is the stable Next.js 16 adapter and it matches the required Wrangler configuration. `cacheComponents` and `partialPrefetching` are off: OpenNext 1.20.20 warns that Cache Components are incomplete, and with them enabled the local Worker hung instead of returning a page.

The Worker runtime is not a long-lived Node process. Server code must use `fetch` and the Supabase HTTP client. Do not open a Postgres pool, write to the local disk, or call Vercel APIs. `posthog-node` is not installed; server analytics posts to the PostHog capture HTTP API.

`getFoodRequestStore()` keeps the in-memory adapter for `next dev` only. A Worker isolate does not share that memory, and production fails closed until the Supabase store is implemented. Database traffic stays on Supabase's HTTP API.

Wrangler environments:

| Environment | Worker name | `APP_ENV` | How it is deployed |
| --- | --- | --- | --- |
| local preview | `not-cooking-club` | `development` | `npm run preview` |
| staging | `not-cooking-club-staging` | `staging` | GitHub Actions dispatch, environment `staging` |
| production | `not-cooking-club` | `production` | GitHub Actions dispatch, environment `production` |

Production does not deploy on push. The `production` GitHub environment must require reviewers before the first production run. Public `NEXT_PUBLIC_*` values are inlined at build time, so each deploy builds with that environment's variables. `SUPABASE_SERVICE_ROLE_KEY` is a Worker secret, never a `NEXT_PUBLIC_` variable and never committed.

`.dev.vars` is local to Wrangler and gitignored. Copy `.dev.vars.example` for `npm run preview`. Copy `.env.example` to `.env.local` for `npm run dev`.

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
- `E2E_AUTH_STUB=1` plus header `x-ntec-dev-user: e2e` authenticates `DEV_AUTH_USER` only when `NODE_ENV` is not `production` and `APP_ENV` is neither `staging` nor `production`.

## Open decisions

- Default locale is `pt`. The root document starts in Portuguese. The client reads `ntec.locale` from localStorage after mount.
- No theme toggle. shadcn dark tokens exist, and the baseline stays on the light theme.
- `imagePath` is nullable. No image binaries are in the repo. Storage buckets are not created yet.
- Cook phone numbers stay out of the public catalogue. They appear only inside the `wa.me` URL returned after sign-in.
- The cart is per browser, not per account. It is not merged across devices.
- Public dish lists include unavailable dishes so the UI can mark them sold out. Checkout still rejects them.
- Cache Components stay off until the OpenNext adapter can serve them. Unknown dish and cook ids call `notFound()`. `generateStaticParams` still prerenders the mock ids.
- Supabase CLI is not installed. Apply `supabase/migrations/0001_marketplace.sql` when a project exists.
- Dictionaries are per feature. `allMessages()` prefixes keys for the rare cross-feature lookup. Screens should import their own `i18n.ts`.
- `food_requests.status` stays `submitted` until a later product decision. Do not add order states in this baseline.
- Analytics must not include email, phone, note text, or display names. `auth_completed` carries only the user id and is left for the auth agent to fire once per new session.
