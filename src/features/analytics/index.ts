export { AnalyticsProvider } from "@/features/analytics/analytics-provider";
export {
  analytics,
  getAnalyticsConsent,
  initAnalytics,
  linkAnalyticsUser,
  resetAnalyticsConsent,
  resetAnalyticsIdentity,
  setAnalyticsConsent,
  subscribeAnalyticsConsent,
  syncAnalyticsIdentityFromSession,
} from "@/features/analytics/client";
export type { AnalyticsConsent } from "@/features/analytics/policy";
export { useAnalyticsConsent } from "@/features/analytics/use-analytics-consent";
