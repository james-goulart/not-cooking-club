"use client";

import { useState } from "react";
import { AuthNotConfiguredError } from "@/domain";
import { useLocale } from "@/features/i18n";
import { useAuth } from "@/features/auth/auth-context";
import { AuthSessionPanel } from "@/features/auth/auth-session-panel";
import { authMessages } from "@/features/auth/i18n";

export function GoogleSignInButton({ redirectPath = "/checkout" }: { redirectPath?: string }) {
  const { locale } = useLocale();
  const { state, signInWithGoogle, signOut } = useAuth();
  const copy = authMessages[locale];
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function signIn() {
    setPending(true);
    setError(null);
    try {
      await signInWithGoogle(redirectPath);
    } catch (caught) {
      setError(caught instanceof AuthNotConfiguredError ? copy.notConfigured : copy.failed);
    } finally {
      setPending(false);
    }
  }

  async function signOutAccount() {
    setPending(true);
    setError(null);
    try {
      await signOut();
    } catch {
      setError(copy.failed);
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthSessionPanel
      status={state.status}
      user={state.user}
      copy={copy}
      notice={null}
      error={error}
      pending={pending}
      onSignIn={() => void signIn()}
      onSignOut={() => void signOutAccount()}
    />
  );
}
