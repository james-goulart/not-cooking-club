import type { FoodRequestSnapshot, FoodRequestStore } from "@/domain";

const requests = new Map<string, FoodRequestSnapshot>();

export const memoryFoodRequestStore: FoodRequestStore = {
  async save(snapshot) {
    requests.set(snapshot.id, snapshot);
  },
};

export function readMemoryFoodRequest(id: string): FoodRequestSnapshot | null {
  return requests.get(id) ?? null;
}

export function clearMemoryFoodRequests(): void {
  requests.clear();
}
