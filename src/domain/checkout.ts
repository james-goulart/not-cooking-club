import { z } from "zod";
import { MAX_CART_LINES, MAX_LINE_QUANTITY, MAX_REQUEST_NOTE_LENGTH } from "@/domain/limits";
import { LOCALES, type Locale, type LocalizedText } from "@/domain/locale";
import { CURRENCY, type CurrencyCode } from "@/domain/money";

export const createFoodRequestBodySchema = z.object({
  locale: z.enum(LOCALES),
  note: z.string().trim().max(MAX_REQUEST_NOTE_LENGTH).optional(),
  lines: z
    .array(
      z.object({
        dishId: z.string().trim().min(1),
        quantity: z.number().int().min(1).max(MAX_LINE_QUANTITY),
        expectedUnitPriceCents: z.number().int().positive(),
      }),
    )
    .min(1)
    .max(MAX_CART_LINES),
});

export type CreateFoodRequestBody = z.infer<typeof createFoodRequestBodySchema>;

export interface FoodRequestLineSnapshot {
  dishId: string;
  quantity: number;
  unitPriceCents: number;
  lineTotalCents: number;
  name: LocalizedText;
}

export interface FoodRequestSnapshot {
  id: string;
  customerId: string;
  cookId: string;
  locale: Locale;
  note: string | null;
  currency: CurrencyCode;
  totalCents: number;
  lines: FoodRequestLineSnapshot[];
  status: "submitted";
  createdAt: string;
  whatsappUrl: string;
}

export interface CreateFoodRequestResponse {
  requestId: string;
  status: "submitted";
  cookId: string;
  locale: Locale;
  currency: CurrencyCode;
  totalCents: number;
  lines: FoodRequestLineSnapshot[];
  whatsappUrl: string;
}

export interface PriceChange {
  dishId: string;
  expectedUnitPriceCents: number;
  currentUnitPriceCents: number;
}

export type CheckoutErrorCode =
  | "validation"
  | "unauthenticated"
  | "unavailable"
  | "mixed_cooks"
  | "price_changed"
  | "cook_unreachable"
  | "orders_closed"
  | "persistence_unavailable";

export interface CheckoutErrorBody {
  code: CheckoutErrorCode;
  message: string;
  dishIds?: string[];
  priceChanges?: PriceChange[];
}

export type CreateFoodRequestResult =
  | { ok: true; status: 201; body: CreateFoodRequestResponse }
  | { ok: false; status: number; body: { error: CheckoutErrorBody } };

export interface FoodRequestStore {
  save(snapshot: FoodRequestSnapshot): Promise<void>;
}

export const CHECKOUT_ERROR_STATUS: Record<CheckoutErrorCode, number> = {
  validation: 400,
  unauthenticated: 401,
  unavailable: 409,
  mixed_cooks: 409,
  price_changed: 409,
  cook_unreachable: 409,
  orders_closed: 409,
  persistence_unavailable: 503,
};

export function checkoutFailure(
  code: CheckoutErrorCode,
  message: string,
  details?: Pick<CheckoutErrorBody, "dishIds" | "priceChanges">,
): CreateFoodRequestResult {
  return {
    ok: false,
    status: CHECKOUT_ERROR_STATUS[code],
    body: { error: { code, message, ...details } },
  };
}

export function snapshotToResponse(snapshot: FoodRequestSnapshot): CreateFoodRequestResponse {
  return {
    requestId: snapshot.id,
    status: snapshot.status,
    cookId: snapshot.cookId,
    locale: snapshot.locale,
    currency: snapshot.currency,
    totalCents: snapshot.totalCents,
    lines: snapshot.lines,
    whatsappUrl: snapshot.whatsappUrl,
  };
}

export const FOOD_REQUEST_CURRENCY = CURRENCY;
