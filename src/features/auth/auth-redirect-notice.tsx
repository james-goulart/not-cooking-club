"use client";

import { useSyncExternalStore } from "react";
import { useLocale } from "@/features/i18n";
import { authMessages } from "@/features/auth/i18n";
import { authNoticeCode, type AuthRedirectStatus } from "@/services/auth/oauth-callback";

function subscribeAuthNotice(): () => void {
  return () => undefined;
}

function getAuthNotice(): AuthRedirectStatus | null {
  return authNoticeCode(new URLSearchParams(window.location.search).get("auth"));
}

function getServerAuthNotice(): AuthRedirectStatus | null {
  return null;
}

export function AuthRedirectNotice() {
  const { locale } = useLocale();
  const code = useSyncExternalStore(subscribeAuthNotice, getAuthNotice, getServerAuthNotice);
  const notice = code ? authMessages[locale][code] : null;
  if (!notice) return null;
  return (
    <p role="status" className="px-4 pt-4 text-sm">
      {notice}
    </p>
  );
}
