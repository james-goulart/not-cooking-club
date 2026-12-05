import { describe, expect, it } from "vitest";
import type { AnalyticsEvent } from "@/domain";
import {
  consentCookie,
  eventInsertId,
  isAllowedAnalyticsHost,
  isOpaqueUserId,
  opaqueUserIdFromSession,
  parseAnalyticsConsent,
  postHogPrivacyOptions,
  redactCapture,
  sanitizeEvent,
  sanitizeRedirectPath,
} from "@/features/analytics/policy";

const foodRequest: AnalyticsEvent = {
  name: "food_request_submitted",
  properties: {
    requestId: "req_123",
    cookId: "cook_marta",
    totalCents: 2500,
    lineCount: 2,
    locale: "pt",
  },
};

describe("analytics policy", () => {
  it("parses only granted and denied consent", () => {
    expect(parseAnalyticsConsent("granted")).toBe("granted");
    expect(parseAnalyticsConsent("denied")).toBe("denied");
    expect(parseAnalyticsConsent(null)).toBe("unknown");
    expect(parseAnalyticsConsent("yes")).toBe("unknown");
  });

  it("accepts opaque ids and rejects contact data", () => {
    expect(isOpaqueUserId("usr_e2e_customer")).toBe(true);
    expect(isOpaqueUserId("8c0b6a2e-1d4f-4a6b-9c3d-123456789abc")).toBe(true);
    expect(isOpaqueUserId("cook@example.com")).toBe(false);
    expect(isOpaqueUserId("+351910000001")).toBe(false);
    expect(isOpaqueUserId("351910000001")).toBe(false);
  });

  it("allows PostHog https hosts only", () => {
    expect(isAllowedAnalyticsHost("https://eu.i.posthog.com")).toBe(true);
    expect(isAllowedAnalyticsHost("https://eu.posthog.com")).toBe(true);
    expect(isAllowedAnalyticsHost("https://us.i.posthog.com")).toBe(true);
    expect(isAllowedAnalyticsHost("http://eu.i.posthog.com")).toBe(false);
    expect(isAllowedAnalyticsHost("https://eu.i.posthog.com.evil.test")).toBe(false);
    expect(isAllowedAnalyticsHost("https://example.com")).toBe(false);
    expect(isAllowedAnalyticsHost("https://eu.i.posthog.com/capture")).toBe(false);
    expect(isAllowedAnalyticsHost("not a url")).toBe(false);
  });

  it("strips query strings and unsafe redirect targets", () => {
    expect(sanitizeRedirectPath("/checkout?token=secret&phone=351")).toBe("/checkout");
    expect(sanitizeRedirectPath("/cooks/cook_marta#bio")).toBe("/cooks/cook_marta");
    expect(sanitizeRedirectPath("https://wa.me/351910000001?text=hello")).toBeNull();
    expect(sanitizeRedirectPath("//evil.example")).toBeNull();
  });

  it("rebuilds canonical events without personal fields", () => {
    const cleaned = sanitizeEvent({
      name: "whatsapp_handoff_opened",
      properties: {
        requestId: "req_123",
        cookId: "cook_marta",
        whatsappUrl: "https://wa.me/351910000001?text=hello",
      },
    } as AnalyticsEvent);
    expect(cleaned).toEqual({
      name: "whatsapp_handoff_opened",
      properties: { requestId: "req_123", cookId: "cook_marta" },
    });
  });

  it("drops unsafe ids, raw search-like paths, and non-integer money", () => {
    expect(
      sanitizeEvent({
        name: "auth_completed",
        properties: { userId: "person@example.com" },
      }),
    ).toBeNull();
    expect(
      sanitizeEvent({
        name: "auth_google_started",
        properties: { redirectPath: "/checkout?code=abc" },
      }),
    ).toEqual({
      name: "auth_google_started",
      properties: { redirectPath: "/checkout" },
    });
    expect(
      sanitizeEvent({
        ...foodRequest,
        properties: { ...foodRequest.properties, totalCents: 10.5 },
      }),
    ).toBeNull();
  });

  it("reads an opaque user id from a session payload and ignores contact fields", () => {
    expect(
      opaqueUserIdFromSession({
        status: "authenticated",
        user: { id: "usr_123", email: "a@b.c", displayName: "Ada" },
      }),
    ).toBe("usr_123");
    expect(opaqueUserIdFromSession({ status: "authenticated", user: { id: "a@b.c" } })).toBeNull();
    expect(opaqueUserIdFromSession({ status: "anonymous", user: null })).toBeNull();
  });

  it("stores consent without personal data", () => {
    const cookie = consentCookie("granted", true);
    expect(cookie).toContain("ntec.analytics.consent=granted");
    expect(cookie).toContain("Secure");
    expect(cookie).not.toContain("@");
    expect(consentCookie("unknown", false)).toContain("Max-Age=0");
  });

  it("drops autocapture and strips urls and contact properties", () => {
    expect(redactCapture({ event: "$autocapture", properties: { $current_url: "https://ntec.test/cart?token=1" }, uuid: "1" })).toBeNull();
    const identified = redactCapture({
      event: "$identify",
      uuid: "1",
      properties: { $current_url: "https://ntec.test/checkout?token=1", cookId: "cook_marta" },
      $set: { email: "a@b.c", plan: "pilot" },
    });
    expect(identified?.properties.$current_url).toBeUndefined();
    expect(identified?.properties.cookId).toBe("cook_marta");
    expect(identified?.$set?.email).toBeUndefined();
    expect(identified?.$set?.plan).toBe("pilot");
  });

  it("uses a stable insert id per event and request", async () => {
    const first = await eventInsertId("food_request_submitted", "req_123");
    const second = await eventInsertId("food_request_submitted", "req_123");
    const click = await eventInsertId("whatsapp_handoff_opened", "req_123");
    expect(first).toBe(second);
    expect(first).not.toBe(click);
    expect(first).toMatch(/^[0-9a-f-]{36}$/);
  });

  it("disables autocapture, replay, and url collection by default", () => {
    const options = postHogPrivacyOptions("https://eu.i.posthog.com");
    expect(options.api_host).toBe("https://eu.i.posthog.com");
    expect(options.autocapture).toBe(false);
    expect(options.capture_pageview).toBe(false);
    expect(options.disable_session_recording).toBe(true);
    expect(options.opt_out_capturing_by_default).toBe(true);
    expect(options.person_profiles).toBe("identified_only");
    expect(options.property_denylist).toContain("$current_url");
  });
});
