"use client";

import posthog from "posthog-js";
import type { AnalyticsClient, AnalyticsEvent } from "@/domain";
import { getPostHogPublicConfig } from "@/lib/env.public";

// PostHog is initialized once by Next.js in instrumentation-client.ts.
export async function initAnalytics(): Promise<void> {}

export const analytics: AnalyticsClient = {
  capture(event: AnalyticsEvent) {
    if (typeof window === "undefined" || !getPostHogPublicConfig()) return;
    posthog.capture(event.name, event.properties);
  },
};
