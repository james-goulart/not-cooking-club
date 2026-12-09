import { describe, expect, it } from "vitest";
import type { AddDishResult, Dish } from "@/domain";
import { ALLERGENS } from "@/domain";
import { allergenSummary, displayImageSrc, fill, publicImageSrc } from "@/features/catalogue/facts";
import { allergenLabels, catalogueMessages } from "@/features/catalogue/i18n";
import { offerDish } from "@/features/catalogue/offer-dish";

const dish = {
  id: "dish_02",
  slug: "bacalhau",
  cookId: "cook_marta",
  name: { pt: "Bacalhau", en: "Cod" },
  description: { pt: "Ovo e peixe.", en: "Egg and fish." },
  priceCents: 1450,
  currency: "EUR",
  servings: 2,
  allergens: ["fish", "eggs", "milk"],
  available: true,
  imagePath: null,
} satisfies Dish;

describe("dish facts", () => {
  it("labels a missing allergen list instead of calling the dish safe", () => {
    const missing = allergenSummary([], allergenLabels(catalogueMessages.pt), catalogueMessages.pt.allergensMissing);
    expect(missing).toBe(catalogueMessages.pt.allergensMissing);
    expect(missing.toLowerCase()).toContain("não declara");
    expect(missing.toLowerCase()).not.toContain("sem alerg");
    expect(catalogueMessages.en.allergensMissing.toLowerCase()).not.toContain("allergen-free");
  });

  it("lists only supplied allergen names", () => {
    expect(allergenSummary(dish.allergens, allergenLabels(catalogueMessages.pt), "missing")).toBe("peixe, ovos, leite");
    expect(allergenSummary(dish.allergens, allergenLabels(catalogueMessages.en), "missing")).toBe("fish, eggs, milk");
    expect(ALLERGENS.every((code) => allergenLabels(catalogueMessages.pt)[code].length > 0)).toBe(true);
  });

  it("keeps storage keys off the public image src", () => {
    expect(publicImageSrc(null)).toBeNull();
    expect(publicImageSrc("dishes/dish_01/photo")).toBeNull();
    expect(publicImageSrc("/fixtures/caldo.jpg")).toBe("/fixtures/caldo.jpg");
    expect(publicImageSrc("https://cdn.example/caldo.jpg")).toBe("https://cdn.example/caldo.jpg");
    expect(publicImageSrc("http://cdn.example/caldo.jpg")).toBeNull();
    expect(displayImageSrc("https://cdn.example/catalogue/lasagna.webp", "card")).toBe(
      "https://cdn.example/catalogue/lasagna-card.webp",
    );
    expect(displayImageSrc("https://cdn.example/catalogue/lasagna.webp")).toBe("https://cdn.example/catalogue/lasagna.webp");
    expect(displayImageSrc("/catalogue/lasagna.webp?v=2", "card")).toBe("/catalogue/lasagna-card.webp?v=2");
  });

  it("fills count placeholders", () => {
    expect(fill("{count} pratos", { count: 10 })).toBe("10 pratos");
  });

  it("does not offer an unavailable dish to the cart", () => {
    const calls: Dish[] = [];
    const addDish = (next: Dish): AddDishResult => {
      calls.push(next);
      return { status: "added" };
    };
    expect(offerDish({ ...dish, available: false }, addDish)).toBeNull();
    expect(calls).toEqual([]);
    expect(offerDish(dish, addDish)).toEqual({ status: "added" });
    expect(calls.map((item) => item.id)).toEqual(["dish_02"]);
  });
});
