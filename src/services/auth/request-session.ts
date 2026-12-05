import "server-only";
import { DEV_AUTH_HEADER, type AuthSessionResponse } from "@/domain";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isAuthStubEnabled, resolveStubUser } from "@/services/auth/dev-session";
import { toAuthUser } from "@/services/auth/map-user";

export async function getRequestSession(request: Request): Promise<AuthSessionResponse> {
  if (isAuthStubEnabled()) {
    const stub = resolveStubUser(request.headers.get(DEV_AUTH_HEADER));
    if (stub) return { status: "authenticated", user: stub };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { status: "anonymous", user: null };

  const { data } = await supabase.auth.getUser();
  const user = data.user ? toAuthUser(data.user) : null;
  return user ? { status: "authenticated", user } : { status: "anonymous", user: null };
}
