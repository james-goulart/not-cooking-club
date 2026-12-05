import type { AddDishResult, Cart, CartLine, Dish } from "@/domain";
import { MAX_CART_LINES, MAX_LINE_QUANTITY, assertCents, lineTotalCents } from "@/domain";

export function emptyCart(now: string): Cart {
  return { cookId: null, lines: [], updatedAt: now };
}

export function clampQuantity(quantity: number): number {
  if (!Number.isInteger(quantity)) return 1;
  return Math.min(MAX_LINE_QUANTITY, Math.max(1, quantity));
}

export function cartTotalQuantity(cart: Cart): number {
  return cart.lines.reduce((sum, line) => sum + line.quantity, 0);
}

export function cartTotalCents(cart: Cart): number {
  return cart.lines.reduce((sum, line) => assertCents(sum + lineTotalCents(line.unitPriceCents, line.quantity)), 0);
}

export function planAdd(
  cart: Cart,
  dish: Dish,
  quantity: number,
  now: string,
): { cart: Cart; result: AddDishResult } {
  if (!dish.available || !Number.isSafeInteger(dish.priceCents) || dish.priceCents < 1) {
    return { cart, result: { status: "unavailable", dishId: dish.id } };
  }

  const qty = clampQuantity(quantity);
  if (cart.cookId && cart.lines.length > 0 && cart.cookId !== dish.cookId) {
    return {
      cart,
      result: {
        status: "confirmation_required",
        currentCookId: cart.cookId,
        incomingCookId: dish.cookId,
      },
    };
  }

  const exists = cart.lines.some((line) => line.dishId === dish.id);
  if (!exists && cart.lines.length >= MAX_CART_LINES) {
    return { cart, result: { status: "cart_full", maxLines: MAX_CART_LINES } };
  }

  return { cart: upsertLine(cart, dish, qty, now), result: { status: "added" } };
}

export function replaceWithDish(dish: Dish, quantity: number, now: string): Cart {
  return upsertLine(emptyCart(now), dish, clampQuantity(quantity), now);
}

export function setLineQuantity(cart: Cart, dishId: string, quantity: number, now: string): Cart {
  if (!Number.isInteger(quantity) || quantity <= 0) return removeLine(cart, dishId, now);
  const lines = cart.lines.map((line) =>
    line.dishId === dishId ? { ...line, quantity: clampQuantity(quantity) } : line,
  );
  return { ...cart, lines, updatedAt: now };
}

export function removeLine(cart: Cart, dishId: string, now: string): Cart {
  const lines = cart.lines.filter((line) => line.dishId !== dishId);
  return {
    cookId: lines.length === 0 ? null : cart.cookId,
    lines,
    updatedAt: now,
  };
}

function upsertLine(cart: Cart, dish: Dish, quantity: number, now: string): Cart {
  const existing = cart.lines.find((line) => line.dishId === dish.id);
  const lines: CartLine[] = existing
    ? cart.lines.map((line) =>
        line.dishId === dish.id
          ? {
              ...line,
              quantity: clampQuantity(line.quantity + quantity),
              unitPriceCents: dish.priceCents,
              name: dish.name,
            }
          : line,
      )
    : [
        ...cart.lines,
        {
          dishId: dish.id,
          cookId: dish.cookId,
          quantity,
          name: dish.name,
          unitPriceCents: dish.priceCents,
        },
      ];

  return { cookId: dish.cookId, lines, updatedAt: now };
}
