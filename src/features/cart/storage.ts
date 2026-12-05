import { z } from "zod";
import { CART_STORAGE_KEY, MAX_CART_LINES, MAX_LINE_QUANTITY, type Cart } from "@/domain";
import { emptyCart } from "@/features/cart/plan";

const cartLineSchema = z.object({
  dishId: z.string().min(1),
  cookId: z.string().min(1),
  quantity: z.number().int().min(1).max(MAX_LINE_QUANTITY),
  name: z.object({
    pt: z.string(),
    en: z.string(),
  }),
  unitPriceCents: z.number().int().positive(),
});

const cartSchema = z.object({
  cookId: z.string().min(1).nullable(),
  lines: z.array(cartLineSchema).max(MAX_CART_LINES),
  updatedAt: z.string().min(1),
});

const EMPTY_AT = "1970-01-01T00:00:00.000Z";

export function emptyStoredCart(): Cart {
  return emptyCart(EMPTY_AT);
}

export function sanitizeStoredCart(value: unknown): Cart {
  const parsed = cartSchema.safeParse(value);
  if (!parsed.success) return emptyStoredCart();
  const cart = parsed.data;
  if (cart.lines.length === 0) {
    return cart.cookId === null ? cart : emptyStoredCart();
  }
  const cookId = cart.lines[0]?.cookId;
  if (!cookId || cart.cookId !== cookId) return emptyStoredCart();
  const seen = new Set<string>();
  for (const line of cart.lines) {
    if (line.cookId !== cookId || seen.has(line.dishId)) return emptyStoredCart();
    seen.add(line.dishId);
    const lineTotal = line.unitPriceCents * line.quantity;
    if (!Number.isSafeInteger(lineTotal)) return emptyStoredCart();
  }
  return cart;
}

export function readStoredCart(): Cart {
  if (typeof window === "undefined") return emptyStoredCart();
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return emptyStoredCart();
    return sanitizeStoredCart(JSON.parse(raw));
  } catch {
    return emptyStoredCart();
  }
}

export function writeStoredCart(cart: Cart): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    return true;
  } catch {
    return false;
  }
}
