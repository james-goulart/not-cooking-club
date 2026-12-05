# Acceptance criteria

## Foundation (this baseline)

- `npm run lint`, `npm run typecheck`, `npm run build`, and `npm run build:worker` pass with no env vars set.
- `npm run preview` serves the app from the Workers runtime on one origin.
- `npm run test` covers cents formatting, the 5×10 mock catalogue, one-cook cart planning, checkout rejection cases, and the auth stub guard.
- Home, dish, cook, cart, and checkout routes render without a Supabase project.
- `POST /api/requests` follows the contract in `docs/CONTRACTS.md` against the mock catalogue.

## Catalogue

- Public visitors can browse cooks and dishes in Portuguese and English with no login.
- Dish and cook routes 404 for unknown ids.
- Unavailable dishes are visible and cannot be added.
- Adding a dish uses `useCart().addDish` and does not invent a second cart.

## Cooks

- A cook profile shows the public bio, neighborhood, and that cook's dishes.
- The phone number is not rendered.

## Cart

- The cart survives refresh.
- A second cook prompts `ConfirmDialog`. Confirm replaces the cart. Cancel keeps it.
- Quantities stay inside 1–20. The last line clears `cookId`.
- Totals are computed from integer cents.

## Auth

- Checkout shows Google sign-in while anonymous and the submit action while authenticated.
- The OAuth callback only redirects to a same-site path.
- With Supabase env present, the callback exchanges the code and the session endpoint returns the Google user.
- The dev header cannot authenticate when `NODE_ENV` is `production` or when `APP_ENV` is `staging` or `production`.

## Checkout

- Submit sends `expectedUnitPriceCents` from the cart.
- Price, availability, and mixed-cook failures are shown from the error code and do not open WhatsApp.
- Success stores the snapshot before showing the WhatsApp link, then clears the cart.
- The message says the request is not confirmed.
- With the service role set, the snapshot is inserted with the SQL column names. The customer id is the session user.

## Shell

- Tap targets stay at least 44px.
- Layout keeps one header and one constrained main column.
- Shared component props in `docs/DESIGN_SYSTEM.md` remain compatible.

## Platform

- Feature dictionaries stay in separate files.
- PostHog receives only the documented events, and only when the public key is set.
- Replacing the mock catalogue does not change `CatalogueAdapter`.
- The worktree setup installs dependencies with `npm ci` and copies `.env.local` or `.env` from the root checkout when present.
