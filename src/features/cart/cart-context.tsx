"use client";

import { createContext, useCallback, useContext, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import type { AddDishResult, Cart, Dish, PendingCookReplacement } from "@/domain";
import { ConfirmDialog } from "@/components";
import { analytics } from "@/features/analytics";
import { cartMessages } from "@/features/cart/i18n";
import { cartTotalCents, clampQuantity, planAdd, removeLine, replaceWithDish, setLineQuantity } from "@/features/cart/plan";
import { commitCart, getCartSnapshot, getServerCartSnapshot, subscribeCart } from "@/features/cart/store";
import { useLocale } from "@/features/i18n";

export interface CartContextValue {
  cart: Cart;
  ready: boolean;
  totalCents: number;
  pendingReplacement: PendingCookReplacement | null;
  addDish: (dish: Dish, quantity?: number) => AddDishResult;
  confirmReplaceCook: () => void;
  cancelReplaceCook: () => void;
  updateQuantity: (dishId: string, quantity: number) => void;
  removeDish: (dishId: string) => void;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function subscribeReady(): () => void {
  return () => undefined;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { locale } = useLocale();
  const cart = useSyncExternalStore(subscribeCart, getCartSnapshot, getServerCartSnapshot);
  const ready = useSyncExternalStore(subscribeReady, () => true, () => false);
  const [pending, setPending] = useState<PendingCookReplacement | null>(null);
  const [pendingDish, setPendingDish] = useState<Dish | null>(null);

  const addDish = useCallback(
    (dish: Dish, quantity = 1): AddDishResult => {
      const normalized = clampQuantity(quantity);
      const decision = planAdd(cart, dish, normalized, new Date().toISOString());
      analytics.capture({
        name: "dish_add_attempted",
        properties: {
          dishId: dish.id,
          cookId: dish.cookId,
          quantity: normalized,
          result: decision.result.status,
        },
      });
      if (decision.result.status === "confirmation_required") {
        setPendingDish(dish);
        setPending({ dishId: dish.id, cookId: dish.cookId, quantity: normalized });
        return decision.result;
      }
      if (decision.result.status === "added") commitCart(decision.cart);
      return decision.result;
    },
    [cart],
  );

  const confirmReplaceCook = useCallback(() => {
    if (!pending || !pendingDish || !cart.cookId || !pendingDish.available) {
      setPending(null);
      setPendingDish(null);
      return;
    }
    const previousCookId = cart.cookId;
    commitCart(replaceWithDish(pendingDish, pending.quantity, new Date().toISOString()));
    setPending(null);
    setPendingDish(null);
    analytics.capture({
      name: "cart_cook_replace_confirmed",
      properties: { previousCookId, nextCookId: pendingDish.cookId },
    });
  }, [cart.cookId, pending, pendingDish]);

  const cancelReplaceCook = useCallback(() => {
    if (pending && cart.cookId) {
      analytics.capture({
        name: "cart_cook_replace_cancelled",
        properties: { currentCookId: cart.cookId, incomingCookId: pending.cookId },
      });
    }
    setPending(null);
    setPendingDish(null);
  }, [cart.cookId, pending]);

  const updateQuantity = useCallback(
    (dishId: string, quantity: number) => {
      const line = cart.lines.find((item) => item.dishId === dishId);
      if (!line) return;
      const nextQuantity = clampQuantity(quantity);
      commitCart(setLineQuantity(cart, dishId, quantity, new Date().toISOString()));
      analytics.capture({
        name: "cart_line_quantity_changed",
        properties: { dishId, cookId: line.cookId, quantity: quantity <= 0 ? 0 : nextQuantity },
      });
    },
    [cart],
  );

  const removeDish = useCallback(
    (dishId: string) => {
      const line = cart.lines.find((item) => item.dishId === dishId);
      if (!line) return;
      commitCart(removeLine(cart, dishId, new Date().toISOString()));
      analytics.capture({
        name: "cart_line_removed",
        properties: { dishId, cookId: line.cookId, quantity: line.quantity },
      });
    },
    [cart],
  );

  const clear = useCallback(() => {
    setPending(null);
    setPendingDish(null);
    commitCart({ cookId: null, lines: [], updatedAt: new Date().toISOString() });
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({
      cart,
      ready,
      totalCents: cartTotalCents(cart),
      pendingReplacement: pending,
      addDish,
      confirmReplaceCook,
      cancelReplaceCook,
      updateQuantity,
      removeDish,
      clear,
    }),
    [addDish, cancelReplaceCook, cart, clear, confirmReplaceCook, pending, ready, removeDish, updateQuantity],
  );

  const copy = cartMessages[locale];

  return (
    <CartContext.Provider value={value}>
      {children}
      <ConfirmDialog
        open={pending !== null}
        title={copy.replaceTitle ?? "Switch cook?"}
        description={copy.replaceBody ?? ""}
        confirmLabel={copy.confirm ?? "Replace"}
        cancelLabel={copy.cancel ?? "Cancel"}
        onConfirm={confirmReplaceCook}
        onCancel={cancelReplaceCook}
      />
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used within CartProvider.");
  return value;
}
