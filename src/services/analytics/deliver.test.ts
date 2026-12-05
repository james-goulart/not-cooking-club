import { describe, expect, it, vi } from "vitest";
import type { AnalyticsEvent } from "@/domain";
import { eventInsertId } from "@/features/analytics/policy";
import { deliverServerEvent } from "@/services/analytics/deliver";

const config = { key: "phc_test", host: "https://eu.i.posthog.com" };

const request: AnalyticsEvent = {
  name: "food_request_submitted",
  properties: {
    requestId: "req_123",
    cookId: "cook_marta",
    totalCents: 2500,
    lineCount: 2,
    locale: "pt",
  },
};

function okResponse() {
  return new Response(null, { status: 200 });
}

describe("server analytics delivery", () => {
  it("drops events without config, with a debug key, or without granted consent", async () => {
    const fetchImpl = vi.fn<typeof fetch>();
    expect(
      await deliverServerEvent({
        distinctId: "usr_1",
        event: request,
        consent: "granted",
        config: null,
        fetchImpl,
      }),
    ).toBe("dropped");
    expect(
      await deliverServerEvent({
        distinctId: "usr_1",
        event: request,
        consent: "granted",
        config: { key: "debug", host: "https://eu.i.posthog.com" },
        fetchImpl,
      }),
    ).toBe("dropped");
    expect(
      await deliverServerEvent({
        distinctId: "usr_1",
        event: request,
        consent: "denied",
        config,
        fetchImpl,
      }),
    ).toBe("dropped");
    expect(
      await deliverServerEvent({
        distinctId: "usr_1",
        event: request,
        consent: "unknown",
        config,
        fetchImpl,
      }),
    ).toBe("dropped");
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("drops non-https hosts and contact-shaped distinct ids", async () => {
    const fetchImpl = vi.fn<typeof fetch>();
    expect(
      await deliverServerEvent({
        distinctId: "usr_1",
        event: request,
        consent: "granted",
        config: { key: "phc_test", host: "https://example.com" },
        fetchImpl,
      }),
    ).toBe("dropped");
    expect(
      await deliverServerEvent({
        distinctId: "ada@example.com",
        event: request,
        consent: "granted",
        config,
        fetchImpl,
      }),
    ).toBe("dropped");
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("posts a sanitized event to the EU capture endpoint", async () => {
    const fetchImpl = vi.fn<typeof fetch>(async () => okResponse());
    const seen = new Set<string>();
    const status = await deliverServerEvent({
      distinctId: "usr_123",
      event: {
        name: "auth_google_started",
        properties: { redirectPath: "/checkout?token=secret" },
      },
      consent: "granted",
      config,
      seen,
      fetchImpl,
      now: () => "2026-01-01T00:00:00.000Z",
    });
    expect(status).toBe("sent");
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    const [url, init] = fetchImpl.mock.calls[0] ?? [];
    expect(String(url)).toBe("https://eu.i.posthog.com/capture/");
    const body = JSON.parse(String(init?.body));
    expect(body.event).toBe("auth_google_started");
    expect(body.distinct_id).toBe("usr_123");
    expect(body.properties.redirectPath).toBe("/checkout");
    expect(JSON.stringify(body)).not.toContain("token");
    expect(JSON.stringify(body)).not.toContain("@");
  });

  it("sends one prepared request and keeps the handoff click distinct", async () => {
    const fetchImpl = vi.fn<typeof fetch>(async () => okResponse());
    const seen = new Set<string>();
    const input = {
      distinctId: "usr_123",
      event: request,
      consent: "granted" as const,
      config,
      seen,
      fetchImpl,
    };
    expect(await deliverServerEvent(input)).toBe("sent");
    expect(await deliverServerEvent(input)).toBe("dropped");
    expect(
      await deliverServerEvent({
        ...input,
        event: {
          name: "whatsapp_handoff_opened",
          properties: { requestId: "req_123", cookId: "cook_marta" },
        },
      }),
    ).toBe("sent");
    expect(fetchImpl).toHaveBeenCalledTimes(2);
    const first = JSON.parse(String(fetchImpl.mock.calls[0]?.[1]?.body));
    const second = JSON.parse(String(fetchImpl.mock.calls[1]?.[1]?.body));
    expect(first.uuid).toBe(await eventInsertId("food_request_submitted", "req_123"));
    expect(second.uuid).toBe(await eventInsertId("whatsapp_handoff_opened", "req_123"));
    expect(first.uuid).not.toBe(second.uuid);
    expect(first.properties.totalCents).toBe(2500);
    expect(JSON.stringify(first)).not.toContain("wa.me");
  });

  it("retries after a transport failure and does not throw", async () => {
    const fetchImpl = vi
      .fn<typeof fetch>()
      .mockRejectedValueOnce(new Error("network down"))
      .mockResolvedValueOnce(okResponse());
    const seen = new Set<string>();
    const input = {
      distinctId: "usr_123",
      event: request,
      consent: "granted" as const,
      config,
      seen,
      fetchImpl,
    };
    await expect(deliverServerEvent(input)).resolves.toBe("failed");
    await expect(deliverServerEvent(input)).resolves.toBe("sent");
    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });

  it("does not reserve a duplicate when the capture endpoint rejects the event", async () => {
    const fetchImpl = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response("no", { status: 429 }))
      .mockResolvedValueOnce(okResponse());
    const seen = new Set<string>();
    const input = {
      distinctId: "usr_123",
      event: request,
      consent: "granted" as const,
      config,
      seen,
      fetchImpl,
    };
    expect(await deliverServerEvent(input)).toBe("failed");
    expect(await deliverServerEvent(input)).toBe("sent");
  });
});
