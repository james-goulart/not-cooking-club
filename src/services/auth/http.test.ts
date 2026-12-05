import { describe, expect, it } from "vitest";
import { applyPrivateNoStore, PRIVATE_CACHE_CONTROL } from "@/services/auth/http";

describe("auth response cache", () => {
  it("marks user-specific responses as private and uncached", () => {
    const headers = new Headers();
    applyPrivateNoStore(headers);
    expect(headers.get("Cache-Control")).toBe(PRIVATE_CACHE_CONTROL);
    expect(headers.get("CDN-Cache-Control")).toBe("no-store");
    expect(headers.get("Vary")).toBe("Cookie");
    expect(headers.get("Referrer-Policy")).toBe("no-referrer");
  });
});
