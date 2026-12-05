import "server-only";
import type { FoodRequestStore } from "@/domain";
import { hasSupabaseServiceRole } from "@/lib/env.server";
import { memoryFoodRequestStore } from "@/services/checkout/memory-food-request-store";
import { supabaseFoodRequestStore } from "@/services/checkout/supabase-food-request-store";

export function getFoodRequestStore(): FoodRequestStore {
  if (hasSupabaseServiceRole()) return supabaseFoodRequestStore;
  if (process.env.NODE_ENV !== "production") return memoryFoodRequestStore;
  return {
    async save() {
      throw new Error("Supabase service role is required to store food requests in production.");
    },
  };
}
