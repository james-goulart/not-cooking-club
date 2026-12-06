"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import posthog from "posthog-js";
import type { AuthApi, AuthSessionResponse, AuthState, AuthUser } from "@/domain";
import { AuthNotConfiguredError } from "@/domain";
import { analytics } from "@/features/analytics";
import { safeInternalPath } from "@/lib/paths";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { toAuthUser } from "@/services/auth/map-user";

const AuthContext = createContext<AuthApi | null>(null);

function identifyUser(user: AuthUser): void {
  posthog.identify(user.id, {
    email: user.email,
    name: user.displayName ?? undefined,
  });
}

async function readSessionResponse(): Promise<AuthSessionResponse> {
  const response = await fetch("/api/auth/session");
  if (!response.ok) return { status: "anonymous", user: null };
  const body: unknown = await response.json();
  if (!body || typeof body !== "object") return { status: "anonymous", user: null };
  const record = body as Partial<AuthSessionResponse>;
  if (record.status === "authenticated" && record.user) {
    return { status: "authenticated", user: record.user };
  }
  return { status: "anonymous", user: null };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: "loading", user: null });

  useEffect(() => {
    let active = true;
    async function load() {
      const supabase = createSupabaseBrowserClient();
      if (supabase) {
        const { data } = await supabase.auth.getUser();
        const user = data.user ? toAuthUser(data.user) : null;
        if (!active) return;
        if (user) {
          identifyUser(user);
          setState({ status: "authenticated", user });
          return;
        }
      }
      const session = await readSessionResponse();
      if (!active) return;
      if (session.user) {
        identifyUser(session.user);
      }
      setState(
        session.user
          ? { status: "authenticated", user: session.user }
          : { status: "anonymous", user: null },
      );
    }
    load().catch(() => {
      if (active) setState({ status: "anonymous", user: null });
    });
    return () => {
      active = false;
    };
  }, []);

  const api = useMemo<AuthApi>(
    () => ({
      state,
      async signInWithGoogle(redirectPath: string) {
        const next = safeInternalPath(redirectPath);
        analytics.capture({ name: "auth_google_started", properties: { redirectPath: next } });
        const supabase = createSupabaseBrowserClient();
        if (!supabase) throw new AuthNotConfiguredError();
        const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;
        const { error } = await supabase.auth.signInWithOAuth({
          provider: "google",
          options: { redirectTo },
        });
        if (error) throw error;
      },
      async signOut() {
        const supabase = createSupabaseBrowserClient();
        if (supabase) await supabase.auth.signOut();
        analytics.capture({ name: "auth_signed_out", properties: {} });
        posthog.reset();
        setState({ status: "anonymous", user: null });
      },
    }),
    [state],
  );

  return <AuthContext.Provider value={api}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthApi {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used within AuthProvider.");
  return value;
}
