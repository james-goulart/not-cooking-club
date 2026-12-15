import { describe, expect, it } from "vitest";
import { MOCK_COOKS } from "@/data/mock/cooks";
import { MOCK_DISHES } from "@/data/mock/dishes";
import { cardSummary, externalOrderFor, menuCards } from "@/data/mock/holiday-menu";
import { offerDish } from "@/features/catalogue/offer-dish";
import { mockCatalogueAdapter } from "@/services/catalogue/mock-catalogue-adapter";

describe("mock catalogue", () => {
  it("has the six holiday cooks and a dish for each of them", () => {
    expect(MOCK_COOKS.map((cook) => cook.id)).toEqual(["vita", "keer", "cook_nonno", "anna", "oksana", "farm_to_home"]);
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

  it("summarises multi-size cards as a range", () => {
    const kimchi = menuCards(MOCK_DISHES).find((card) => card.dish.id.startsWith("dish_kimchi") && card.dish.name.en === "Classic kimchi");
    expect(kimchi).toBeTruthy();
    expect(cardSummary(kimchi!.sizes)).toEqual({ priceLabel: "From €15", sizeLabel: "3 sizes" });
    expect(cardSummary(kimchi!.sizes, "pt")).toEqual({ priceLabel: "Desde €15", sizeLabel: "3 tamanhos" });
  });

  it("sends Farm to Home orders to their own shop and keeps them out of the cart", () => {
    const external = externalOrderFor("farm_to_home");
    expect(external?.url).toContain("utm_source=notcookingclub");
    expect(externalOrderFor("anna")).toBeNull();
    const box = MOCK_DISHES.find((dish) => dish.id === "dish_fth_christmas_new_year_box");
    expect(box).toBeTruthy();
    let added = false;
    const result = offerDish(box!, () => {
      added = true;
      return { status: "added" } as never;
    });
    expect(result).toBeNull();
    expect(added).toBe(false);
  });

  it("shows the lowest price and the number of sizes", () => {
    const box = menuCards(MOCK_DISHES).find((card) => card.dish.cookId === "farm_to_home" && card.sizes.length > 1);
    expect(cardSummary(box!.sizes)).toEqual({ priceLabel: "From €99", sizeLabel: "2 sizes" });
  });
});
