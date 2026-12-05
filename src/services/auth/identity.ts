import type { AuthSessionResponse, AuthUser } from "@/domain";
import { isAuthStubEnabled, resolveStubUser } from "@/services/auth/dev-session";

const CLEAR_SESSION_CODES = new Set([
  "bad_jwt",
  "refresh_token_already_used",
  "refresh_token_not_found",
  "session_expired",
  "session_not_found",
  "user_not_found",
]);

export function shouldClearAuthSession(
  error: { code?: string; name?: string; status?: number } | null,
): boolean {
  if (!error || error.name === "AuthSessionMissingError") return false;
  if (error.code && CLEAR_SESSION_CODES.has(error.code)) return true;
  return error.status === 401 || error.status === 403;
}

/**
 * The stub never overrides a Supabase-verified user. A verified user is the
 * result of `getUser()`, not a token decoded in the UI.
 */
export function resolveRequestIdentity(input: {
  stubEnabled: boolean;
  devHeader: string | null;
  verifiedUser: AuthUser | null;
}): AuthSessionResponse {
  if (input.verifiedUser) return { status: "authenticated", user: input.verifiedUser };
  if (input.stubEnabled) {
    const stub = resolveStubUser(input.devHeader);
    if (stub) return { status: "authenticated", user: stub };
  }
  return { status: "anonymous", user: null };
}

export function identityForEnv(
  env: NodeJS.ProcessEnv,
  devHeader: string | null,
  verifiedUser: AuthUser | null,
): AuthSessionResponse {
  return resolveRequestIdentity({
    stubEnabled: isAuthStubEnabled(env),
    devHeader,
    verifiedUser,
  });
}
