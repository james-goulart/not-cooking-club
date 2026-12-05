# Agent 06 — Product analytics

Branch: `feature/analytics`  
Baseline: `6db1acbc09f5b3a844b0c6bd5f5305773f6a34a1`  
Commit: recorded in the follow-up note at the bottom after the implementation commit.

The database is the ledger for prepared requests. PostHog is a lossy measurement channel. A `submitted` request is not a sent WhatsApp message, an accepted order, or a completed purchase.

## Files

- `src/features/analytics/policy.ts` — consent, sanitization, privacy defaults, insert ids
- `src/features/analytics/runtime.ts` — consent, identity, queue, dedupe
- `src/features/analytics/client.ts` — browser adapter, debug sink, session sync
- `src/features/analytics/analytics-provider.tsx` — `{ children }` only
- `src/features/analytics/use-analytics-consent.ts` — consent subscription for shell UI
- `src/features/analytics/index.ts` — public exports
- `src/services/analytics/deliver.ts` — non-blocking server delivery
- `src/services/analytics/server.ts` — `captureServerEvent`
- Tests beside those modules

`src/domain/analytics.ts` was not changed.

## Behaviour

- EU host default remains `https://eu.i.posthog.com` via `getPostHogPublicConfig()`.
- No project key, a blank key, the key `debug`, or a non-PostHog host: no network.
- Key `debug`: browser `console.debug` sink only, still consent-gated.
- Consent defaults to unknown. Events are dropped until `setAnalyticsConsent("granted")`.
- Denied or reset consent stops capture, opts out, and clears the PostHog identity.
- Granted consent sets `ntec.analytics.consent` (180 days, `SameSite=Lax`, `Secure` on https) and `localStorage` key `ntec.analytics.consent.v1`. That cookie is the consent record, not a tracking id.
- Server capture reads the cookie with `cookies()` unless the caller passes `{ consent }`. Missing or denied consent does not `fetch`.
- Delivery is scheduled with Next.js `after()` so a slow PostHog call does not hold the response. If `after()` is unavailable, delivery is awaited and aborted after 2 seconds. Failures are swallowed.
- `food_request_submitted` is deduped per `requestId` in memory and with a stable `uuid` / `$insert_id`, so a retry of the same persisted request is one event. `whatsapp_handoff_opened` uses a different id and is counted separately.
- Anonymous identity is created only after opt-in. `linkAnalyticsUser` / `auth_completed` identify an opaque id. Email, phone, and all-digit ids are refused. Logout (`auth_signed_out` or `linkAnalyticsUser(null)`) calls `reset(true)` and, when consent remains granted, opts in again so the next anonymous id is not the previous account. Account switch resets before the new identify.
- While consent is granted, the provider syncs `GET /api/auth/session` on load and when the tab becomes visible. Only `user.id` is read.
- PostHog init disables autocapture, pageviews, pageleave, session replay, surveys, heatmaps, exceptions, dead clicks, performance capture, scroll properties, referrer and campaign capture, and remote dependency loading. Flags are not fetched. Person profiles are `identified_only`. `before_send` drops `$…` events other than `$identify` and removes URL and contact properties. `identify` is called with no person properties.

## Canonical event map

Mission names that differ from `src/domain/analytics.ts` were not renamed.

| Mission name | Canonical event | Who emits it |
| --- | --- | --- |
| `catalogue_viewed` | `catalogue_viewed` | Catalogue, client |
| `search_performed` | not in the contract | Not emitted. Do not store raw search text. |
| `filter_applied` | not in the contract | Not emitted. |
| `cook_viewed` | `cook_profile_viewed` | Cooks, client |
| `dish_viewed` | `dish_viewed` | Catalogue, client |
| `item_added_to_cart` | `dish_add_attempted` with `result: "added"` | Cart, client. The same event also records `unavailable`, `cart_full`, and `confirmation_required`. |
| `item_removed_from_cart` | not in the contract | Not emitted. |
| `cart_viewed` | `cart_viewed` | Cart, client |
| `checkout_started` | `checkout_started` | Checkout, client |
| `login_started` | `auth_google_started` | Auth, client. `redirectPath` is reduced to a same-site path with query and hash removed. |
| `login_completed` | `auth_completed` | Auth, client, once per new session. Properties: opaque `userId` only. The current auth provider does not emit this yet. |
| `order_request_created` | `food_request_submitted` | Server, once, after the snapshot is saved. This is a prepared request, not an order. |
| `whatsapp_handoff_clicked` | `whatsapp_handoff_opened` | Checkout, client, when the link is clicked. Not proof the message was sent. |
| `checkout_failed` | not in the contract | Not emitted. API codes already exist: `validation`, `unauthenticated`, `unavailable`, `mixed_cooks`, `price_changed`, `cook_unreachable`, `persistence_unavailable`. |

Allowed properties are the fields on `AnalyticsEvent`. Money is integer cents. Currency is always EUR from `@/domain` and is not copied onto the event. Dish ids are not on `food_request_submitted`; per-dish request counts belong to the database.

## Measurement plan

Denominators are visitors with consent granted, so they are not the full audience. Compare PostHog to the `food_requests` table before treating a rate as product truth.

