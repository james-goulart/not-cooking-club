import type { Locale } from "@/domain/locale";

export const CURRENCY = "EUR" as const;

export type CurrencyCode = typeof CURRENCY;

const currencyLocales: Record<Locale, string> = {
  pt: "pt-PT",
  en: "en-GB",
};

export function assertCents(value: number): number {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new Error("Monetary amounts must be non-negative integer cents.");
  }
  return value;
}

export function formatCents(cents: number, locale: Locale): string {
  assertCents(cents);
  return new Intl.NumberFormat(currencyLocales[locale], {
    style: "currency",
    currency: CURRENCY,
  }).format(cents / 100);
}

export function lineTotalCents(unitPriceCents: number, quantity: number): number {
  assertCents(unitPriceCents);
  if (!Number.isSafeInteger(quantity) || quantity < 1) {
    throw new Error("Quantity must be a positive integer.");
  }
  const total = unitPriceCents * quantity;
  return assertCents(total);
}
