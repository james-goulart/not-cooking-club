import { safeReturnPath } from "@/services/auth/return-path";

export type AuthRedirectStatus = "cancelled" | "failed" | "missing_code";

export type OAuthCallbackPlan =
  | { type: "not_configured" }
  | { type: "redirect"; path: string }
  | { type: "exchange"; code: string; successPath: string; failurePath: string };

const AUTH_STATUSES = new Set<AuthRedirectStatus>(["cancelled", "failed", "missing_code"]);

export function authNoticeCode(value: string | null): AuthRedirectStatus | null {
  if (value === "cancelled" || value === "failed" || value === "missing_code") return value;
  return null;
}

export function planOAuthCallback(input: {
  configured: boolean;
  code: string | null;
  error: string | null;
  next: string | null;
}): OAuthCallbackPlan {
  const successPath = safeReturnPath(input.next);
  if (!input.configured) return { type: "not_configured" };

  const code = input.code?.trim() ?? "";
  if (!code || code.length > 2048 || /[\s\\]/.test(code)) {
    return { type: "redirect", path: withAuthStatus(successPath, missingCodeStatus(input.error)) };
  }

  return {
    type: "exchange",
    code,
    successPath,
    failurePath: withAuthStatus(successPath, "failed"),
  };
}

export function withAuthStatus(path: string, status: AuthRedirectStatus): string {
  if (!AUTH_STATUSES.has(status)) return safeReturnPath(path);
  const url = new URL(safeReturnPath(path), "https://ntec.invalid");
  url.searchParams.set("auth", status);
  return `${url.pathname}${url.search}${url.hash}`;
}

export function callbackRedirectUrl(origin: string, path: string): string {
  const base = new URL(origin);
  const target = new URL(safeReturnPath(path), base.origin);
  if (target.origin !== base.origin || (target.protocol !== "http:" && target.protocol !== "https:")) {
    return new URL("/checkout", base.origin).toString();
  }
  return target.toString();
}

function missingCodeStatus(error: string | null): AuthRedirectStatus {
  if (error === "access_denied") return "cancelled";
  if (error) return "failed";
  return "missing_code";
}
