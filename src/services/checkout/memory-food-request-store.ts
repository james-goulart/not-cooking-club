import type { FoodRequestLineSnapshot, FoodRequestSnapshot, FoodRequestStore } from "@/domain";
import { CheckoutCommitError } from "@/services/checkout/commit-error";

const requests = new Map<string, FoodRequestSnapshot>();

function lineKey(line: FoodRequestLineSnapshot): string {
  return `${line.dishId}:${line.quantity}:${line.unitPriceCents}`;
}

function sameSnapshot(left: FoodRequestSnapshot, right: FoodRequestSnapshot): boolean {
  const leftLines = left.lines.map(lineKey).sort().join(",");
  const rightLines = right.lines.map(lineKey).sort().join(",");
  return (
    left.customerId === right.customerId &&
    left.cookId === right.cookId &&
    left.locale === right.locale &&
    left.note === right.note &&
    left.currency === right.currency &&
    left.totalCents === right.totalCents &&
    leftLines === rightLines
  );
}

export const memoryFoodRequestStore: FoodRequestStore = {
  async save(snapshot) {
    const existing = requests.get(snapshot.id);
    if (!existing) {
      requests.set(snapshot.id, snapshot);
      return;
    }
    if (sameSnapshot(existing, snapshot)) return;
    throw new CheckoutCommitError("validation", "This idempotency key was already used for a different request.");
  },
};

export function readMemoryFoodRequest(id: string): FoodRequestSnapshot | null {
  return requests.get(id) ?? null;
}

export function clearMemoryFoodRequests(): void {
  requests.clear();
}
