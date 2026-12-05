import "server-only";
import type { FoodRequestStore } from "@/domain";
import { createSupabaseServiceClient } from "@/lib/supabase/service";
import { CheckoutCommitError } from "@/services/checkout/commit-error";
import { createSupabaseFoodRequestStore } from "@/services/checkout/food-request-rpc";

export const supabaseFoodRequestStore: FoodRequestStore = {
  async save(snapshot) {
    const client = createSupabaseServiceClient();
    if (!client) {
      throw new CheckoutCommitError("persistence_unavailable", "The request could not be saved.");
    }
    await createSupabaseFoodRequestStore(client).save(snapshot);
  },
};
