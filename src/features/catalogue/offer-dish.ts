import type { AddDishResult, Dish } from "@/domain";

export function offerDish(
  dish: Dish,
  addDish: (dish: Dish, quantity?: number) => AddDishResult,
): AddDishResult | null {
  if (!dish.available) return null;
  return addDish(dish);
}
