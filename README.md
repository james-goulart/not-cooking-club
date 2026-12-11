# Nothing to Eat Club

Mobile-first marketplace for homemade food from independent local cooks. Customers browse a public catalogue, sign in with Google, and send a pre-filled WhatsApp request. Payment and delivery happen outside the app.

Read `AGENTS.md` and `docs/FILE_OWNERSHIP.md` before changing code.

```bash
npm ci
npm run dev
npm run lint
npm run typecheck
npm run test
npm run build
npm run build:worker
npm run preview
```

`npm run dev` uses the Next.js dev server. `npm run preview` serves the production build with Wrangler. Copy `.env.example` to `.env.local` for Next, and `.dev.vars.example` to `.dev.vars` for the Worker preview. The mock catalogue runs with neither.

A push to `main` deploys Cloud Run via `.github/workflows/cloud-run.yml`. Cloudflare Worker staging and production stay on `workflow_dispatch` in `.github/workflows/worker.yml`. The Worker dispatch needs `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, and the Supabase and PostHog values for that GitHub environment.

Google's sign-in page shows the OAuth consent-screen **App name** from Google Cloud, not the in-app product name. Set that name to `Not Cooking Club` (see `supabase/OPERATIONS.md`). The hostname on that page is still `<project-ref>.supabase.co` until Auth has a custom domain.
