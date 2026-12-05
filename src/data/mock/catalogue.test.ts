import { describe, expect, it } from "vitest";
import { MOCK_COOKS } from "@/data/mock/cooks";
import { MOCK_DISHES } from "@/data/mock/dishes";
import { mockCatalogueAdapter } from "@/services/catalogue/mock-catalogue-adapter";

describe("mock catalogue", () => {
  it("has five cooks and fifty dishes, ten per cook", () => {
    expect(MOCK_COOKS).toHaveLength(5);
    expect(MOCK_DISHES).toHaveLength(50);
    for (const cook of MOCK_COOKS) {
      expect(MOCK_DISHES.filter((dish) => dish.cookId === cook.id)).toHaveLength(10);
    }
  });

  it("stores euro prices as positive integer cents", () => {
    expect(new Set(MOCK_DISHES.map((dish) => dish.id)).size).toBe(50);
    for (const dish of MOCK_DISHES) {
      expect(dish.currency).toBe("EUR");
      expect(Number.isSafeInteger(dish.priceCents)).toBe(true);
      expect(dish.priceCents).toBeGreaterThan(0);
    }
  });

  it("keeps one dish unavailable for checkout tests", async () => {
    const dish = await mockCatalogueAdapter.getDish("dish_10");
    expect(dish?.available).toBe(false);
    const cooks = await mockCatalogueAdapter.listCooks();
    expect(cooks.every((cook) => cook.active)).toBe(true);
  });
});
