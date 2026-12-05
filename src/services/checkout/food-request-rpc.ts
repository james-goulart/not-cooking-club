import type { SupabaseClient } from "@supabase/supabase-js";
import type { FoodRequestSnapshot, FoodRequestStore } from "@/domain";
import { CheckoutCommitError } from "@/services/checkout/commit-error";
import { assertFoodRequestPersisted } from "@/services/checkout/persistence-result";
import { isIdempotentRequestId } from "@/services/checkout/request-id";

const CUSTOMER_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function createSupabaseFoodRequestStore(client: SupabaseClient): FoodRequestStore {
  return {
    async save(snapshot: FoodRequestSnapshot) {
      if (!CUSTOMER_UUID.test(snapshot.customerId)) {
        throw new CheckoutCommitError("validation", "The customer id is not a valid account.");
      }

      const idempotencyKey = isIdempotentRequestId(snapshot.id) ? snapshot.id : null;
      const { data, error } = await client.rpc("create_food_request", {
        p_id: snapshot.id,
        p_customer_id: snapshot.customerId,
        p_cook_id: snapshot.cookId,
        p_locale: snapshot.locale,
        p_note: snapshot.note,
        p_idempotency_key: idempotencyKey,
        p_lines: snapshot.lines.map((line) => ({
          dishId: line.dishId,
          quantity: line.quantity,
          unitPriceCents: line.unitPriceCents,
        })),
      });

      if (error) {
        throw new CheckoutCommitError("persistence_unavailable", "The request could not be saved.");
      }
      assertFoodRequestPersisted(data, snapshot.id);
    },
  };
}
