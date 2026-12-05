import { CART_STORAGE_KEY, type Cart } from "@/domain";
import { emptyCart } from "@/features/cart/plan";
import { readStoredCart, writeStoredCart } from "@/features/cart/storage";

const CHANGE_EVENT = "ntec-cart-change";
const SERVER_CART: Cart = emptyCart("1970-01-01T00:00:00.000Z");

let snapshot: Cart = SERVER_CART;
let hydrated = false;

function ensureClientSnapshot(): Cart {
  if (!hydrated) {
    snapshot = readStoredCart();
    hydrated = true;
  }
  return snapshot;
}

export function subscribeCart(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => undefined;
  const onStorage = (event: StorageEvent) => {
    if (event.key !== null && event.key !== CART_STORAGE_KEY) return;
    snapshot = readStoredCart();
    hydrated = true;
    onStoreChange();
  };
  window.addEventListener(CHANGE_EVENT, onStoreChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onStoreChange);
    window.removeEventListener("storage", onStorage);
  };
}

export function getCartSnapshot(): Cart {
  return ensureClientSnapshot();
}

export function getServerCartSnapshot(): Cart {
  return SERVER_CART;
}

export function commitCart(next: Cart): void {
  snapshot = next;
  hydrated = true;
  writeStoredCart(next);
  if (typeof window !== "undefined") window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function resetCartStoreForTests(): void {
  snapshot = SERVER_CART;
  hydrated = false;
}
