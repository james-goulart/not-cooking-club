// @vitest-environment jsdom

import { beforeEach, describe, expect, it, vi } from "vitest";
import { CART_STORAGE_KEY } from "@/domain";
import { emptyCart } from "@/features/cart/plan";
import { readStoredCart, sanitizeStoredCart, writeStoredCart } from "@/features/cart/storage";
import { commitCart, getCartSnapshot, resetCartStoreForTests } from "@/features/cart/store";

const now = "2026-01-01T00:00:00.000Z";

const line = {
  dishId: "dish_01",
  cookId: "cook_marta",
  quantity: 2,
  name: { pt: "Caldo verde", en: "Kale soup" },
  unitPriceCents: 750,
};

beforeEach(() => {
  localStorage.clear();
  resetCartStoreForTests();
});

describe("cart storage", () => {
  it("round-trips a valid cart and reloads it after a fresh read", () => {
    const cart = { cookId: "cook_marta", lines: [line], updatedAt: now };
    expect(writeStoredCart(cart)).toBe(true);
    resetCartStoreForTests();
    expect(getCartSnapshot()).toEqual(cart);
  });

  it("drops malformed, mixed-cook, and out-of-range carts", () => {
    expect(sanitizeStoredCart("{")).toEqual(readStoredCart());
    localStorage.setItem(CART_STORAGE_KEY, "{");
    expect(readStoredCart().lines).toEqual([]);

    localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify({
        cookId: "cook_marta",
        updatedAt: now,
        lines: [line, { ...line, dishId: "dish_11", cookId: "cook_kenji" }],
      }),
    );
    expect(readStoredCart().cookId).toBeNull();

    localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify({ cookId: "cook_marta", updatedAt: now, lines: [{ ...line, quantity: 21 }] }),
    );
    expect(readStoredCart().lines).toEqual([]);

    localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify({
        cookId: "cook_marta",
        updatedAt: now,
        lines: [line, { ...line, dishId: "dish_02" }],
      }),
    );
    expect(readStoredCart().lines).toHaveLength(2);
  });

  it("keeps the in-memory cart when storage throws", () => {
    const spy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("quota");
    });
    const cart = { ...emptyCart(now), cookId: "cook_marta", lines: [line] };
    expect(() => commitCart(cart)).not.toThrow();
    expect(getCartSnapshot().lines).toEqual([line]);
    spy.mockRestore();
  });
});
