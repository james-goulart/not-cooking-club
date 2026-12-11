import { describe, expect, it } from "vitest";
import { magicLinkDestination } from "@/services/auth/magic-link";

describe("magic link destination", () => {
  it("keeps the cart token on the return path", () => {
    expect(magicLinkDestination("/checkout", "abc_DEF-123")).toBe("/checkout?cart=abc_DEF-123");
  });

  it("drops an unsafe return path and a malformed cart token", () => {
    expect(magicLinkDestination("https://evil.example", "bad token", "failed")).toBe("/checkout?auth=failed");
  });
});