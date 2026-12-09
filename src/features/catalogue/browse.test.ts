import { describe, expect, it } from "vitest";
import { MOCK_COOKS } from "@/data/mock/cooks";
import { MOCK_DISHES } from "@/data/mock/dishes";
import type { CookPublic, Dish } from "@/domain";
import {
  browseDishes,
  initialBrowseState,
  isBrowseDirty,
  normalizeSearch,
  portionKind,
  resetBrowse,
} from "@/features/catalogue/browse";

const cooks = [...MOCK_COOKS];
const dishes = [...MOCK_DISHES];

function browse(state: Partial<typeof initialBrowseState>, source: Dish[] = dishes, kitchen: CookPublic[] = cooks) {
  return browseDishes(source, kitchen, { ...initialBrowseState, ...state });
}

describe("catalogue browse", () => {
  it("shows every active cook dish, including the unavailable one", () => {
    const visible = browse({});
    expect(visible).toHaveLength(dishes.length);
    expect(visible.map((dish) => dish.cookId).every((id) => cooks.some((cook) => cook.id === id))).toBe(true);
    expect(visible.some((dish) => dish.id === "dish_buckwheat" && dish.available === false)).toBe(true);
  });

  it("keeps each cook menu to that cook", () => {
    for (const cook of cooks) {
      const menu = browse({ cookId: cook.id });
      expect(menu.length).toBeGreaterThan(0);
      expect(menu.every((dish) => dish.cookId === cook.id)).toBe(true);
    }
  });

  it("drops dishes whose cook is missing or inactive", () => {
    const hidden: Dish = { ...dishes[0], id: "dish_hidden", cookId: "cook_inactive" };
    const inactive: CookPublic = { ...cooks[0], id: "cook_inactive", active: false };
    expect(browse({}, [...dishes, hidden], [...cooks, inactive]).some((dish) => dish.id === "dish_hidden")).toBe(false);
  });

  it("matches dish names, descriptions, and cook names in either language", () => {
    expect(browse({ query: "lasagna" }).some((dish) => dish.id === "dish_lasagna_bolognese")).toBe(true);
    expect(browse({ query: "ragù" }).some((dish) => dish.id === "dish_lasagna_bolognese")).toBe(true);
    expect(browse({ query: "Nonno" }).every((dish) => dish.cookId === "cook_nonno")).toBe(true);
    expect(browse({ query: "Vita" }).every((dish) => dish.cookId === "vita")).toBe(true);
    expect(normalizeSearch("Açorda")).toBe("acorda");
  });

  it("combines cook, availability, and portion filters", () => {
    const nonnoLasagna = browse({ query: "bolognese", cookId: "cook_nonno" });
    expect(nonnoLasagna.map((dish) => dish.id)).toEqual([
      "dish_lasagna_bolognese",
      "dish_lasagna_bolognese_4",
      "dish_lasagna_bolognese_6",
      "dish_lasagna_bolognese_8",
    ]);
    expect(browse({ query: "bolognese", cookId: "anna" })).toEqual([]);
    const sharedNonno = browse({ cookId: "cook_nonno", portion: "shared" });
    expect(sharedNonno.every((dish) => dish.servings > 1)).toBe(true);
    expect(sharedNonno.some((dish) => dish.id === "dish_lasagna_bolognese")).toBe(true);
    const annaJars = browse({ cookId: "anna", portion: "individual", availability: "available" });
    expect(annaJars.map((dish) => dish.id)).toEqual(["dish_kimchi", "dish_kimchi_spicy", "dish_kimchi_carrots"]);
    expect(browse({ availability: "available" }).some((dish) => dish.id === "dish_buckwheat")).toBe(false);
  });

  it("resets back to the full catalogue", () => {
    const dirty = { ...initialBrowseState, query: "kenji", cookId: "cook_kenji", availability: "available" as const, portion: "individual" as const };
    expect(isBrowseDirty(dirty)).toBe(true);
    const cleared = resetBrowse();
    expect(cleared).toEqual(initialBrowseState);
    expect(isBrowseDirty(cleared)).toBe(false);
    expect(browse(cleared)).toHaveLength(dishes.length);
  });

  it("returns an empty list when nothing matches", () => {
    expect(browse({ query: "não existe este prato" })).toEqual([]);
  });

  it("labels one portion as an individual meal and the rest as shared", () => {
    expect(portionKind(1)).toBe("individual");
    expect(portionKind(4)).toBe("shared");
    expect(dishes.filter((dish) => portionKind(dish.servings) === "individual").length).toBeGreaterThan(0);
    expect(dishes.filter((dish) => portionKind(dish.servings) === "shared").length).toBeGreaterThan(0);
  });
});
