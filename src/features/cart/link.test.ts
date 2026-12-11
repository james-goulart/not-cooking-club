import { describe, expect, it } from "vitest";
import type { Cart } from "@/domain";
import { decodeCartLink, encodeCartForLink } from "@/features/cart/link";

const cart: Cart = {
  cookId: "cook_marta",
  updatedAt: "2026-01-01T00:00:00.000Z",
  lines: [
    {
      dishId: "dish_01",
      cookId: "cook_marta",
      quantity: 2,
      name: { pt: "Caldo verde", en: "Kale soup" },
      unitPriceCents: 750,
    },
  ],
};

describe("cart magic link", () => {
  it("round-trips the cook, dishes, quantities, and prices", () => {
    const token = encodeCartForLink(cart);
    expect(token).toBeTruthy();
    expect(decodeCartLink(token ?? "")).toEqual({
      cookId: "cook_marta",
      lines: [{ dishId: "dish_01", quantity: 2, unitPriceCents: 750 }],
    });
  });

  it("drops an empty or mixed-cook cart", () => {
    expect(encodeCartForLink({ cookId: null, lines: [], updatedAt: cart.updatedAt })).toBeNull();
    expect(
      encodeCartForLink({
        ...cart,
        lines: [{ ...cart.lines[0]!, cookId: "cook_other" }],
      }),
    ).toBeNull();
  });

  it("rejects a tampered token", () => {
    expect(decodeCartLink("not-json")).toBeNull();
  });
});
