"use client";

import type { ReactNode } from "react";
import { AnalyticsProvider } from "@/features/analytics";
import { AuthProvider } from "@/features/auth";
import { CartProvider } from "@/features/cart";
import { LocaleProvider } from "@/features/i18n";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <LocaleProvider>
      <AuthProvider>
        <AnalyticsProvider>
          <CartProvider>{children}</CartProvider>
        </AnalyticsProvider>
      </AuthProvider>
    </LocaleProvider>
  );
}
