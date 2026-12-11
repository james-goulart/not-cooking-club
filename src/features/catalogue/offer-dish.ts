import type { AddDishResult, Dish } from "@/domain";
import { externalOrderFor } from "@/data/mock/holiday-menu";

export function offerDish(
  dish: Dish,
  addDish: (dish: Dish, quantity?: number) => AddDishResult,
): AddDishResult | null {
  if (!dish.available || externalOrderFor(dish.cookId)) return null;
  return addDish(dish);
}
