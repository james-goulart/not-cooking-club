import type { AnalyticsEvent } from "@/domain";
import { analytics } from "@/features/analytics";

export function captureCartEvent(event: AnalyticsEvent): void {
  try {
    analytics.capture(event);
  } catch {
    // Analytics must not block cart changes.
  }
}
