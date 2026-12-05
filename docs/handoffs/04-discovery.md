# 04 — Food discovery

## Branch

- Branch: `feature/discovery`
- Baseline: `6db1acbc09f5b3a844b0c6bd5f5305773f6a34a1` (`main`, "Establish the marketplace foundation for parallel feature work.")
- Parent at commit time: `412b558ee12a8afc87edccd7ecedbeea4328f485` ("Keep Google sign-in on a verified session and a same-site return path."). That auth commit landed on `feature/discovery` because the agents share one worktree. This delivery does not include those auth files.
- Delivery commit: this handoff is in the discovery commit. `git log -1 --oneline` on `feature/discovery` after that commit is the SHA.

## Files changed

Owned paths only:

- `src/app/page.tsx`
- `src/app/dishes/[dishId]/page.tsx`
- `src/app/dishes/[dishId]/error.tsx`
- `src/app/dishes/[dishId]/not-found.tsx`
- `src/app/cooks/[cookId]/page.tsx`
- `src/app/cooks/[cookId]/error.tsx`
- `src/app/cooks/[cookId]/not-found.tsx`
- `src/features/catalogue/**`
- `src/features/cooks/**`
- `docs/handoffs/04-discovery.md`

## Interfaces used

- `getCatalogueAdapter()`, `mockCatalogueAdapter`
- `CookPublic`, `Dish`, `Allergen`, `text`, `formatCents`
- `useCart().addDish` (cross-cook confirmation stays in `CartProvider`)
- `useLocale()`
- `analytics.capture` for `catalogue_viewed`, `dish_viewed`, `cook_profile_viewed`
- `dish_add_attempted` is emitted by the cart hook, not duplicated here
- `DishCard`, `CookCard`, `Price`, `Button`, `Input`
- `getSiteUrl()`

## What shipped

- Food-first homepage: intro, search, cook / availability / portion filters, dish grid, cook directory.
- Search matches dish names and descriptions in both locales, plus cook display names. Matching ignores accents. Filters combine with AND and reset together.
- Cook profile: name, bio, neighbourhood and city, development photo fixture, and that cook's menu only. No phone number.
- Dish page: price in EUR cents, portion, description, allergen names when supplied, and an explicit missing-list sentence when allergens or a separate ingredient list are absent.
- Unavailable dishes stay visible and cannot be added.
- Unknown dish and cook ids call `notFound()` and return HTTP 404.
- Canonical URLs and Portuguese titles. `robots` is `noindex, nofollow` while the adapter is the mock or `APP_ENV` is not `production`. Unavailable dishes stay `noindex` even after a real catalogue is indexed.

## Tests and results

`node node_modules/vitest/vitest.mjs run src/features/catalogue src/features/cooks`

- 5 files, 25 tests, all passed.

`npx eslint` on the owned paths: passed.

`npm run lint`, `npm run test`, `npm run typecheck`, `npm run build`, and `npm run build:worker` were run in the shared worktree. Next.js compiled. Typecheck and both builds then failed on other agents' untracked Playwright files (`e2e/auth.spec.ts`, `e2e/cart.spec.ts`, `e2e/checkout.spec.ts`) importing a missing `../../src/domain/cart` module. Those files are not part of this commit. Discovery files themselves produced no TypeScript errors.

Browser, `npm run dev` at `http://localhost:3000`, mock catalogue:

- Desktop 1280px and 375px: no horizontal overflow. Chips wrap. Cards stack on the phone width.
- Search `arroz` plus Kenji returned 5 dishes. Adding "Para partilhar" returned the empty state.
- Dish `dish_02` showed €14.50, shared portion, supplied allergens, and the missing ingredient sentence. Canonical `http://localhost:3000/dishes/dish_02`. Robots `noindex, nofollow`.
- Dish `dish_10` showed "Esgotado" and no add button.
- Cook `cook_rui` showed Alvalade, the meal-prep bio already in the fixture, ten dishes, and no `+351` or WhatsApp text.
- Adding a Rui dish while the cart held another cook opened the existing "Trocar de cozinheiro?" dialog.
- `/dishes/dish_missing` and `/cooks/cook_missing` rendered the not-found copy and returned HTTP 404 after route `loading.tsx` files were removed.

## Mock versus real

Verified against the in-memory mock only. No Supabase project, no production cook data, and no photographs are in the repo. Image slots use a visible "development fixture" label when `imagePath` is null or not a public URL.

## Integration steps

- When `getCatalogueAdapter()` no longer returns `mockCatalogueAdapter` and `APP_ENV` is `production`, catalogue pages become indexable. Unavailable dishes remain noindex.
- `DishCard` and `CookCard` still have no image slot on this branch. The feature draws its own fixture. If the shell agent adds a frame inside the card, remove the extra fixture so dishes are not pictured twice.
- Do not mount `src/app/dishes/[dishId]/loading.tsx` or the cook equivalent above `notFound()`. In this Next.js version that streams the fallback first and unknown ids come back as HTTP 200. `CatalogueLoading` and `CookLoading` remain available for a suspense boundary that starts after the existence check.
- There is no `/cooks` index. The route table only defines `/cooks/[cookId]`. The directory is the homepage section.

## Contract gaps

The domain has no category, dietary tag, ingredient list, fulfilment method, minimum order, or meal-prep flag. The UI does not invent them.

- Dietary filters are omitted. An empty `allergens` array is labelled as missing, not as allergen-free.
- Ingredients are "not supplied" unless a future field exists. The description is shown separately.
- Fulfilment and minimum order say "not listed".
- One portion is labelled an individual meal. More than one portion is labelled a dish to share. Meal-prep packs are not a dish type. Rui's bio already says weekday meal prep.
- Analytics has no search or filter event. Queries are not sent. `catalogue_viewed` still carries only `locale` and the unfiltered `dishCount`.

## Credentials

None. Public pages. Indexing later needs `APP_ENV=production`, `NEXT_PUBLIC_SITE_URL`, and a non-mock catalogue adapter. PostHog stays off without `NEXT_PUBLIC_POSTHOG_KEY`.

## Blockers

- Shared worktree: other agents moved `HEAD` during this session (`feature/backend`, `feature/cart-checkout`) and the auth commit `412b558` is the parent of this branch. Discovery files are the only ones in the discovery commit.
- Full lint, test, typecheck, and Worker build are not green in this worktree because of the other agents' untracked e2e specs.
- No real photography or logo was in `public/`.
