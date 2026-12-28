# Contracts

Source of truth: `src/domain`. Import from `@/domain`. These signatures are the baseline the feature agents build against.

## Runtime

Server handlers run on Cloudflare Workers through `@opennextjs/cloudflare`. The browser and `/api/*` share the Worker origin.

- Call Supabase with `@supabase/supabase-js` and `@supabase/ssr`. Do not add a Postgres driver or a connection pool.
- Do not read or write the local filesystem, and do not depend on a process staying alive between requests.
- Do not use Vercel environment variables or Vercel functions.
- `APP_ENV` is `development`, `staging`, or `production`. The auth stub stays off for `staging` and `production`.
- Server analytics uses `captureServerEvent`, which `fetch`es the PostHog `/capture/` endpoint. It no-ops without `NEXT_PUBLIC_POSTHOG_KEY`.
- Mock catalogue and in-memory request storage remain the local seams. The in-memory store is not durable on Workers.

## Catalogue

```ts
interface CatalogueQuery {
  cookId?: string;
  availableOnly?: boolean;
}

interface CatalogueAdapter {
  listCooks(): Promise<CookPublic[]>;
  getCook(cookId: string): Promise<CookPublic | null>;
  listDishes(query?: CatalogueQuery): Promise<Dish[]>;
  getDish(dishId: string): Promise<Dish | null>;
}
```

`getCatalogueAdapter()` in `src/services/catalogue`. `listCooks` returns active cooks. `getCook` also returns an inactive cook. `availableOnly` hides unavailable dishes and dishes whose cook is inactive.

`CookPublic` has no phone number. `CookContactLookup.getContact(cookId)` is server-only.

## Cart

`useCart(): CartContextValue` from `@/features/cart`.

```ts
interface CartContextValue {
  cart: Cart;
  ready: boolean;
  totalCents: number;
  pendingReplacement: PendingCookReplacement | null;
  addDish: (dish: Dish, quantity?: number) => AddDishResult;
  confirmReplaceCook: () => void;
  cancelReplaceCook: () => void;
  updateQuantity: (dishId: string, quantity: number) => void;
  removeDish: (dishId: string) => void;
  clear: () => void;
}
```

`AddDishResult.status` is `added`, `unavailable`, `cart_full`, or `confirmation_required`.

Limits: quantity 1–20, 30 lines, storage key `ntec.cart.v1`. Quantity `0` removes the line. The hook hydrates after mount; `ready` is false until then. Pending replacement is not persisted.

## Auth

```ts
interface AuthApi {
  state: AuthState; // loading | anonymous | authenticated
  signInWithGoogle(redirectPath: string): Promise<void>;
  signInWithEmail(email: string, redirectPath: string, cartToken: string | null): Promise<void>;
  signOut(): Promise<void>;
}
```

`useAuth()` from `@/features/auth`. `signInWithGoogle` throws `AuthNotConfiguredError` when the public Supabase env is missing. Redirects are passed through `safeInternalPath`, which allows only same-site paths.

Dev header: `x-ntec-dev-user: e2e`. Fixture user: `DEV_AUTH_USER` (`usr_e2e_customer`).

`GET /api/auth/session` returns `AuthSessionResponse`.

## Checkout

`createFoodRequestBodySchema` is the JSON body for `POST /api/requests`.

```ts
{
  locale: "pt" | "en";
  note?: string; // trimmed, max 500
  lines: Array<{
    dishId: string;
    quantity: number; // 1–20
    expectedUnitPriceCents: number;
  }>; // 1–30, unique dish ids
}
```

Success is HTTP 201:

```ts
{
  requestId: string;
  status: "submitted";
  cookId: string;
  locale: "pt" | "en";
  currency: "EUR";
  totalCents: number;
  lines: FoodRequestLineSnapshot[];
  whatsappUrl: string;
}
```

Errors are `{ error: CheckoutErrorBody }`:

| Code | HTTP | When |
| --- | --- | --- |
| `validation` | 400 | Bad JSON or schema, including duplicate dish ids |
| `unauthenticated` | 401 | No customer |
| `unavailable` | 409 | Missing dish, `available: false`, or inactive cook. `dishIds` is set |
| `mixed_cooks` | 409 | Lines resolve to more than one cook |
| `price_changed` | 409 | `priceChanges` lists expected and current cents |
| `cook_unreachable` | 409 | Cook has no WhatsApp contact |
| `orders_closed` | 409 | Holiday pause through 5 January 2027. Carts stay; WhatsApp is not sent |
| `persistence_unavailable` | 503 | Store save failed |

The pure function is `createFoodRequest(input, deps)` in `src/services/checkout/create-food-request.ts`. Dependencies are the catalogue, contact lookup, store, clock, and id factory.

The browser wrapper is the checkout form, which posts the cart and clears it only after HTTP 201.

## Analytics

`AnalyticsClient.capture(event: AnalyticsEvent)`.

Client: `analytics` from `@/features/analytics`. No-ops without `NEXT_PUBLIC_POSTHOG_KEY`.

Server: `captureServerEvent(distinctId, event)` from `src/services/analytics/server.ts`. The request route emits `food_request_submitted` after a successful save. The checkout link emits `whatsapp_handoff_opened`.

Event names: `catalogue_viewed`, `dish_viewed`, `cook_profile_viewed`, `dish_add_attempted`, `cart_cook_replace_confirmed`, `cart_cook_replace_cancelled`, `cart_viewed`, `checkout_started`, `auth_google_started`, `auth_completed`, `auth_signed_out`, `food_request_submitted`, `whatsapp_handoff_opened`.

Properties are the fields on `AnalyticsEvent` in `src/domain/analytics.ts`. Do not add person properties that contain contact details.
