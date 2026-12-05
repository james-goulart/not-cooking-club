import type { CatalogueAdapter, CatalogueQuery } from "@/domain";
import { MOCK_COOKS } from "@/data/mock/cooks";
import { MOCK_DISHES } from "@/data/mock/dishes";

function clone<T>(value: T): T {
  return structuredClone(value);
}

export const mockCatalogueAdapter: CatalogueAdapter = {
  async listCooks() {
    return MOCK_COOKS.filter((cook) => cook.active).map((cook) => clone(cook));
  },
  async getCook(cookId) {
    const cook = MOCK_COOKS.find((item) => item.id === cookId) ?? null;
    return cook ? clone(cook) : null;
  },
  async listDishes(query?: CatalogueQuery) {
    const activeCookIds = new Set(MOCK_COOKS.filter((cook) => cook.active).map((cook) => cook.id));
    return MOCK_DISHES.filter((dish) => {
      if (query?.cookId && dish.cookId !== query.cookId) return false;
      if (query?.availableOnly && (!dish.available || !activeCookIds.has(dish.cookId))) return false;
      return true;
    }).map((dish) => clone(dish));
  },
  async getDish(dishId) {
    const dish = MOCK_DISHES.find((item) => item.id === dishId) ?? null;
    return dish ? clone(dish) : null;
  },
};

export function getCatalogueAdapter(): CatalogueAdapter {
  return mockCatalogueAdapter;
}
