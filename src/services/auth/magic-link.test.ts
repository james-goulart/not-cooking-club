import { describe, expect, it } from "vitest";
import { magicLinkDestination, publicRedirectOrigin } from "@/services/auth/magic-link";

describe("magic link destination", () => {
  it("keeps the cart token on the return path", () => {
    expect(magicLinkDestination("/checkout", "abc_DEF-123")).toBe("/checkout?cart=abc_DEF-123");
  });

  it("drops an unsafe return path and a malformed cart token", () => {
    expect(magicLinkDestination("https://evil.example", "bad token", "failed")).toBe("/checkout?auth=failed");
  });

  it("sends Cloud Run's internal host back to the public site", () => {
    const headers = new Headers({ host: "0.0.0.0:8080" });
    expect(publicRedirectOrigin("http://0.0.0.0:8080/auth/confirm", headers)).toBe("https://notcookingclub.com");
  });

  it("keeps the public host from the forwarded request", () => {
    const headers = new Headers({ "x-forwarded-host": "www.notcookingclub.com", "x-forwarded-proto": "https" });
    expect(publicRedirectOrigin("http://0.0.0.0:8080/auth/confirm", headers)).toBe("https://www.notcookingclub.com");
  });
});