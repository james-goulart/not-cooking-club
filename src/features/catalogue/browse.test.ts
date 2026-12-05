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
    expect(visible).toHaveLength(50);
    expect(visible.map((dish) => dish.cookId).every((id) => cooks.some((cook) => cook.id === id))).toBe(true);
    expect(visible.some((dish) => dish.id === "dish_10" && dish.available === false)).toBe(true);
  });

  it("keeps each cook menu to that cook", () => {
    for (const cook of cooks) {
      const menu = browse({ cookId: cook.id });
      expect(menu).toHaveLength(10);
      expect(menu.every((dish) => dish.cookId === cook.id)).toBe(true);
    }
  });

  it("drops dishes whose cook is missing or inactive", () => {
    const hidden: Dish = { ...dishes[0], id: "dish_hidden", cookId: "cook_inactive" };
    const inactive: CookPublic = { ...cooks[0], id: "cook_inactive", active: false };
    expect(browse({}, [...dishes, hidden], [...cooks, inactive]).some((dish) => dish.id === "dish_hidden")).toBe(false);
  });

  it("matches dish names, descriptions, and cook names in either language", () => {
    expect(browse({ query: "caldo" }).some((dish) => dish.id === "dish_01")).toBe(true);
    expect(browse({ query: "kale" }).some((dish) => dish.id === "dish_01")).toBe(true);
    expect(browse({ query: "couve" }).some((dish) => dish.id === "dish_01")).toBe(true);
    expect(browse({ query: "Ines" }).every((dish) => dish.cookId === "cook_ines")).toBe(true);
    expect(browse({ query: "Inês" }).every((dish) => dish.cookId === "cook_ines")).toBe(true);
    expect(normalizeSearch("Açorda")).toBe("acorda");
  });

  it("combines cook, availability, and portion filters", () => {
    const kenjiRice = browse({ query: "arroz", cookId: "cook_kenji" });
    expect(kenjiRice.length).toBeGreaterThan(0);
    expect(kenjiRice.every((dish) => dish.cookId === "cook_kenji")).toBe(true);
    expect(kenjiRice.some((dish) => dish.id === "dish_03")).toBe(false);
    expect(browse({ query: "arroz", cookId: "cook_kenji", portion: "shared" })).toEqual([]);
    expect(browse({ cookId: "cook_kenji", portion: "shared" }).map((dish) => dish.id)).toEqual([
      "dish_14",
      "dish_19",
      "dish_20",
    ]);
    const ruiBowls = browse({ cookId: "cook_rui", portion: "individual", availability: "available" });
    expect(ruiBowls).toHaveLength(9);
    expect(ruiBowls.some((dish) => dish.id === "dish_37")).toBe(false);
    expect(browse({ availability: "available" }).some((dish) => dish.id === "dish_10")).toBe(false);
  });

  it("resets back to the full catalogue", () => {
    const dirty = { ...initialBrowseState, query: "kenji", cookId: "cook_kenji", availability: "available" as const, portion: "individual" as const };
    expect(isBrowseDirty(dirty)).toBe(true);
    const cleared = resetBrowse();
    expect(cleared).toEqual(initialBrowseState);
    expect(isBrowseDirty(cleared)).toBe(false);
    expect(browse(cleared)).toHaveLength(50);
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
