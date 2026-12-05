<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Nothing to Eat Club

You are one of seven feature agents on a single Next.js app. The foundation is already compiling. Extend your feature. Do not rebuild the stack, and do not implement another agent's screen.

## Before editing

1. Read `docs/FILE_OWNERSHIP.md` and stay inside your paths.
2. Read `docs/CONTRACTS.md` before changing a call into the cart, auth, checkout, catalogue, or analytics.
3. Read the Next.js guide for any API you use. Cache Components are off so the Worker runtime can serve the app.
4. Keep the Next.js blocks above intact.

## Product rules

- The catalogue is public. Google is required only to send a request.
- One cook per cart. Call `confirmReplaceCook` only after an explicit confirmation.
- Store and send money as integer EUR cents.
- Portuguese (`pt`) is the default. English (`en`) is the other locale. Put strings in your feature's `i18n.ts` only.
- Revalidate availability, ownership, and `expectedUnitPriceCents` on the server.
- Save the snapshot before returning the WhatsApp URL.
- A request status of `submitted` is not a confirmed order.
- Do not add payments, delivery, cook accounts, ratings, reviews, or messaging.

## Hosting

The app is one Cloudflare Worker. OpenNext builds it and Wrangler serves the HTML and `/api` routes on the same origin. Static files are Workers static assets.

Do not add Vercel, a Node server, filesystem storage, or a Postgres connection pool. Use the Supabase HTTP clients already in the repo. Do not run `npm run deploy:production`. Production deploys are a manual GitHub Actions dispatch and require the `production` environment.

## Commands

```bash
npm run lint
npm run typecheck
npm run test
npm run build
npm run build:worker
```

`npm run dev` is the Next.js dev server. `npm run preview` runs the Workers runtime locally.

UI changes also need `npm run dev` and a pass through the flow you touched. `npm run test:e2e` needs Playwright browsers.

## Shared entry points

- Domain types: `@/domain`
- Catalogue: `getCatalogueAdapter()`
- Cart: `useCart()`
- Auth: `useAuth()`
- Checkout body and errors: `createFoodRequestBodySchema`, `CreateFoodRequestResult`
- Analytics: `analytics.capture` and `captureServerEvent`
- UI: `@/components` and `@/components/ui/*`

Open decisions are listed in `docs/ARCHITECTURE.md`. Acceptance for each agent is in `docs/ACCEPTANCE_CRITERIA.md`.
