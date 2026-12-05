import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { CatalogueAdapter } from "@/domain";
import { getSupabaseBrowserEnv } from "@/lib/env.public";
import { createSupabaseServiceClient } from "@/lib/supabase/service";
import { catalogueSource } from "@/services/catalogue/catalogue-source";
import { mockCatalogueAdapter } from "@/services/catalogue/mock-catalogue-adapter";
import { createSupabaseCatalogueAdapter } from "@/services/catalogue/supabase-catalogue-adapter";

export { catalogueSource } from "@/services/catalogue/catalogue-source";
export { mockCatalogueAdapter };

export const emptyCatalogueAdapter: CatalogueAdapter = {
  async listCooks() {
    return [];
  },
  async getCook() {
    return null;
  },
  async listDishes() {
    return [];
  },
  async getDish() {
    return null;
  },
};

export function isLiveCatalogueConfigured(): boolean {
  return catalogueSource({
    hasPublicSupabase: Boolean(getSupabaseBrowserEnv()),
    appEnv: process.env.APP_ENV,
  }) === "live";
}

export function getCatalogueAdapter(): CatalogueAdapter {
  const env = getSupabaseBrowserEnv();
  const source = catalogueSource({
    hasPublicSupabase: Boolean(env),
    appEnv: process.env.APP_ENV,
  });
  if (source === "empty") return emptyCatalogueAdapter;
  if (!env || source === "mock") return mockCatalogueAdapter;

  const anon = createClient(env.url, env.anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
  return createSupabaseCatalogueAdapter({
    anon,
    service: createSupabaseServiceClient(),
  });
}
