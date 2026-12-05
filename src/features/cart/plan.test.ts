import { describe, expect, it } from "vitest";
import { MOCK_DISHES } from "@/data/mock/dishes";
import { emptyCart, planAdd, replaceWithDish } from "@/features/cart/plan";

const now = "2026-01-01T00:00:00.000Z";
const caldo = MOCK_DISHES[0];
const bacalhau = MOCK_DISHES[1];
const karaage = MOCK_DISHES[10];
const pudding = MOCK_DISHES[9];

describe("cart plan", () => {
  it("adds dishes from the same cook", () => {
    if (!caldo || !bacalhau) throw new Error("missing fixture");
    const first = planAdd(emptyCart(now), caldo, 1, now);
    const second = planAdd(first.cart, bacalhau, 2, now);
    expect(second.result).toEqual({ status: "added" });
    expect(second.cart.cookId).toBe("cook_marta");
    expect(second.cart.lines).toHaveLength(2);
  });

  it("asks before replacing another cook", () => {
    if (!caldo || !karaage) throw new Error("missing fixture");
    const current = planAdd(emptyCart(now), caldo, 1, now).cart;
    const next = planAdd(current, karaage, 1, now);
    expect(next.cart).toEqual(current);
    expect(next.result).toEqual({
      status: "confirmation_required",
      currentCookId: "cook_marta",
      incomingCookId: "cook_kenji",
    });
    const replaced = replaceWithDish(karaage, 1, now);
    expect(replaced.cookId).toBe("cook_kenji");
    expect(replaced.lines.map((line) => line.dishId)).toEqual(["dish_11"]);
  });

  it("refuses an unavailable dish", () => {
    if (!pudding) throw new Error("missing fixture");
    const result = planAdd(emptyCart(now), pudding, 1, now);
    expect(result.result).toEqual({ status: "unavailable", dishId: "dish_10" });
  });
});
