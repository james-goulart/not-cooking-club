# 05 — Cart and WhatsApp checkout

- Baseline: `6db1acbc09f5b3a844b0c6bd5f5305773f6a34a1` on `main`
- Branch: `feature/cart-checkout`
- Implementation commit: `65eef318b68c1c732417692cfff56096d1b38d5a`
- This handoff is the child of that commit.

## Files

Owned and changed:

- `src/features/cart/capture.ts`
- `src/features/cart/cart-context.tsx`
- `src/features/cart/cart-context.test.ts`
- `src/features/cart/cart-page.tsx`
- `src/features/cart/i18n.ts`
- `src/features/cart/plan.ts`
- `src/features/cart/plan.test.ts`
- `src/features/cart/storage.ts`
- `src/features/cart/storage.test.ts`
- `src/features/cart/store.ts`
- `src/features/checkout/capture.ts`
- `src/features/checkout/checkout-flow.test.ts`
- `src/features/checkout/checkout-form.tsx`
- `src/features/checkout/customer-draft.ts`
- `src/features/checkout/handoff-panel.tsx`
- `src/features/checkout/handoff-storage.ts`
- `src/features/checkout/i18n.ts`
- `src/features/checkout/idempotency.ts`
- `src/features/checkout/idempotency.test.ts`
- `src/features/checkout/request.ts`
- `src/features/checkout/whatsapp-link.ts`
- `src/features/checkout/whatsapp-link.test.ts`

Not changed: `src/app/cart/page.tsx`, `src/app/checkout/page.tsx`, `src/services/checkout/**`, `src/app/api/requests/**`, auth internals, provider wiring.

## Interfaces used

- `useCart()` keeps the documented `CartContextValue`. Pending cook replacement stays in memory.
- Cart storage key `ntec.cart.v1`. Quantities 1–20, at most 30 lines, totals via integer cents.
- `useAuth().signInWithGoogle("/checkout")`. The cart is not cleared for that redirect.
- `POST /api/requests` body is `createFoodRequestBodySchema` (`locale`, optional trimmed note, line `dishId`, `quantity`, `expectedUnitPriceCents`). Client totals are not sent as the authority.
- Same-request retries send a stable `Idempotency-Key` header. A note, quantity, or accepted price change mints a new key. A successful valid handoff consumes the key.
- Success UI opens only `https://wa.me/<8-15 digits>` after the user clicks a real link. The copy-message text is the server `text` query, not a message rebuilt from the cart.
- Analytics: `dish_add_attempted`, `cart_cook_replace_confirmed`, `cart_cook_replace_cancelled`, `cart_viewed`, `checkout_started`, `whatsapp_handoff_opened`. Failures are swallowed. Notes, email, message text, and phone numbers are not event properties. `auth_google_started` is emitted by the auth client. `food_request_submitted` stays on the server route.
- Cook name, neighborhood, and city come from `getCatalogueAdapter().getCook`. No phone number is read in the client.

## Behaviour notes

- A second cook opens `ConfirmDialog`. Cancel keeps the cart. Confirm replaces it.
- Malformed storage, mixed cooks, duplicate dish ids, quantity outside 1–20, and storage write failures fall back to an empty or in-memory cart.
- The cart stays in this browser across refresh and Google sign-in. It is not cleared on sign-out, matching the per-browser cart decision. The optional note and the stored WhatsApp handoff are dropped when the signed-in user id changes, including sign-out.
- The cart is cleared only after HTTP 201 and a validated `wa.me` link. Clicking WhatsApp does not clear it again. A 201 with any other URL keeps the cart. The cart page can clear explicitly. After a handoff, "Start a new request" clears the handoff.
- Price and unavailable errors do not open WhatsApp. A price change needs an explicit accept, then a separate prepare click. Unavailable dishes stay blocked until they leave the cart.
- There is no minimum-order field on `CookPublic`. The UI says the app does not set one.

## Tests and commands

- `npx vitest run src/features/cart src/features/checkout`: 6 files, 30 tests passed. Auth, `fetch`, and `window.open` are mocked. No WhatsApp message is sent.
- `npm run test` at that moment: 28 files, 118 tests passed. The shared working tree also contained other agents' uncommitted files.
- `npx eslint src/features/cart src/features/checkout src/app/cart src/app/checkout`: passed.
- `npm run lint`: failed in `src/features/analytics/use-analytics-consent.ts` (`react-hooks/set-state-in-effect`). That file is not owned here.
- `npm run typecheck` and `npm run build`: failed while these unowned files were in the tree: `e2e/auth.spec.ts`, `e2e/cart.spec.ts`, `e2e/checkout.spec.ts` import `../../src/domain/cart`. No error was reported in `src/features/cart` or `src/features/checkout`.
- `npm run build:worker`: not run, because `next build` stopped on those e2e files.

## Browser

On the already running `next dev` at `http://localhost:3000`, before the shared checkout moved off this branch:

- `/cart` hydrated a stored Marta Alves cart, showed Campo de Ourique, portions, unit prices, line totals, and subtotal `22,00 €`.
- Increasing Caldo verde from 1 to 2 updated the line to `15,00 €`, the portion count to 3, and the subtotal to `29,50 €`.
- `/checkout` kept that cart, showed Google sign-in, and stated the request is not confirmed, sent, or paid.

The dev server then hot-reloaded the foundation checkout copy after the shared directory switched to `feature/discovery`. That later screen is not this commit. A second `next dev` could not stay up because PID 11988 already owned port 3000 for this directory.

## Integration

- `CartProvider` is already mounted by shell `AppProviders`. No provider edit was required.
- The request route does not read `Idempotency-Key`. Retries can still create a second snapshot until checkout stores that header.
- Google sign-in still needs the auth agent's public Supabase env. This client does not add credentials.
- No production deploy was run.
