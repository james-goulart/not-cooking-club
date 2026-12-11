import { z } from "zod";
import { MAX_CART_LINES, MAX_LINE_QUANTITY, type Cart, type CartLine } from "@/domain";
import { sanitizeStoredCart } from "@/features/cart/storage";
import { getPublicCatalogueAdapter } from "@/services/catalogue/browser";

const MAX_TOKEN_LENGTH = 1500;

const packedSchema = z.object({
  cookId: z.string().min(1),
  lines: z
    .array(
      z.object({
        dishId: z.string().min(1),
        quantity: z.number().int().min(1).max(MAX_LINE_QUANTITY),
        unitPriceCents: z.number().int().positive(),
      }),
    )
    .min(1)
    .max(MAX_CART_LINES),
});

export type PackedCart = z.infer<typeof packedSchema>;

function toBase64Url(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

function fromBase64Url(value: string): string {
  const padded = value.replaceAll("-", "+").replaceAll("_", "/") + "===".slice((value.length + 3) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function encodeCartForLink(cart: Cart): string | null {
  const sanitized = sanitizeStoredCart(cart);
  if (!sanitized.cookId || sanitized.lines.length === 0) return null;
  const packed: PackedCart = {
    cookId: sanitized.cookId,
    lines: sanitized.lines.map((line) => ({
      dishId: line.dishId,
      quantity: line.quantity,
      unitPriceCents: line.unitPriceCents,
    })),
  };
  const token = toBase64Url(JSON.stringify(packed));
  return token.length <= MAX_TOKEN_LENGTH ? token : null;
}

export function decodeCartLink(token: string): PackedCart | null {
  if (!token || token.length > MAX_TOKEN_LENGTH) return null;
  try {
    const parsed = packedSchema.safeParse(JSON.parse(fromBase64Url(token)));
    if (!parsed.success) return null;
    const seen = new Set<string>();
    for (const line of parsed.data.lines) {
      if (seen.has(line.dishId)) return null;
      seen.add(line.dishId);
      if (!Number.isSafeInteger(line.unitPriceCents * line.quantity)) return null;
    }
    return parsed.data;
  } catch {
    return null;
  }
}

export async function cartFromLink(token: string): Promise<Cart | null> {
  const packed = decodeCartLink(token);
  if (!packed) return null;
  const adapter = getPublicCatalogueAdapter();
  const dishes = await Promise.all(packed.lines.map((line) => adapter.getDish(line.dishId).catch(() => null)));
  const lines: CartLine[] = packed.lines.map((line, index) => {
    const dish = dishes[index];
    const name = dish && dish.cookId === packed.cookId ? dish.name : { pt: line.dishId, en: line.dishId };
    return {
      dishId: line.dishId,
      cookId: packed.cookId,
      quantity: line.quantity,
      name,
      unitPriceCents: line.unitPriceCents,
    };
  });
  const cart = sanitizeStoredCart({
    cookId: packed.cookId,
    lines,
    updatedAt: new Date().toISOString(),
  });
  return cart.lines.length > 0 ? cart : null;
}
