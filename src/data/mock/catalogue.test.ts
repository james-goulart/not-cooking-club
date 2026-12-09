import { describe, expect, it } from "vitest";
import { MOCK_COOKS } from "@/data/mock/cooks";
import { MOCK_DISHES } from "@/data/mock/dishes";
import { mockCatalogueAdapter } from "@/services/catalogue/mock-catalogue-adapter";

describe("mock catalogue", () => {
  it("has the four holiday cooks and a dish for each of them", () => {
    expect(MOCK_COOKS.map((cook) => cook.id)).toEqual(["vita", "keer", "cook_nonno", "anna"]);
    expect(MOCK_DISHES.length).toBeGreaterThan(10);
    for (const cook of MOCK_COOKS) {
      expect(MOCK_DISHES.some((dish) => dish.cookId === cook.id)).toBe(true);
    }
  });

  it("stores euro prices as positive integer cents", () => {
    expect(new Set(MOCK_DISHES.map((dish) => dish.id)).size).toBe(MOCK_DISHES.length);
    for (const dish of MOCK_DISHES) {
      expect(dish.currency).toBe("EUR");
      expect(Number.isSafeInteger(dish.priceCents)).toBe(true);
      expect(dish.priceCents).toBeGreaterThan(0);
    }
  });

  it("keeps one dish unavailable for checkout tests", async () => {
    const dish = await mockCatalogueAdapter.getDish("dish_buckwheat");
    expect(dish?.available).toBe(false);
    const cooks = await mockCatalogueAdapter.listCooks();
    expect(cooks.every((cook) => cook.active)).toBe(true);
  });
});
