"use client";

import type { AnalyticsClient, AnalyticsEvent } from "@/domain";
import {
  ANALYTICS_DEBUG_KEY,
  type AnalyticsConsent,
  consentCookie,
  opaqueUserIdFromSession,
  postHogPrivacyOptions,
} from "@/features/analytics/policy";
import { mirrorToGtm, syncGtmConsent } from "@/features/analytics/gtm";
import { AnalyticsRuntime, type AnalyticsStorage, type AnalyticsTransport } from "@/features/analytics/runtime";
import { getPostHogPublicConfig } from "@/lib/env.public";

export type { AnalyticsConsent };

let runtime: AnalyticsRuntime | null = null;

function browserStorage(): AnalyticsStorage {
  return {
    get(key) {
      try {
        return window.localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    set(key, value) {
      try {
        window.localStorage.setItem(key, value);
      } catch {
        /* Private mode and full storage must not break the page. */
      }
    },
    remove(key) {
      try {
        window.localStorage.removeItem(key);
      } catch {
        /* ignore */
      }
    },
  };
}

function writeBrowserConsentCookie(value: AnalyticsConsent): void {
  if (typeof document === "undefined") return;
  const secure = window.location.protocol === "https:";
  document.cookie = consentCookie(value, secure);
}

function createBrowserTransport(): AnalyticsTransport {
  let posthog: typeof import("posthog-js").default | null = null;
  let debug = false;

  return {
    async init(config) {
      if (typeof window === "undefined") return;
      if (posthog || debug) return;
      if (config.key === ANALYTICS_DEBUG_KEY) {
        debug = true;
        return;
      }
      try {
        const loaded = (await import("posthog-js")).default;
        loaded.init(config.key, postHogPrivacyOptions(config.host));
        posthog = loaded;
      } catch {
        posthog = null;
      }
    },
    capture(name, properties, insertId) {
      try {
        if (debug || !posthog) {
          if (debug) console.debug("[analytics]", name, properties);
          return;
        }
        posthog.capture(name, properties, insertId ? { uuid: insertId } : undefined);
      } catch {
        /* ignore */
      }
    },
    async identify(userId) {
      try {
        posthog?.identify(userId);
      } catch {
        /* ignore */
      }
    },
    async reset() {
      try {
        posthog?.reset(true);
      } catch {
        /* ignore */
      }
    },
    async optIn() {
      try {
        posthog?.opt_in_capturing();
      } catch {
        /* ignore */
      }
    },
    async optOut() {
      try {
        posthog?.opt_out_capturing();
      } catch {
        /* ignore */
      }
    },
  };
}

function getRuntime(): AnalyticsRuntime {
  if (!runtime) {
    runtime = new AnalyticsRuntime({
      storage: browserStorage(),
      transport: createBrowserTransport(),
      readConfig: getPostHogPublicConfig,
      writeConsentCookie: writeBrowserConsentCookie,
    });
    runtime.subscribe(syncGtmConsent);
  }
  return runtime;
}

export const analytics: AnalyticsClient = {
  capture(event: AnalyticsEvent) {
    try {
      getRuntime().capture(event);
      mirrorToGtm(event, getRuntime().getConsent());
    } catch {
      /* ignore */
    }
  },
};

export async function initAnalytics(): Promise<void> {
  try {
    syncGtmConsent(getRuntime().getConsent());
    await getRuntime().start();
  } catch {
    /* ignore */
  }
}

export function getAnalyticsConsent(): AnalyticsConsent {
  return getRuntime().getConsent();
}

export function subscribeAnalyticsConsent(listener: (consent: AnalyticsConsent) => void): () => void {
  return getRuntime().subscribe(listener);
}

export function setAnalyticsConsent(consent: "granted" | "denied"): void {
  try {
    getRuntime().setConsent(consent);
    if (consent === "granted") void syncAnalyticsIdentityFromSession();
  } catch {
    /* ignore */
  }
}

export function resetAnalyticsConsent(): void {
  try {
    getRuntime().resetConsent();
  } catch {
    /* ignore */
  }
}

export function linkAnalyticsUser(userId: string | null): void {
  try {
    if (userId) getRuntime().linkUser(userId);
    else getRuntime().resetIdentity();
  } catch {
    /* ignore */
  }
}

export function resetAnalyticsIdentity(): void {
  try {
    getRuntime().resetIdentity();
  } catch {
    /* ignore */
  }
}

export async function syncAnalyticsIdentityFromSession(): Promise<void> {
  try {
    if (getRuntime().getConsent() !== "granted") return;
    const response = await fetch("/api/auth/session", { headers: { accept: "application/json" } });
    if (!response.ok) return;
    getRuntime().syncIdentity(opaqueUserIdFromSession(await response.json()));
  } catch {
    /* Session lookup must not break browsing. */
  }
}
