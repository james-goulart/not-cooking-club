"use client";

import type { AnalyticsEvent } from "@/domain";
import type { AnalyticsConsent } from "@/features/analytics/policy";

// Public IDs, safe in client code. The container holds the GA4 tag G-P43J6X9Q9D.
export const GTM_CONTAINER_ID = "GTM-5Q6JSDZS";
const PRODUCTION_HOSTS = new Set(["notcookingclub.com", "www.notcookingclub.com"]);

type DataLayerWindow = Window & { dataLayer?: unknown[] };

let loaded = false;

function isProductionHost(): boolean {
  return typeof window !== "undefined" && PRODUCTION_HOSTS.has(window.location.hostname);
}

function dataLayer(): unknown[] {
  const w = window as DataLayerWindow;
  w.dataLayer = w.dataLayer || [];
  return w.dataLayer;
}

// gtag() must push the Arguments object, which is what Consent Mode expects.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function gtag(..._args: unknown[]): void {
  // eslint-disable-next-line prefer-rest-params
  dataLayer().push(arguments);
}

function loadContainer(): void {
  if (loaded) return;
  loaded = true;
  gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "granted",
  });
  dataLayer().push({ "gtm.start": Date.now(), event: "gtm.js" });
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_CONTAINER_ID}`;
  document.head.appendChild(script);
}

// Google Tag Manager loads only on the live domain and only after the visitor accepts measurement.
export function syncGtmConsent(consent: AnalyticsConsent): void {
  try {
    if (!isProductionHost()) return;
    if (consent === "granted") {
      if (loaded) gtag("consent", "update", { analytics_storage: "granted" });
      else loadContainer();
    } else if (loaded) {
      gtag("consent", "update", { analytics_storage: "denied" });
    }
  } catch {
    /* Analytics must not break the page. */
  }
}

// Mirrors a sent chef request to GA4 as a purchase: chef and amount only, never dishes or the message.
export function mirrorToGtm(event: AnalyticsEvent, consent: AnalyticsConsent): void {
  try {
    if (!loaded || consent !== "granted" || event.name !== "food_request_submitted") return;
    const { requestId, cookId, totalCents, lineCount } = event.properties;
    dataLayer().push({ ecommerce: null });
    dataLayer().push({
      event: "purchase",
      ecommerce: {
        transaction_id: requestId,
        value: totalCents / 100,
        currency: "EUR",
        items: [{ item_id: cookId, item_name: cookId, item_category: "chef_request", quantity: lineCount }],
      },
    });
  } catch {
    /* ignore */
  }
}
