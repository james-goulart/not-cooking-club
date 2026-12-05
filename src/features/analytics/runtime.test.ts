import { describe, expect, it } from "vitest";
import type { AnalyticsEvent } from "@/domain";
import { ANALYTICS_CONSENT_STORAGE_KEY } from "@/features/analytics/policy";
import {
  AnalyticsRuntime,
  createMemoryStorage,
  type AnalyticsTransport,
} from "@/features/analytics/runtime";

const config = { key: "phc_test", host: "https://eu.i.posthog.com" };

const catalogue: AnalyticsEvent = {
  name: "catalogue_viewed",
  properties: { locale: "pt", dishCount: 50 },
};

const signedOut: AnalyticsEvent = { name: "auth_signed_out", properties: {} };

function harness(options?: {
  config?: { key: string; host: string } | null;
  storedConsent?: string;
  capture?: () => void;
}) {
  const calls: string[] = [];
  const cookies: string[] = [];
  let releaseInit: () => void = () => undefined;
  const gate = {
    current: Promise.resolve(),
  };
  const transport: AnalyticsTransport = {
    async init() {
      calls.push("init");
      await gate.current;
    },
    capture(name, _properties, insertId) {
      if (options?.capture) options.capture();
      calls.push(insertId ? `capture:${name}:${insertId}` : `capture:${name}`);
    },
    async identify(userId) {
      calls.push(`identify:${userId}`);
    },
    async reset() {
      calls.push("reset");
    },
    async optIn() {
      calls.push("optIn");
    },
    async optOut() {
      calls.push("optOut");
    },
  };
  const storage = createMemoryStorage(
    options?.storedConsent ? { [ANALYTICS_CONSENT_STORAGE_KEY]: options.storedConsent } : undefined,
  );
  const runtime = new AnalyticsRuntime({
    storage,
    transport,
    readConfig: () => (options && "config" in options ? options.config ?? null : config),
    writeConsentCookie: (value) => cookies.push(value),
  });
  return {
    runtime,
    calls,
    cookies,
    storage,
    holdInit() {
      gate.current = new Promise<void>((resolve) => {
        releaseInit = resolve;
      });
    },
    releaseInit: () => releaseInit(),
  };
}

