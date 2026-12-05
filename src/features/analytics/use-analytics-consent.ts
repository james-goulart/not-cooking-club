"use client";

import { useSyncExternalStore } from "react";
import { getAnalyticsConsent, subscribeAnalyticsConsent, type AnalyticsConsent } from "@/features/analytics/client";

export function useAnalyticsConsent(): AnalyticsConsent {
  return useSyncExternalStore(subscribeAnalyticsConsent, getAnalyticsConsent, () => "unknown");
}
