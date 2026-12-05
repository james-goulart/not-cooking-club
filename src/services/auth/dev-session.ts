import { DEV_AUTH_HEADER_VALUE, DEV_AUTH_USER, type AuthUser } from "@/domain";

export function isAuthStubEnabled(env: NodeJS.ProcessEnv = process.env): boolean {
  return (
    env.E2E_AUTH_STUB === "1" &&
    env.NODE_ENV !== "production" &&
    env.APP_ENV !== "production" &&
    env.APP_ENV !== "staging"
  );
}

export function resolveStubUser(headerValue: string | null): AuthUser | null {
  if (headerValue !== DEV_AUTH_HEADER_VALUE) return null;
  return DEV_AUTH_USER;
}
