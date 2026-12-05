"use client";

import type { AnalyticsClient, AnalyticsEvent } from "@/domain";
import { getPostHogPublicConfig } from "@/lib/env.public";

let ready = false;

export async function initAnalytics(): Promise<void> {
  if (ready || typeof window === "undefined") return;
  const config = getPostHogPublicConfig();
  if (!config) return;
  const posthog = (await import("posthog-js")).default;
  posthog.init(config.key, {
    api_host: config.host,
    capture_pageview: false,
    persistence: "localStorage",
  });
  ready = true;
}

export const analytics: AnalyticsClient = {
  capture(event: AnalyticsEvent) {
    if (typeof window === "undefined") return;
    const config = getPostHogPublicConfig();
    if (!config) return;
    void initAnalytics().then(async () => {
      const posthog = (await import("posthog-js")).default;
      posthog.capture(event.name, event.properties);
    });
  },
};
