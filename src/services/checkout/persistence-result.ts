import type { PriceChange } from "@/domain";
import { CheckoutCommitError } from "@/services/checkout/commit-error";

function asRecord(payload: unknown): Record<string, unknown> | null {
  if (typeof payload === "string") {
    try {
      return asRecord(JSON.parse(payload) as unknown);
    } catch {
      return null;
    }
  }
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return null;
  return payload as Record<string, unknown>;
}

function integerCents(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value);
}

function priceChanges(value: unknown): PriceChange[] | null {
  if (!Array.isArray(value) || value.length === 0) return null;
  const changes: PriceChange[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") return null;
    const record = item as Partial<PriceChange>;
    if (
      typeof record.dishId !== "string" ||
      !integerCents(record.expectedUnitPriceCents) ||
      !integerCents(record.currentUnitPriceCents)
    ) {
      return null;
    }
    changes.push({
      dishId: record.dishId,
      expectedUnitPriceCents: record.expectedUnitPriceCents,
      currentUnitPriceCents: record.currentUnitPriceCents,
    });
  }
  return changes;
}

function dishIds(value: unknown): string[] | null {
  if (!Array.isArray(value) || value.some((item) => typeof item !== "string" || item.length === 0)) return null;
  return value as string[];
}

export function assertFoodRequestPersisted(payload: unknown, requestId: string): void {
  const record = asRecord(payload);
  if (!record) {
    throw new CheckoutCommitError("persistence_unavailable", "The request could not be saved.");
  }

  if (record.ok === true) {
    if (record.id !== undefined && record.id !== requestId) {
      throw new CheckoutCommitError("persistence_unavailable", "The request could not be saved.");
    }
    return;
  }

  if (record.code === "price_changed") {
    const changes = priceChanges(record.priceChanges);
    if (!changes) {
      throw new CheckoutCommitError("persistence_unavailable", "The request could not be saved.");
    }
    throw new CheckoutCommitError("price_changed", "Some prices changed. Review the cart and try again.", {
      priceChanges: changes,
    });
  }

  if (record.code === "unavailable") {
    const ids = dishIds(record.dishIds) ?? [];
    throw new CheckoutCommitError("unavailable", "Some dishes are no longer available.", { dishIds: ids });
  }

  if (record.code === "mixed_cooks") {
    throw new CheckoutCommitError("mixed_cooks", "A request can only include dishes from one cook.");
  }

  if (record.code === "idempotency_conflict") {
    throw new CheckoutCommitError(
      "validation",
      "This idempotency key was already used for a different request.",
    );
  }

  if (record.code === "rate_limited") {
    throw new CheckoutCommitError("validation", "Too many requests were prepared. Try again later.");
  }

  if (record.code === "validation") {
    throw new CheckoutCommitError("validation", "The request body is invalid.");
  }

  throw new CheckoutCommitError("persistence_unavailable", "The request could not be saved.");
}
