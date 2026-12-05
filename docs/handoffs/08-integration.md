# 08 — Integration

- Branch: `integration/mvp`
- Baseline: `6db1acbc09f5b3a844b0c6bd5f5305773f6a34a1` (`Establish the marketplace foundation for parallel feature work.`)
- Integration tip before this handoff: `920855d82243ce1f879c2adb80c4baec6775ad79` (the seven merge commits). This file is committed after that, with the wiring that was not on any feature branch.
- Not pushed. Not merged to `main`. Not deployed.

## Merged branches

Every feature branch's merge-base with `main` is the baseline. Merges were `ort` with no conflicts, in this order:

| Order | Branch | Tip | Merge on `integration/mvp` |
| --- | --- | --- | --- |
| 1 | `feature/backend` | `27411366d64105bc862ffcfde8bc4e4b34fbe1c9` | `db9847b` |
| 2 | `feature/auth` | `5f88467341c914bafc3169dcc1031a2a03c67aa7` | `58b14e8` |
| 3 | `feature/analytics` | `375efa1696ca50e8eb66e43a3fbc6681fcb3c472` | `0d6094a` |
| 4 | `feature/design-system` | `fedff54e9b7fa104320fb4b0e81a3f9b3c6eae96` | `9c8a369` |
| 5 | `feature/cart-checkout` | `42f9db746620c126769a8fae32f85d8c0b2698cf` | `6a2c7e2` |
| 6 | `feature/discovery` | `6294a3b26d9a7171c348a1d6cf40c65a518cd65c` | `c9f15e9` |
| 7 | `feature/qa` | `847ca28d316760e3593492c478ca68e8b5fffc49` | `920855d` |

`feature/qa` already contained the backend commits, so that merge only added the Playwright suite and its handoff. No order change was required.

Cloudflare hosting was not on any of those branches. It was uncommitted on the dirty `feature/qa` worktree. Those files were copied aside, the dirty tree was stashed as `pre-integration dirty tree`, and the hosting files were restored onto `integration/mvp`. Do not pop that stash onto this branch: it repeats the analytics files already merged and the hosting copies already restored.

## Wiring decisions

- Catalogue source is one function. Public Supabase env selects the live adapter. `APP_ENV` `staging` or `production` without that env selects an empty catalogue. Any other env selects the fictional mock. Indexing treats mock and empty as non-live.
- Client pages call `getPublicCatalogueAdapter()` (anon key or mock, service role `null`). `getCatalogueAdapter()` stays server-only.
- Cart and checkout no longer import the server-only adapter. The cart checkout control is a link, not a button that renders a link.
- Footer accept/decline calls `setAnalyticsConsent`. Server capture still reads the consent cookie and does not fail checkout.
- Auth cookies are `SameSite=Lax` and `Secure` when the request is HTTPS. The PKCE client cookie stays readable by the browser library.
- Playwright starts Next with `APP_ENV=development`, `E2E_AUTH_STUB=1`, hostname `127.0.0.1`, and `allowedDevOrigins: ["127.0.0.1"]`. The dev auth header does nothing when `NODE_ENV` is `production` or `APP_ENV` is `staging` or `production`.
- A stored cart line with quantity outside 1–20 is discarded with the rest of that cart. It is not clamped to 20.
- ESLint ignores `.open-next/**` and `.wrangler/**`.

Acceptance specs were updated to the merged copy and roles: cart count label `Carrinho, {n}`, portion text `Porções: {n}`, cook menu heading `O que cozinha`, WhatsApp button `Preparar pedido para WhatsApp`, and prices that appear twice use the first match. The increase control is asserted disabled at 20. Assertions were not removed.

## Tests

