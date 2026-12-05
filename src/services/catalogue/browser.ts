import { createClient } from "@supabase/supabase-js";
import type { CatalogueAdapter } from "@/domain";
import { getSupabaseBrowserEnv } from "@/lib/env.public";
import { catalogueSource } from "@/services/catalogue/catalogue-source";
import { mockCatalogueAdapter } from "@/services/catalogue/mock-catalogue-adapter";
import { createSupabaseCatalogueAdapter } from "@/services/catalogue/supabase-catalogue-adapter";

const emptyCatalogueAdapter: CatalogueAdapter = {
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

let cached: CatalogueAdapter | undefined;

export function getPublicCatalogueAdapter(): CatalogueAdapter {
  if (cached) return cached;
  const env = getSupabaseBrowserEnv();
  const source = catalogueSource({
    hasPublicSupabase: Boolean(env),
    appEnv: process.env.APP_ENV,
  });
  if (source === "empty" || !env) {
    cached = source === "mock" ? mockCatalogueAdapter : emptyCatalogueAdapter;
    return cached;
  }
  cached = createSupabaseCatalogueAdapter({
    anon: createClient(env.url, env.anonKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    }),
    service: null,
  });
  return cached;
}
