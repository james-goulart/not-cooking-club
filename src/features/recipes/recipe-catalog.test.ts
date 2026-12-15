import { describe, expect, it } from "vitest";
import { RECIPES, recipeCatalogJsonLd, recipeCatalogMetadata, recipePath } from ".";
import { toCatalogCards } from "./recipe-catalog";

describe("recipe catalog", () => {
  it("lists every recipe in the ItemList", () => {
    const [page] = recipeCatalogJsonLd(RECIPES, "https://notcookingclub.com");
    const list = page.mainEntity as { itemListElement: { url: string }[] };
    expect(list.itemListElement.map((item) => item.url)).toEqual(RECIPES.map((recipe) => `https://notcookingclub.com${recipePath(recipe)}`));
  });

  it("indexes only in production", () => {
    expect(recipeCatalogMetadata("https://notcookingclub.com", "production").robots).toEqual({ index: true, follow: true });
    expect(recipeCatalogMetadata("https://notcookingclub.com", "staging").robots).toEqual({ index: false, follow: false });
  });

  it("puts every recipe in a known group and drops the cook's name from card titles", () => {
    const known = new Set(["Breakfast", "Soup", "Salad", "Starter", "Main course", "Sauce", "Preserve", "Dessert", "Baking"]);
    expect(RECIPES.filter((recipe) => !known.has(recipe.category)).map((recipe) => recipe.slug)).toEqual([]);
    const cards = toCatalogCards(RECIPES);
    expect(cards.find((card) => card.key === "larisa/blini")?.title).toBe("Blini");
    expect(cards.every((card) => !card.title.startsWith("Larisa's"))).toBe(true);
  });
});
