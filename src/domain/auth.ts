export interface AuthUser {
  id: string;
  email: string;
  displayName: string | null;
  avatarUrl: string | null;
}

export type AuthStatus = "loading" | "anonymous" | "authenticated";

export interface AuthState {
  status: AuthStatus;
  user: AuthUser | null;
}

export interface AuthSessionResponse {
  status: "anonymous" | "authenticated";
  user: AuthUser | null;
}

export interface AuthApi {
  state: AuthState;
  signInWithGoogle(redirectPath: string): Promise<void>;
  signInWithEmail(email: string, redirectPath: string, cartToken: string | null): Promise<void>;
  signOut(): Promise<void>;
}

export class EmailSignInError extends Error {
  readonly code: "invalid_email" | "not_authorized" | "rate_limited" | "failed";

  constructor(code: EmailSignInError["code"]) {
    super(code);
    this.name = "EmailSignInError";
    this.code = code;
  }
}

export class AuthNotConfiguredError extends Error {
  constructor() {
    super("Google sign-in is not configured in this environment.");
    this.name = "AuthNotConfiguredError";
  }
}

export const DEV_AUTH_HEADER = "x-ntec-dev-user";
export const DEV_AUTH_HEADER_VALUE = "e2e";

export const DEV_AUTH_USER: AuthUser = {
  id: "usr_e2e_customer",
  email: "e2e.customer@example.com",
  displayName: "E2E Customer",
  avatarUrl: null,
};
