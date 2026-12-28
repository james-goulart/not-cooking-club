import { describe, expect, it } from "vitest";
import { areOrdersClosed } from "@/lib/orders-closed";

describe("areOrdersClosed", () => {
  it("is closed from 28 December 2026 through 5 January 2027 in Lisbon", () => {
    expect(areOrdersClosed("2026-12-27T23:00:00.000Z")).toBe(false);
    expect(areOrdersClosed("2026-12-28T00:00:00.000Z")).toBe(true);
    expect(areOrdersClosed("2026-12-31T12:00:00.000Z")).toBe(true);
    expect(areOrdersClosed("2027-01-05T23:30:00.000Z")).toBe(true);
    expect(areOrdersClosed("2027-01-06T00:00:00.000Z")).toBe(false);
  });
});
