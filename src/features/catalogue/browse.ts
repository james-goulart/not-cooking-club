import type { CookPublic, Dish } from "@/domain";

export type AvailabilityFilter = "all" | "available";
export type PortionFilter = "all" | "individual" | "shared";

export interface BrowseState {
  query: string;
  cookId: string | null;
  availability: AvailabilityFilter;
  portion: PortionFilter;
}

export const initialBrowseState: BrowseState = {
  query: "",
  cookId: null,
  availability: "all",
  portion: "all",
};

export function resetBrowse(): BrowseState {
  return initialBrowseState;
}

export function isBrowseDirty(state: BrowseState): boolean {
  return (
    normalizeSearch(state.query).length > 0 ||
    state.cookId !== null ||
    state.availability !== "all" ||
    state.portion !== "all"
  );
}

export function portionKind(servings: number): "individual" | "shared" {
  return servings === 1 ? "individual" : "shared";
}

export function normalizeSearch(value: string): string {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("pt").trim();
}

export function browseDishes(
  dishes: readonly Dish[],
  cooks: readonly CookPublic[],
  state: BrowseState,
): Dish[] {
  const cooksById = new Map(cooks.map((cook) => [cook.id, cook]));
  const query = normalizeSearch(state.query);

  return dishes.filter((dish) => {
    const cook = cooksById.get(dish.cookId);
    if (!cook?.active) return false;
    if (state.cookId && dish.cookId !== state.cookId) return false;
    if (state.availability === "available" && !dish.available) return false;
    if (state.portion !== "all" && portionKind(dish.servings) !== state.portion) return false;
    if (!query) return true;
    return normalizeSearch(searchHaystack(dish, cook)).includes(query);
  });
}

function searchHaystack(dish: Dish, cook: CookPublic): string {
  return [dish.name.pt, dish.name.en, dish.description.pt, dish.description.en, cook.displayName].join("\n");
}
