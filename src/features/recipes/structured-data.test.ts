import { describe, expect, it } from "vitest";
import { RECIPES, getRecipe } from "./data";
import { recipeJsonLd, recipeMetadata, recipePath } from "./structured-data";

const site = "https://notcookingclub.com";

describe("recipes", () => {
  it("finds a recipe by collection and slug", () => {
    expect(getRecipe("larisa", "christmas-honeybread")?.title).toBe("Larisa's Christmas honeybread");
    expect(getRecipe("larisa", "missing")).toBeNull();
  });

  it("gives every recipe a unique path", () => {
    const paths = RECIPES.map(recipePath);
    expect(new Set(paths).size).toBe(paths.length);
  });

  it("indexes only in production", () => {
    const recipe = RECIPES[0];
    expect(recipeMetadata(recipe, site, "production").robots).toEqual({ index: true, follow: true });
    expect(recipeMetadata(recipe, site, "staging").robots).toEqual({ index: false, follow: false });
    expect(recipeMetadata(recipe, site, "production").alternates?.canonical).toBe(`${site}/recipes/larisa/christmas-honeybread`);
  });

  it("builds Recipe, FAQPage and BreadcrumbList data", () => {
    const recipe = RECIPES[0];
    const [schema, faq, breadcrumbs] = recipeJsonLd(recipe, site);
    expect(schema["@type"]).toBe("Recipe");
    expect(schema.recipeIngredient).toHaveLength(recipe.ingredients.length + (recipe.glaze ? 1 : 0));
    expect(schema.recipeInstructions).toHaveLength(recipe.method.length);
    expect(faq["@type"]).toBe("FAQPage");
    expect(faq.mainEntity).toHaveLength(recipe.questions?.length ?? 0);
    expect(breadcrumbs["@type"]).toBe("BreadcrumbList");
  });
});

describe("recipes without photos or questions", () => {
  it("omits the FAQPage and image when a recipe has none", () => {
    const recipe = RECIPES.find((item) => item.slug === "warm-crispy-eggplant-salad");
    expect(recipe).toBeDefined();
    const data = recipeJsonLd(recipe!, "https://notcookingclub.com");
    expect(data.map((item) => item["@type"])).toEqual(["Recipe", "BreadcrumbList"]);
    expect(data[0].image).toBeUndefined();
  });
});
