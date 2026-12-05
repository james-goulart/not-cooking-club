# File ownership

Seven agents can work in parallel. Edit only your paths. `src/domain/**` and `docs/**` stay frozen unless the contract itself changes. Do not add a dependency unless the current stack cannot do the job. New dependencies use exact versions (`.npmrc` sets `save-exact`).

Dictionary files are owned by the feature that displays them: `src/features/<feature>/i18n.ts`. The platform agent owns the loader only.

| Agent | Owns |
| --- | --- |
| Catalogue | `src/features/catalogue/**` except keep `i18n.ts` in this feature, `src/app/page.tsx`, `src/app/dishes/**` |
| Cooks | `src/features/cooks/**`, `src/app/cooks/**` |
| Cart | `src/features/cart/**`, `src/app/cart/**` |
| Auth | `src/features/auth/**`, `src/services/auth/**`, `src/app/auth/**`, `src/app/api/auth/**` |
| Checkout | `src/features/checkout/**`, `src/services/checkout/**`, `src/app/checkout/**`, `src/app/api/requests/**` |
| Shell | `src/features/shell/**`, `src/components/**`, `src/app/layout.tsx`, `src/app/globals.css` |
| Platform | `src/features/i18n/**`, `src/features/analytics/**`, `src/services/analytics/**`, `src/services/catalogue/**`, `src/data/**`, `src/lib/**`, `supabase/**`, `e2e/smoke.spec.ts`, Vitest and Playwright config, `wrangler.jsonc`, `open-next.config.ts`, `public/_headers`, `.github/workflows/**` |

Allowed imports across agents:

- Anyone may import `@/domain`, `@/components`, `@/components/ui/*`, and `@/features/i18n`.
- Catalogue and cooks may call `useCart()`.
- Checkout may call `useCart()`, `useAuth()`, and `analytics`.
- Shell composes provider exports. Provider props stay `{ children }` only.
- Import another feature's dictionary only from its `i18n.ts` file, never from a deep UI file.
- Do not import `src/data/mock/cook-contacts.server.ts` from a client component.

`getCatalogueAdapter()` is the switch point for a Supabase catalogue. `supabase-food-request-store.ts` is the switch point for persistence. Both stay behind the existing interfaces.

## Commands

From the repo root, every agent runs:

```bash
npm ci
npm run lint
npm run typecheck
npm run test
npm run build
npm run build:worker
```

`npm run dev` stays on the Next.js dev server. `npm run preview` builds and serves the same app inside the Workers runtime. `npm run deploy:staging` and `npm run deploy:production` exist for a manual Wrangler deploy. Feature agents do not run them. Production deploys go through `.github/workflows/worker.yml` with the `production` GitHub environment.

UI agents also run `npm run dev` and, after `npx playwright install`, `npm run test:e2e`.

Focused tests already in the baseline:

- Catalogue and platform: `src/data/mock/catalogue.test.ts`
- Cart: `src/features/cart/plan.test.ts`
- Checkout: `src/services/checkout/create-food-request.test.ts`
- Auth: `src/services/auth/dev-session.test.ts`

Playwright auth flows must start `next dev` with `E2E_AUTH_STUB=1` and send `x-ntec-dev-user: e2e`. The stub does nothing in production.
