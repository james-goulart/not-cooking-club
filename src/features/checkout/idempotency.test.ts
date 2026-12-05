// @vitest-environment jsdom

import { beforeEach, describe, expect, it, vi } from "vitest";
import { consumeIdempotencyKey, idempotencyKeyFor, requestFingerprint, resetIdempotencyForTests } from "@/features/checkout/idempotency";

beforeEach(() => {
  resetIdempotencyForTests();
});

describe("checkout idempotency", () => {
  it("keeps one key until the request is consumed or the payload changes", () => {
    const same = requestFingerprint({
      locale: "pt",
      note: "  sem cebola ",
      lines: [
        { dishId: "dish_02", quantity: 1, expectedUnitPriceCents: 1450 },
        { dishId: "dish_01", quantity: 2, expectedUnitPriceCents: 750 },
      ],
    });
    const reordered = requestFingerprint({
      locale: "pt",
      note: "sem cebola",
      lines: [
        { dishId: "dish_01", quantity: 2, expectedUnitPriceCents: 750 },
        { dishId: "dish_02", quantity: 1, expectedUnitPriceCents: 1450 },
      ],
    });
    expect(reordered).toBe(same);
    const first = idempotencyKeyFor(same);
    expect(idempotencyKeyFor(same)).toBe(first);
    const changed = requestFingerprint({
      locale: "pt",
      note: "sem cebola",
      lines: [{ dishId: "dish_01", quantity: 3, expectedUnitPriceCents: 750 }],
    });
    const changedKey = idempotencyKeyFor(changed);
    expect(changedKey).not.toBe(first);
    consumeIdempotencyKey();
    const rotated = idempotencyKeyFor(changed);
    expect(rotated).not.toBe(changedKey);
    expect(idempotencyKeyFor(changed)).toBe(rotated);
  });

  it("still returns a stable key when session storage throws", () => {
    const spy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    const fingerprint = requestFingerprint({ locale: "en", note: "", lines: [] });
    const key = idempotencyKeyFor(fingerprint);
    expect(idempotencyKeyFor(fingerprint)).toBe(key);
    spy.mockRestore();
  });
});
