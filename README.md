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
```

Copy `.env.example` to `.env.local` when connecting Supabase or PostHog. The mock catalogue runs with neither.
