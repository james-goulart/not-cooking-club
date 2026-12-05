import type { CookPublic } from "@/domain/cook";
import type { Dish } from "@/domain/dish";

export interface CatalogueQuery {
  cookId?: string;
  availableOnly?: boolean;
}

export interface CatalogueAdapter {
  listCooks(): Promise<CookPublic[]>;
  getCook(cookId: string): Promise<CookPublic | null>;
  listDishes(query?: CatalogueQuery): Promise<Dish[]>;
  getDish(dishId: string): Promise<Dish | null>;
}
