# Auth handoff (agent 03)

## Baseline and branch

- Baseline: `6db1acbc09f5b3a844b0c6bd5f5305773f6a34a1` (`Establish the marketplace foundation for parallel feature work.`)
- Branch: `feature/auth`
- Implementation commit: recorded in the follow-up commit that fills this line. Run `git log -1 --format=%H -- docs/handoffs/03-auth.md` after that commit.

## What shipped

Google sign-in uses the shared Supabase browser and server clients (`createSupabaseBrowserClient`, `createSupabaseServerClient`). Both already set `flowType: "pkce"`. This agent does not construct a second client.

- `signInWithGoogle` starts Google OAuth with `prompt=select_account` and `redirectTo` set to `{origin}/auth/callback?next={safe path}`.
- `GET /auth/callback` exchanges the code with `exchangeCodeForSession` and redirects with `303`. Missing code, `access_denied`, and exchange failure return to the safe path with `?auth=cancelled|failed|missing_code`. The code is not copied into the redirect or the response body.
- `GET /api/auth/session` is the session-refresh point assigned in the architecture. `getUser()` validates the user with Supabase Auth and the shared server client writes rotated cookies. `getSession()` is not used.
- `POST /api/auth/sign-out` revokes the Supabase session and clears its cookies. The browser cart (`ntec.cart.v1`) is not touched.
- UI state comes from that session endpoint. Display name and avatar are taken from the verified user. Avatars must be `https`. `AuthProvider` shows the cancellation or failure notice. `GoogleSignInButton` is exported for checkout or shell.
- `auth_completed` fires once per browser-tab session per user id. `auth_signed_out` stays empty of contact details.

## Return paths

`safeReturnPath` calls `safeInternalPath`, then rejects protocol-relative URLs, backslashes, control characters, Unicode slashes, and encodings that decode into those forms. The callback builds the `Location` with the request origin and drops the redirect if the result would leave that origin.

## Server identity and cache

`getRequestSession` authorizes only a `getUser()` result, or the dev stub when that stub is enabled. The stub never replaces a verified user. User-specific responses send `Cache-Control: private, no-store, max-age=0`, `CDN-Cache-Control: no-store`, `Vary: Cookie`, and `Referrer-Policy: no-referrer`.

The dev stub stays off unless `E2E_AUTH_STUB=1`, `NODE_ENV` is not `production`, and `APP_ENV` is neither `staging` nor `production`. A supplied `x-ntec-dev-user` header does nothing when the stub is off.

## Files

- `src/features/auth/**` (provider, Google button, notice, copy, panel test)
- `src/services/auth/**` (return path, callback plan, identity, cache headers, user mapping, session, dev stub)
- `src/app/auth/callback/route.ts`
- `src/app/api/auth/session/route.ts`
- `src/app/api/auth/sign-out/route.ts`

No domain types, cart storage, migrations, root config, or dependency files were changed.

## Tests and commands

- `npm run test`: 26 files, 113 tests, passed. Auth coverage is anonymous/authenticated markup, return-path bypasses, callback cancellation and failure, expired-token cookie clearing, account-switch analytics, and production/staging stub exclusion.
- `npx eslint src/features/auth src/services/auth src/app/auth src/app/api/auth`: passed.
- `npm run lint`: passed with warnings only in generated `.open-next/.build` files from the failed Worker build. No auth errors.
- `npm run typecheck`, `npm run build`, and `npm run build:worker`: Next.js compiled, then TypeScript failed outside this feature:

```text
e2e/auth.spec.ts: cannot find module '../../src/domain/cart'
e2e/cart.spec.ts: cannot find module '../../src/domain/cart'
e2e/checkout.spec.ts: cannot find module '../../src/domain/cart'
```

From `e2e/*.spec.ts` that relative path leaves the repository. Those specs are not in the auth file list. The Worker bundle was not produced. OpenNext also warned that its build is not fully compatible with Windows.

## Mock versus real

Real Google OAuth was not exercised. This checkout has no `.env.local`, so the dev server has no Supabase URL.

Checked on `next dev` (`http://localhost:3000`):

- Home is public. Adding Caldo verde worked while anonymous and the cart count became 1.
- Checkout then showed "Continuar com Google" and did not show the submit action.
- Clicking the button stayed on `/checkout`, kept the cart, and showed "O início de sessão Google ainda não está configurado neste ambiente."
- `/checkout?auth=cancelled` showed "O início de sessão foi cancelado. O carrinho mantém-se."
- `GET /api/auth/session` returned `{"status":"anonymous","user":null}` with the private no-store headers. The same result was returned with `x-ntec-dev-user: e2e` because the stub flag was unset.
- `POST /api/auth/sign-out` returned anonymous.
- `GET /auth/callback` with an external or encoded `next`, including a code query, returned `501` `auth_not_configured` and did not redirect. The body did not echo the code.

Code exchange against a live Supabase project remains unverified.

## Google and Supabase setup

Do not commit the Google client secret or any Supabase key.

1. Google Cloud, OAuth client, type Web application.
2. Authorized redirect URI: `https://<project-ref>.supabase.co/auth/v1/callback`. This is Supabase's callback, not the app's `/auth/callback`.
3. Do not add a wildcard redirect on the production client.
4. Supabase Auth, Google provider: paste the client id and secret in the dashboard.
5. Supabase redirect allow list, exact app origins only:
   - `http://localhost:3000/**` for `npm run dev`
   - the local Worker preview origin from `npm run preview` (Wrangler prints it; often `http://127.0.0.1:8787/**`)
   - the staging Worker origin, exact host (`not-cooking-club-staging`)
   - the production Worker origin, exact host (`not-cooking-club`)
6. Do not allow `https://*.workers.dev/**` for production.
7. Build each environment with its own public values. `NEXT_PUBLIC_*` is inlined at build time.
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_SITE_URL` set to that environment's origin
   - `APP_ENV` `development`, `staging`, or `production`
8. `E2E_AUTH_STUB=1` is only for local Playwright, with header `x-ntec-dev-user: e2e`. It does not authenticate staging or production.
9. `SUPABASE_SERVICE_ROLE_KEY` is not required for Google sign-in.

## Integration

- Checkout already calls `useAuth()`. Anonymous checkout shows Google sign-in; authenticated checkout shows submit. No cart edits were required.
- `GoogleSignInButton` and `AuthRedirectNotice` are exported from `@/features/auth`. The notice is already rendered by `AuthProvider`.
- Sign-out must keep using `useAuth().signOut()`. Do not clear `ntec.cart.v1` for an account switch. The cart is per browser.
- Platform: the shared Supabase cookie helper uses SameSite `Lax` and `httpOnly: false`, which the PKCE browser client needs. It does not set `Secure`. On HTTPS, `src/lib/supabase/server.ts` and `src/lib/supabase/browser.ts` should pass `cookieOptions.secure: true`. Those files are outside auth ownership.
- Platform: `src/lib/paths.ts` `safeInternalPath` still accepts some encoded and control-character values. Auth does not follow them. Tightening the shared helper would match the stricter `safeReturnPath`.
- Root `proxy.ts` was not added. Next.js 16 renamed middleware to proxy, and that file is shared wiring. Refresh runs when the app calls `GET /api/auth/session`.

## Blockers

- No Google or Supabase credentials in this environment, so the live code exchange is unverified.
- `typecheck`, `build`, and `build:worker` stop on the three e2e specs above. A Worker preview of this branch was not produced.
