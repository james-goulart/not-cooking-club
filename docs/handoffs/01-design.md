# 01 — Design system and shell

- Branch: `feature/design-system`
- Implementation commit: `8756696a70f1f10ca4c9e3492d42328f256a0454`
- Baseline: `6db1acbc09f5b3a844b0c6bd5f5305773f6a34a1` on `main`
- Not merged. Not deployed.

The implementation commit was first created while the checkout had moved to `feature/backend`. That branch was put back on `6db1acb`. This commit now sits only on `feature/design-system`.

## Files

- `src/app/globals.css`, `src/app/layout.tsx`, `src/app/dev/ui/page.tsx`
- `src/components/**` shared primitives and product components
- `src/features/shell/**`
- `docs/DESIGN_SYSTEM.md`

`src/app/dev/ui/page.tsx` is outside the ownership table. The showcase needs a route, and no other agent owns `/dev`. Provider composition in `AppProviders` is unchanged.

## Interfaces

Existing props for `Price`, `DishCard`, `CookCard`, and `ConfirmDialog` still work. Optional `imageFallbackLabel` was added to the cards. New exports from `@/components`: `ImageFrame`, `QuantitySelector`, `Field`, `fieldDescribedBy`, `Feedback`, `EmptyState`, `ErrorState`, `Skeleton`.

The header reads `useCart()`, `useAuth()`, and `useLocale()`. It does not own their state. Sign-in calls `signInWithGoogle("/")`. Cart count is the sum of line quantities. Copy stays in `src/features/shell/i18n.ts`, with a string index so `allMessages` can prefix it.

No brand assets were in the repo. Cream `#f6f1e8`, ink `#241c17`, and deep red `#7a1f1a` are provisional. Geist stays the provisional typeface. Radius is `0.25rem`. There is no theme toggle.

## Showcase

`/dev/ui` renders only when `NODE_ENV` and `APP_ENV` are not `production`. A production build returns 404. It is not linked from the public header.

## Verification

Shell-owned ESLint: pass.

`vitest` `src/components/quantity.test.ts` and `src/features/shell/showcase-access.test.ts`: 5 passed.

`tsc` reports no errors in shell-owned files. `ShellCopy` is accepted by `src/features/i18n/messages.ts`.

`npm run lint`, `npm run test`, `npm run typecheck`, and `npm run build` do not pass on this shared checkout. Failures are outside this workstream and were still changing during the run:

- `src/app/page.tsx`, `src/features/cart/cart-page.tsx`, and `src/features/checkout/checkout-form.tsx` fail `react-hooks` lint.
- `src/features/catalogue/catalogue-ui.test.ts` and `src/features/cooks/cook-profile.test.ts` are `.ts` files that contain JSX, so `tsc` cannot parse them.
- `src/features/catalogue/browse.test.ts` has an assertion failure.
- `src/features/cart/cart-page.tsx` and `src/features/checkout/checkout-form.tsx` reference missing names during `next build`.
- `e2e/*.spec.ts` imports fail typecheck.
- `src/features/analytics/runtime.test.ts` has a type error.

`npm run build:worker` was not run. Nothing was deployed.

Browser, `next dev` at `http://localhost:3000`, mocks, no Supabase credentials:

- 390px `/dev/ui`: no horizontal overflow. Header shows the wordmark, cart count, and a 44px menu. The menu exposes Food, Cart, language, and Sign in. Quantity moves from 1 to 2 and the decrease control enables. Escape closes the confirm dialog. Missing and empty photographs say "Photograph pending".
- 1280px `/`: no horizontal overflow. Header shows Food, Cart with count 0, EN, and Sign in. Sign in reports that Google is not configured. One `main`. The catalogue page adds its own inner header.
- Screenshots were taken in the browser session and were not committed.

## Integration

- Import new components from `@/components`. Pass translated strings, including `imageFallbackLabel` when the locale fallback is not enough.
- Default and large buttons, and icon buttons, are at least 44px. `xs` and `sm` are still compact.
- `ImageFrame` uses a plain `img` because storage hosts are not known and `next.config.ts` is outside this workstream.
- Replace the provisional tokens in `globals.css` when real brand assets arrive. Do not treat the fictional cooks as photographed people.

## Blockers

- Full-repo lint, typecheck, and build are blocked by other workstreams on this checkout.
- Dialog dismiss was confirmed with Escape. Pointer activation of Keep/Close was inconclusive in the emulated viewport.
- No logo or brand typeface was supplied.
