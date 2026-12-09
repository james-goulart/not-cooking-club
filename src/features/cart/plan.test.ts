import { describe, expect, it } from "vitest";
import { MOCK_DISHES } from "@/data/mock/dishes";
import { MAX_CART_LINES, MAX_LINE_QUANTITY, type Dish } from "@/domain";
import { cartTotalCents, emptyCart, planAdd, removeLine, replaceWithDish, setLineQuantity } from "@/features/cart/plan";

const now = "2026-01-01T00:00:00.000Z";
const caldo = MOCK_DISHES.find((dish) => dish.id === "dish_lasagna_bolognese");
const bacalhau = MOCK_DISHES.find((dish) => dish.id === "dish_lasagna_pesto");
const karaage = MOCK_DISHES.find((dish) => dish.id === "dish_kimchi");
const pudding = MOCK_DISHES.find((dish) => dish.id === "dish_buckwheat");

describe("cart plan", () => {
  it("adds dishes from the same cook", () => {
    if (!caldo || !bacalhau) throw new Error("missing fixture");
    const first = planAdd(emptyCart(now), caldo, 1, now);
    const second = planAdd(first.cart, bacalhau, 2, now);
    expect(second.result).toEqual({ status: "added" });
    expect(second.cart.cookId).toBe("cook_nonno");
    expect(second.cart.lines).toHaveLength(2);
  });

  it("asks before replacing another cook", () => {
    if (!caldo || !karaage) throw new Error("missing fixture");
    const current = planAdd(emptyCart(now), caldo, 1, now).cart;
    const next = planAdd(current, karaage, 1, now);
    expect(next.cart).toEqual(current);
    expect(next.result).toEqual({
      status: "confirmation_required",
      currentCookId: "cook_nonno",
      incomingCookId: "anna",
    });
    const replaced = replaceWithDish(karaage, 1, now);
    expect(replaced.cookId).toBe("anna");
    expect(replaced.lines.map((line) => line.dishId)).toEqual(["dish_kimchi"]);
  });

  it("refuses an unavailable dish", () => {
    if (!pudding) throw new Error("missing fixture");
    const result = planAdd(emptyCart(now), pudding, 1, now);
    expect(result.result).toEqual({ status: "unavailable", dishId: "dish_buckwheat" });
  });

  it("keeps quantities inside 1–20 and clears the cook when the last line goes", () => {
    if (!caldo) throw new Error("missing fixture");
    const added = planAdd(emptyCart(now), caldo, 19, now).cart;
    const capped = planAdd(added, caldo, 5, now).cart;
    expect(capped.lines[0]?.quantity).toBe(MAX_LINE_QUANTITY);
    expect(setLineQuantity(capped, caldo.id, 25, now).lines[0]?.quantity).toBe(MAX_LINE_QUANTITY);
    const removed = setLineQuantity(capped, caldo.id, 0, now);
    expect(removed.lines).toEqual([]);
    expect(removed.cookId).toBeNull();
    expect(removeLine(capped, caldo.id, now).cookId).toBeNull();
  });

  it("totals integer cents exactly", () => {
    if (!caldo || !bacalhau) throw new Error("missing fixture");
    const first = planAdd(emptyCart(now), caldo, 2, now).cart;
    const second = planAdd(first, bacalhau, 3, now).cart;
    expect(cartTotalCents(second)).toBe(caldo.priceCents * 2 + bacalhau.priceCents * 3);
  });

  it("stops at the line limit and rejects a non-integer price", () => {
    if (!caldo) throw new Error("missing fixture");
    let cart = emptyCart(now);
    for (let index = 0; index < MAX_CART_LINES; index += 1) {
      cart = planAdd(cart, synthetic(`dish_extra_${index}`), 1, now).cart;
    }
    expect(cart.lines).toHaveLength(MAX_CART_LINES);
    expect(planAdd(cart, synthetic("dish_extra_overflow"), 1, now).result).toEqual({
      status: "cart_full",
      maxLines: MAX_CART_LINES,
    });
    const badPrice: Dish = { ...caldo, priceCents: 10.5 };
    expect(planAdd(emptyCart(now), badPrice, 1, now).result.status).toBe("unavailable");
  });
});

function synthetic(id: string): Dish {
  return {
    id,
    slug: id,
    cookId: "cook_marta",
    name: { pt: id, en: id },
    description: { pt: "", en: "" },
    priceCents: 100,
    currency: "EUR",
    servings: 1,
    allergens: [],
    available: true,
    imagePath: null,
  };
}
