import { z } from "zod";
import { CART_STORAGE_KEY, type Cart } from "@/domain";
import { emptyCart } from "@/features/cart/plan";

const cartLineSchema = z.object({
  dishId: z.string().min(1),
  cookId: z.string().min(1),
  quantity: z.number().int().positive(),
  name: z.object({
    pt: z.string(),
    en: z.string(),
  }),
  unitPriceCents: z.number().int().nonnegative(),
});

const cartSchema = z.object({
  cookId: z.string().min(1).nullable(),
  lines: z.array(cartLineSchema),
  updatedAt: z.string().min(1),
});

export function readStoredCart(): Cart {
  if (typeof window === "undefined") return emptyCart(new Date(0).toISOString());
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return emptyCart(new Date(0).toISOString());
    const parsed = cartSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) return emptyCart(new Date(0).toISOString());
    return parsed.data;
  } catch {
    return emptyCart(new Date(0).toISOString());
  }
}

export function writeStoredCart(cart: Cart): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}
