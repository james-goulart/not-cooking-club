import { describe, expect, it } from "vitest";
import { MAX_LINE_QUANTITY } from "@/domain";
import { clampQuantity } from "@/components/quantity";

describe("clampQuantity", () => {
  it("keeps an in-range integer", () => {
    expect(clampQuantity(4)).toBe(4);
  });

  it("clamps to the cart line bounds", () => {
    expect(clampQuantity(0)).toBe(1);
    expect(clampQuantity(99)).toBe(MAX_LINE_QUANTITY);
    expect(clampQuantity(2.9)).toBe(2);
  });

  it("falls back to the minimum for non-numeric input", () => {
    expect(clampQuantity(Number.NaN)).toBe(1);
    expect(clampQuantity(Number.POSITIVE_INFINITY)).toBe(1);
  });
});
