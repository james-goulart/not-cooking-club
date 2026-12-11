"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import type { AddDishResult, Cart, Dish, PendingCookReplacement } from "@/domain";
import { ConfirmDialog } from "@/components";
import { captureCartEvent } from "@/features/cart/capture";
import { cartMessages } from "@/features/cart/i18n";
import { cartTotalCents, clampQuantity, planAdd, removeLine, replaceWithDish, setLineQuantity } from "@/features/cart/plan";
import { cartFromLink } from "@/features/cart/link";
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

  useEffect(() => {
    const token = new URL(window.location.href).searchParams.get("cart");
    if (!token) return;
    let cancelled = false;
    void cartFromLink(token)
      .then((restored) => {
        if (cancelled) return;
        if (restored) commitCart(restored);
        const current = new URL(window.location.href);
        if (current.searchParams.get("cart") !== token) return;
        current.searchParams.delete("cart");
        window.history.replaceState(window.history.state, "", `${current.pathname}${current.search}${current.hash}`);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  const addDish = useCallback((dish: Dish, quantity = 1): AddDishResult => {
    const current = getCartSnapshot();
    const normalized = clampQuantity(quantity);
    const decision = planAdd(current, dish, normalized, new Date().toISOString());
    captureCartEvent({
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
  }, []);

  const confirmReplaceCook = useCallback(() => {
    const current = getCartSnapshot();
    if (!pending || !pendingDish || !current.cookId || !pendingDish.available) {
      setPending(null);
      setPendingDish(null);
      return;
    }
    const previousCookId = current.cookId;
    const nextCookId = pendingDish.cookId;
    commitCart(replaceWithDish(pendingDish, pending.quantity, new Date().toISOString()));
    setPending(null);
    setPendingDish(null);
    captureCartEvent({
      name: "cart_cook_replace_confirmed",
      properties: { previousCookId, nextCookId },
    });
  }, [pending, pendingDish]);

  const cancelReplaceCook = useCallback(() => {
    const current = getCartSnapshot();
    if (pending && current.cookId) {
      captureCartEvent({
        name: "cart_cook_replace_cancelled",
        properties: { currentCookId: current.cookId, incomingCookId: pending.cookId },
      });
    }
    setPending(null);
    setPendingDish(null);
  }, [pending]);

  const updateQuantity = useCallback((dishId: string, quantity: number) => {
    const current = getCartSnapshot();
    commitCart(setLineQuantity(current, dishId, quantity, new Date().toISOString()));
  }, []);

  const removeDish = useCallback((dishId: string) => {
    const current = getCartSnapshot();
    commitCart(removeLine(current, dishId, new Date().toISOString()));
  }, []);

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
