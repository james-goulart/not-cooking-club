import "server-only";
import { DEV_AUTH_HEADER, type AuthUser } from "@/domain";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isAuthStubEnabled } from "@/services/auth/dev-session";
import { resolveRequestIdentity, shouldClearAuthSession } from "@/services/auth/identity";
import { toAuthUser } from "@/services/auth/map-user";

/**
 * Server identity for `/api/auth/session` and `POST /api/requests`.
 * `getUser()` checks the token with Supabase Auth. `getSession()` is not used.
 * This route is also the session-refresh point: a valid refresh token is
 * rotated here and written by the shared server client.
 */
export async function getRequestSession(request: Request) {
  return resolveRequestIdentity({
    stubEnabled: isAuthStubEnabled(),
    devHeader: request.headers.get(DEV_AUTH_HEADER),
    verifiedUser: await readVerifiedUser(),
  });
}

async function readVerifiedUser(): Promise<AuthUser | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    if (shouldClearAuthSession(error)) {
      await supabase.auth.signOut({ scope: "local" }).catch(() => undefined);
    }
    return null;
  }
  return toAuthUser(data.user);
}
