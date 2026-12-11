"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { AuthApi, AuthSessionResponse, AuthState } from "@/domain";
import { AuthNotConfiguredError, EmailSignInError } from "@/domain";
import { analytics } from "@/features/analytics";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { AuthRedirectNotice } from "@/features/auth/auth-redirect-notice";
import { AUTH_COMPLETED_STORAGE_KEY, nextAuthCompletion } from "@/services/auth/completion";
import { parseAuthUser } from "@/services/auth/map-user";
import { safeReturnPath } from "@/services/auth/return-path";
import { canonicalSignInEmail, retryEmailSignInForExistingAccount } from "@/services/auth/sign-in-email";

const AuthContext = createContext<AuthApi | null>(null);

async function readSessionResponse(): Promise<AuthSessionResponse> {
  const response = await fetch("/api/auth/session", {
    cache: "no-store",
    credentials: "same-origin",
  });
  if (!response.ok) return { status: "anonymous", user: null };
  const body: unknown = await response.json();
  if (!body || typeof body !== "object") return { status: "anonymous", user: null };
  const record = body as Partial<AuthSessionResponse>;
  const user = parseAuthUser(record.user);
  if (record.status === "authenticated" && user) return { status: "authenticated", user };
  return { status: "anonymous", user: null };
}

function readStoredUserId(): string | null {
  try {
    return window.sessionStorage.getItem(AUTH_COMPLETED_STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeStoredUserId(value: string | null) {
  try {
    if (value) window.sessionStorage.setItem(AUTH_COMPLETED_STORAGE_KEY, value);
    else window.sessionStorage.removeItem(AUTH_COMPLETED_STORAGE_KEY);
  } catch {
    // Private browsing can block storage. A later successful load records the event.
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: "loading", user: null });

  useEffect(() => {
    let active = true;
    const supabase = createSupabaseBrowserClient();
    const userId = { current: null as string | null };

    async function refresh() {
      try {
        const session = await readSessionResponse();
        if (!active) return;
        const completion = nextAuthCompletion(readStoredUserId(), session.user?.id ?? null);
        if (completion.capture && session.user) {
          analytics.capture({ name: "auth_completed", properties: { userId: session.user.id } });
        }
        writeStoredUserId(completion.storedUserId);
        userId.current = session.user?.id ?? null;
        setState(
          session.user
            ? { status: "authenticated", user: session.user }
            : { status: "anonymous", user: null },
        );
      } catch {
        if (active) setState({ status: "anonymous", user: null });
      }
    }

    const subscription = supabase?.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === "SIGNED_OUT") {
        userId.current = null;
        writeStoredUserId(null);
        setState({ status: "anonymous", user: null });
        return;
      }
      if (event !== "SIGNED_IN" && event !== "USER_UPDATED") return;
      const nextId = session?.user?.id ?? null;
      if (nextId && nextId !== userId.current) void refresh();
    });

    function onVisible() {
      if (document.visibilityState === "visible") void refresh();
    }

    document.addEventListener("visibilitychange", onVisible);
    void refresh();
    return () => {
      active = false;
      document.removeEventListener("visibilitychange", onVisible);
      subscription?.data.subscription.unsubscribe();
    };
  }, []);

  const api = useMemo<AuthApi>(
    () => ({
      state,
      async signInWithGoogle(redirectPath: string) {
        const next = safeReturnPath(redirectPath);
        analytics.capture({ name: "auth_google_started", properties: { redirectPath: next } });
        const supabase = createSupabaseBrowserClient();
        if (!supabase) throw new AuthNotConfiguredError();
        window.location.assign(`/api/auth/google?next=${encodeURIComponent(next)}`);
      },
      async signInWithEmail(email: string, redirectPath: string, cartToken: string | null) {
        const canonical = canonicalSignInEmail(email);
        if (!canonical) throw new EmailSignInError("invalid_email");
        const supabase = createSupabaseBrowserClient();
        if (!supabase) throw new AuthNotConfiguredError();
        const next = safeReturnPath(redirectPath);
        const confirm = new URL("/auth/confirm", window.location.origin);
        confirm.searchParams.set("next", next);
        if (cartToken) confirm.searchParams.set("cart", cartToken);
        let errorCode: string | undefined;
        for (let attempt = 0; attempt < 2; attempt += 1) {
          const { error } = await supabase.auth.signInWithOtp({
            email: canonical,
            options: {
              emailRedirectTo: confirm.toString(),
              shouldCreateUser: attempt === 0,
            },
          });
          if (!error) return;
          errorCode = error.code;
          if (!retryEmailSignInForExistingAccount(error.code, attempt)) break;
        }
        if (errorCode === "over_email_send_rate_limit") throw new EmailSignInError("rate_limited");
        if (errorCode === "email_address_not_authorized") throw new EmailSignInError("not_authorized");
        throw new EmailSignInError("failed");
      },
      async signOut() {
        analytics.capture({ name: "auth_signed_out", properties: {} });
        let serverOk = false;
        try {
          const response = await fetch("/api/auth/sign-out", {
            method: "POST",
            cache: "no-store",
            credentials: "same-origin",
          });
          serverOk = response.ok;
        } catch {
          serverOk = false;
        }
        const supabase = createSupabaseBrowserClient();
        let clientOk = !supabase;
        if (supabase) {
          const { error } = await supabase.auth.signOut();
          clientOk = !error;
        }
        if (!serverOk && !clientOk) throw new Error("Sign out failed.");
        writeStoredUserId(null);
        setState({ status: "anonymous", user: null });
      },
    }),
    [state],
  );

  return (
    <AuthContext.Provider value={api}>
      <AuthRedirectNotice />
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthApi {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used within AuthProvider.");
  return value;
}
