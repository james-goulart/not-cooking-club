"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseBrowserEnv } from "@/lib/env.public";

let browserClient: SupabaseClient | null | undefined;

export function createSupabaseBrowserClient(): SupabaseClient | null {
  if (browserClient !== undefined) return browserClient;
  const env = getSupabaseBrowserEnv();
  browserClient = env
    ? createBrowserClient(env.url, env.anonKey, {
        cookieOptions: {
          secure: window.location.protocol === "https:",
          sameSite: "lax",
        },
      })
    : null;
  return browserClient;
}