describe("analytics runtime", () => {
  it("drops events when config is missing or consent is not granted", async () => {
    const missing = harness({ config: null });
    missing.runtime.setConsent("granted");
    missing.runtime.capture(catalogue);
    await missing.runtime.whenSettled();
    expect(missing.calls).toEqual([]);

    const denied = harness();
    denied.runtime.capture(catalogue);
    denied.runtime.setConsent("denied");
    denied.runtime.capture(catalogue);
    await denied.runtime.whenSettled();
    expect(denied.calls).toEqual([]);
  });

  it("sends after consent and stops after revoke or reset", async () => {
    const { runtime, calls, cookies, storage } = harness();
    const seen: string[] = [];
    runtime.subscribe((consent) => seen.push(consent));
    runtime.setConsent("granted");
    runtime.capture(catalogue);
    await runtime.whenSettled();
    expect(calls).toEqual(["init", "optIn", "capture:catalogue_viewed"]);
    expect(cookies).toContain("granted");
    expect(storage.get(ANALYTICS_CONSENT_STORAGE_KEY)).toBe("granted");

    runtime.setConsent("denied");
    runtime.capture(catalogue);
    await runtime.whenSettled();
    expect(calls).toContain("optOut");
    expect(calls).toContain("reset");
    expect(calls.filter((call) => call.startsWith("capture:"))).toHaveLength(1);
    expect(seen).toEqual(["granted", "denied"]);

    runtime.resetConsent();
    expect(storage.get(ANALYTICS_CONSENT_STORAGE_KEY)).toBeNull();
    expect(cookies.at(-1)).toBe("unknown");
  });

  it("links an opaque user, resets on logout, and switches accounts", async () => {
    const { runtime, calls } = harness();
    runtime.setConsent("granted");
    await runtime.whenSettled();
    runtime.linkUser("ada@example.com");
    runtime.linkUser("usr_one");
    await runtime.whenSettled();
    runtime.capture({ name: "auth_completed", properties: { userId: "usr_one" } });
    runtime.capture(signedOut);
    await runtime.whenSettled();
    runtime.linkUser("usr_two");
    await runtime.whenSettled();

    expect(calls).toContain("identify:usr_one");
    expect(calls).not.toContain("identify:ada@example.com");
    const signOutAt = calls.indexOf("capture:auth_signed_out");
    const resetAt = calls.indexOf("reset", signOutAt);
    expect(signOutAt).toBeGreaterThan(-1);
    expect(resetAt).toBeGreaterThan(signOutAt);
    expect(calls.indexOf("optIn", resetAt)).toBeGreaterThan(resetAt);
    expect(calls).toContain("identify:usr_two");
    expect(calls.indexOf("reset", calls.indexOf("identify:usr_one"))).toBeLessThan(calls.lastIndexOf("identify:usr_two"));
  });

  it("does not keep a pending id after sign-out before consent", async () => {
    const { runtime, calls } = harness();
    runtime.linkUser("usr_one");
    runtime.capture(signedOut);
    runtime.setConsent("granted");
    await runtime.whenSettled();
    expect(calls).not.toContain("identify:usr_one");
  });

  it("dedupes a persisted request and still records the WhatsApp click", async () => {
    const { runtime, calls } = harness();
    runtime.setConsent("granted");
    await runtime.whenSettled();
    const request: AnalyticsEvent = {
      name: "food_request_submitted",
      properties: {
        requestId: "req_123",
        cookId: "cook_marta",
        totalCents: 1800,
        lineCount: 1,
        locale: "en",
      },
    };
    runtime.capture(request);
    runtime.capture(request);
    runtime.capture({
      name: "whatsapp_handoff_opened",
      properties: { requestId: "req_123", cookId: "cook_marta" },
    });
    await runtime.whenSettled();
    const sent = calls.filter((call) => call.startsWith("capture:"));
    expect(sent.filter((call) => call.includes("food_request_submitted"))).toHaveLength(1);
    expect(sent.filter((call) => call.includes("whatsapp_handoff_opened"))).toHaveLength(1);
    expect(sent[0]).not.toBe(sent[1]);
  });

  it("flushes events queued while initialization is in flight", async () => {
    const { runtime, calls, holdInit, releaseInit } = harness();
    holdInit();
    runtime.setConsent("granted");
    runtime.capture(catalogue);
    runtime.capture({ name: "auth_completed", properties: { userId: "usr_queue" } });
    releaseInit();
    await runtime.whenSettled();
    expect(calls[0]).toBe("init");
    expect(calls).toContain("optIn");
    expect(calls.indexOf("identify:usr_queue")).toBeLessThan(calls.indexOf("capture:catalogue_viewed"));
    expect(calls).toContain("capture:auth_completed");
  });

  it("swallows transport failures", async () => {
    const { runtime } = harness({
      capture() {
        throw new Error("posthog down");
      },
    });
    runtime.setConsent("granted");
    await runtime.whenSettled();
    expect(() => runtime.capture(catalogue)).not.toThrow();
    await expect(runtime.whenSettled()).resolves.toBeUndefined();
  });

  it("restores a stored grant without sending before opt-in", async () => {
    const { runtime, calls } = harness({ storedConsent: "granted" });
    expect(runtime.getConsent()).toBe("granted");
    runtime.capture(catalogue);
    expect(calls.filter((call) => call.startsWith("capture:"))).toEqual([]);
    await runtime.whenSettled();
    expect(calls).toEqual(["init", "optIn", "capture:catalogue_viewed"]);
  });
});