| Question | Definition |
| --- | --- |
| Discovery to prepared request | `food_request_submitted` unique `requestId` / `catalogue_viewed` visitors, same consent-granted cohort and period. |
| Cart to handoff | `whatsapp_handoff_opened` / `cart_viewed` visitors. Also report `whatsapp_handoff_opened` / `food_request_submitted` so a saved request that never opens WhatsApp is visible. |
| Unique requesters | Distinct opaque `distinct_id` on `food_request_submitted`. The server sends the session user id. |
| Requests per cook | Count of `food_request_submitted` by `cookId`. |
| Requests per dish | Not available on the analytics event. Use the request line snapshots in the database. `dish_viewed` and `dish_add_attempted` measure attention and add attempts only. |
| Requested GMV | Sum of `totalCents` on deduped `food_request_submitted` / 100, currency EUR. This is the value of prepared requests, not collected revenue. |
| Repeat request rate | Requesters with two or more `food_request_submitted` events / unique requesters. Anonymous browsers cannot submit. |
| Zero-result search | Not measurable until catalogue emits a count-only event (`resultCount`, optional category, locale, no query string). |

What this app can observe:

1. Prepared request: row stored, `food_request_submitted`.
2. WhatsApp link opened: `whatsapp_handoff_opened`.

What it cannot observe: message sent, cook reply, accepted order, payment, fulfilled purchase, or collected GMV. Cook feedback is required for those. For the pilot, reconcile by `requestId`: export PostHog `food_request_submitted` (`requestId`, `cookId`, `totalCents`, timestamp) and match `food_requests.id`. Ask each cook, against that reference, whether the request was accepted and paid. Do not put the WhatsApp body, phone number, note, or customer email in the sheet.

Data-quality checks:

- No capture when the key is missing or consent is not `granted`.
- No email, phone, note, display name, raw search, or URL with a query or `wa.me` host in properties.
- `totalCents` is an integer. One `food_request_submitted` per `requestId`.
- PostHog prepared-request count and summed cents match the database for the same ids.
- `whatsapp_handoff_opened` can be lower than prepared requests. It must not be reported as orders.
- Project setting: discard IP data. Do not enable session replay in the PostHog project. The client also turns it off.

## Interfaces other agents should call

```ts
import {
  analytics,
  setAnalyticsConsent,
  resetAnalyticsConsent,
  getAnalyticsConsent,
  subscribeAnalyticsConsent,
  useAnalyticsConsent,
  linkAnalyticsUser,
  resetAnalyticsIdentity,
} from "@/features/analytics";
```

Shell owns the consent control. Suggested calls:

- Accept: `setAnalyticsConsent("granted")`
- Reject: `setAnalyticsConsent("denied")`
- Reset: `resetAnalyticsConsent()`
- Read: `useAnalyticsConsent()`

Provider props stay `{ children }`. There is no consent banner in this branch.

Auth already emits `auth_google_started` and `auth_signed_out`. Still needed from auth: `auth_completed` once per new session with the internal user id only. The adapter also links the session id while consent is granted, and resets identity when `auth_signed_out` is captured.

Checkout's `POST /api/requests` already calls `captureServerEvent`. No route edit was required. The event is delivered only when the consent cookie is `granted` or the caller passes `{ consent: "granted" }`.

## Config

- `NEXT_PUBLIC_POSTHOG_KEY` — empty disables network delivery. `debug` is the local console sink.
- `NEXT_PUBLIC_POSTHOG_HOST` — `https://eu.i.posthog.com` for this market.
- Do not commit either value. Real delivery was not verified. Do not point the key at a production project for local tests.

## Verification

Clean worktree of `feature/analytics` at baseline `6db1acb`, dependencies from that commit's lockfile (`npm ci`), plus the files in this handoff. No PostHog key was set. No personal data was sent.

| Command | Result |
| --- | --- |
| `npm run lint` | Pass |
| `npm run typecheck` | Pass |
| `npm run test` | Pass. 9 files, 40 tests. 25 of those are the new analytics tests (missing config, debug key, denied/unknown/granted/revoked/reset consent, opaque vs email/phone identity, login/logout/account switch, sanitization, request dedupe vs WhatsApp click, transport throw and HTTP 429 retry). |
| `npm run build` | Pass |
| `npm run build:worker` | Not on this baseline commit. The script is uncommitted foundation tooling and was not changed or run. |

The shared checkout's typecheck also fails on other agents' untracked Playwright specs (`e2e/*.spec.ts` import `../../src/domain/cart`). Those files are not on this branch.

Browser pass: no page markup changed. The consent control is a shell integration, so there is no new screen to click through.

Real PostHog delivery: unverified.

## Contract notes

- Adding `search_performed`, `filter_applied`, `item_removed_from_cart`, or `checkout_failed` would change `src/domain/analytics.ts`. That file is frozen for this agent.
- `food_request_submitted` has no dish ids and no currency field. Per-dish demand and EUR labeling for requested GMV come from the database and the product rule that money is EUR cents.
- Consent gating is stricter than the previous "send whenever the public key is set" note in `docs/CONTRACTS.md`. The call sites are unchanged. Delivery no-ops without consent so browsing and checkout still succeed.

## Blockers

- Shell has not rendered a consent control, so production traffic will not be collected until it calls `setAnalyticsConsent`.
- Auth does not yet emit `auth_completed`. Returning sessions are linked from `GET /api/auth/session` after consent.
- No PostHog project credentials were available. Real ingestion is unverified.
- Search and checkout-failure events are unspecified in the domain contract.
- Server dedupe memory is per Worker isolate. Cross-isolate duplicates rely on PostHog's `uuid` dedupe, which is best-effort.
- PostHog's `ip: false` client flag does not discard IP. That has to be a project setting.
