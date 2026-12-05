import "server-only";
import type { FoodRequestStore } from "@/domain";

export const supabaseFoodRequestStore: FoodRequestStore = {
  async save() {
    throw new Error(
      "Supabase food-request persistence is not implemented. The checkout agent owns src/services/checkout/supabase-food-request-store.ts.",
    );
  },
};
