import {
  assertCents,
  createFoodRequestBodySchema,
  lineTotalCents,
  type CartLine,
  type CheckoutErrorBody,
  type CheckoutErrorCode,
  type CreateFoodRequestBody,
  type CreateFoodRequestResponse,
  type PriceChange,
} from "@/domain";

const CHECKOUT_ERROR_CODES = new Set<CheckoutErrorCode>([
  "validation",
  "unauthenticated",
  "unavailable",
  "mixed_cooks",
  "price_changed",
  "cook_unreachable",
  "orders_closed",
  "persistence_unavailable",
]);

export interface PricedCartLine {
  line: CartLine;
  unitPriceCents: number;
  lineTotalCents: number;
}

export function priceCartLines(lines: CartLine[], overrides: Readonly<Record<string, number>>): PricedCartLine[] {
  return lines.map((line) => {
    const override = overrides[line.dishId];
    const unitPriceCents = typeof override === "number" ? override : line.unitPriceCents;
    return {
      line,
      unitPriceCents,
      lineTotalCents: lineTotalCents(unitPriceCents, line.quantity),
    };
  });
}

export function foodSubtotalCents(priced: PricedCartLine[]): number {
  return priced.reduce((sum, line) => assertCents(sum + line.lineTotalCents), 0);
}

export function buildFoodRequestBody(input: {
  locale: CreateFoodRequestBody["locale"];
  note: string;
  priced: PricedCartLine[];
}): CreateFoodRequestBody {
  const note = input.note.trim();
  return {
    locale: input.locale,
    ...(note ? { note } : {}),
    lines: input.priced.map((priced) => ({
      dishId: priced.line.dishId,
      quantity: priced.line.quantity,
      expectedUnitPriceCents: priced.unitPriceCents,
    })),
  };
}

export function parseFoodRequestBody(body: CreateFoodRequestBody): CreateFoodRequestBody | null {
  const parsed = createFoodRequestBodySchema.safeParse(body);
  if (!parsed.success) return null;
  const ids = new Set(parsed.data.lines.map((line) => line.dishId));
  if (ids.size !== parsed.data.lines.length) return null;
  return parsed.data;
}

export function isFoodRequestResponse(value: unknown): value is CreateFoodRequestResponse {
  if (!value || typeof value !== "object") return false;
  const record = value as Partial<CreateFoodRequestResponse>;
  return (
    record.status === "submitted" &&
    typeof record.requestId === "string" &&
    record.requestId.length > 0 &&
    typeof record.cookId === "string" &&
    typeof record.whatsappUrl === "string" &&
    typeof record.totalCents === "number"
  );
}

export interface ParsedCheckoutFailure {
  code: CheckoutErrorCode;
  dishIds: string[];
  priceChanges: PriceChange[];
}

function isPriceChange(value: unknown): value is PriceChange {
  if (!value || typeof value !== "object") return false;
  const record = value as Partial<PriceChange>;
  return (
    typeof record.dishId === "string" &&
    Number.isSafeInteger(record.expectedUnitPriceCents) &&
    Number.isSafeInteger(record.currentUnitPriceCents) &&
    (record.expectedUnitPriceCents ?? 0) > 0 &&
    (record.currentUnitPriceCents ?? 0) > 0
  );
}

export function parseCheckoutFailure(value: unknown): ParsedCheckoutFailure | null {
  if (!value || typeof value !== "object" || !("error" in value)) return null;
  const error = (value as { error?: Partial<CheckoutErrorBody> }).error;
  if (!error?.code || !CHECKOUT_ERROR_CODES.has(error.code)) return null;
  const dishIds = Array.isArray(error.dishIds) ? error.dishIds.filter((id): id is string => typeof id === "string") : [];
  const priceChanges = Array.isArray(error.priceChanges) ? error.priceChanges.filter(isPriceChange) : [];
  return { code: error.code, dishIds, priceChanges };
}

export function lineKey(lines: CartLine[]): string {
  return lines
    .map((line) => `${line.dishId}:${line.quantity}`)
    .sort()
    .join("|");
}
