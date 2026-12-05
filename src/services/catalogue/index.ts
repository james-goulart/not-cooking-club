import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { CatalogueAdapter } from "@/domain";
import { getSupabaseBrowserEnv } from "@/lib/env.public";
import { createSupabaseServiceClient } from "@/lib/supabase/service";
import { mockCatalogueAdapter } from "@/services/catalogue/mock-catalogue-adapter";
import { createSupabaseCatalogueAdapter } from "@/services/catalogue/supabase-catalogue-adapter";

export { mockCatalogueAdapter };

export function getCatalogueAdapter(): CatalogueAdapter {
  const env = getSupabaseBrowserEnv();
  if (!env) return mockCatalogueAdapter;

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
