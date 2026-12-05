import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies, headers } from "next/headers";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseBrowserEnv } from "@/lib/env.public";

export async function createSupabaseServerClient(): Promise<SupabaseClient | null> {
  const env = getSupabaseBrowserEnv();
  if (!env) return null;

  const cookieStore = await cookies();
  const headerStore = await headers();
  const secure = headerStore.get("x-forwarded-proto") === "https";
  return createServerClient(env.url, env.anonKey, {
    cookieOptions: {
      secure,
      sameSite: "lax",
    },
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const cookie of cookiesToSet) {
            cookieStore.set(cookie.name, cookie.value, cookie.options);
          }
        } catch {
          // Server Components cannot always write cookies. The auth callback route can.
        }
      },
    },
  });
}
