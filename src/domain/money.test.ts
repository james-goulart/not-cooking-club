import { describe, expect, it } from "vitest";
import { assertCents, formatCents, lineTotalCents } from "@/domain/money";

describe("money", () => {
  it("formats integer cents in euros", () => {
    expect(formatCents(1050, "en")).toBe("€10.50");
    expect(formatCents(1050, "pt")).toContain("10,50");
    expect(formatCents(1050, "pt")).toContain("€");
  });

  it("rejects fractional cents", () => {
    expect(() => assertCents(10.5)).toThrow(/integer cents/);
  });

  it("multiplies a line total in cents", () => {
    expect(lineTotalCents(1450, 2)).toBe(2900);
  });
});