| Check | Result |
| --- | --- |
| `npm run lint` | Passed, after the integration edits. |
| `npm run typecheck` | Passed, after the integration edits. |
| `npm run test` | 32 files, 136 tests, passed, after the integration edits. |
| `npm run build` | Passed earlier on this branch, before the last CSS class. |
| `npm run build:worker` | Passed earlier on this branch. OpenNext printed its expected Windows warning. |
| `npm run test:e2e` | 39 passed after the selector and tap-target fixes. The full run was 31 passed and 8 failed; the failures were strict price matches, copy drift, a 24px mobile cart link, and Next compile stalls. After the fixes, the previously failing files were 31 passed and 2 failed, and those two passed on the immediate retry (43.7s). Playwright was `--workers=1` against `next dev` on `127.0.0.1:3000` with the auth stub. |
| Worker preview | Passed once: `e2e/worker-preview.spec.ts` against `http://127.0.0.1:8787` during the full Playwright run. That build predates the mobile cart `min-w-tap` class. The spec checks catalogue HTML, static assets, and closed API errors, not tap size. `/dev/ui` was 404 on that Worker. |

`next dev` success and Worker success are different processes. The browser suite hit Next. The Worker spec hit Wrangler.

Not exercised, so not verified: Google's code exchange, Supabase RLS or `create_food_request` on a real database, PostHog ingestion, a public or staging Worker deploy, real cook photographs or menus, and any WhatsApp send. Playwright aborts `wa.me` and `whatsapp.com`.

## Security review

- The browser catalogue client never receives the service-role key. Checkout reads the customer from the session, not the body.
- `cooks_public` does not include `whatsapp_e164`. Playwright checks cook HTML for `wa.me` and `+351` and those tests passed.
- `Idempotency-Key` replay and a conflicting key are covered by the API spec. Price and availability changes do not open WhatsApp. The handoff copy says a prepared request is not confirmed, sent, or paid.
- The auth callback spec rejects external and `javascript:` return paths. Cookies are `Secure` on HTTPS and `SameSite=Lax`.
- The dev auth stub and the mock catalogue are off for `APP_ENV` `staging` and `production`. The in-memory request store throws in production without the service role.
- Analytics stays `unknown` until the footer choice. Checkout does not depend on the capture succeeding.
- No privileged key is committed. `.env.example` and `.dev.vars.example` document names only.

## Launch

Not ready. There is no production catalogue, no confirmed Google OAuth client, no applied migration on a project this session could reach, and no deployed Worker. Photographs in the local catalogue are development fixtures.

## Staging database

There is no down migration. Use a disposable Supabase project.

1. Take a backup before applying SQL if the project already has data.
2. Apply `supabase/migrations/0001_marketplace.sql`, then `0002_checkout_security.sql`.
3. Confirm `notify pgrst` at the end of `0002` has reloaded the API.
4. On that disposable project only, uncomment `select set_config('ntec.allow_fixture_seed', 'on', true);` in `supabase/seed.sql` and run it. Leave the line commented for any production paste.
5. Rollback of a bad staging schema is restore-from-backup or a new project. Do not point the Worker at the broken project. Do not run the seed on a shared production database.

## Cloudflare

Do not run `npm run deploy:production`. Do not dispatch the production environment without explicit approval.

Local Worker:

```powershell
npm run build:worker
npx wrangler dev --port 8787
$env:WORKER_BASE_URL = "http://127.0.0.1:8787"
npx playwright test e2e/worker-preview.spec.ts --workers=1
```

Staging, when credentials exist and deployment is approved:

1. GitHub environment `staging` variables, no secret values in the repo: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_POSTHOG_KEY`, `NEXT_PUBLIC_POSTHOG_HOST`, `NEXT_PUBLIC_SITE_URL`.
2. GitHub secrets: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `SUPABASE_SERVICE_ROLE_KEY`.
3. Dispatch `.github/workflows/worker.yml` with target `staging`. The workflow builds with `APP_ENV=staging` and runs `npx opennextjs-cloudflare deploy --env staging`. The Worker name is `not-cooking-club-staging`.
4. Google OAuth authorized origins and redirect URLs must include that Worker origin and `/auth/callback`. This session did not create those.
5. Rollback a bad Worker deploy with `npx wrangler rollback --env staging` against the previous version, or redeploy the last good commit. Schema rollback stays the Supabase backup above.

`compatibility_date` is `2026-12-05`, with `nodejs_compat`. Assets bind `.open-next/assets`. The app and `/api` are the same Worker. GitHub is the source repository, not the host.
