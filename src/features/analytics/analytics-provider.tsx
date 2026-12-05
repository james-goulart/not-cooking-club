"use client";

import { useEffect, type ReactNode } from "react";
import { initAnalytics, syncAnalyticsIdentityFromSession } from "@/features/analytics/client";

export function AnalyticsProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    let active = true;
    void initAnalytics();
    const sync = () => {
      if (!active || document.visibilityState === "hidden") return;
      void syncAnalyticsIdentityFromSession();
    };
    sync();
    window.addEventListener("focus", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      active = false;
      window.removeEventListener("focus", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return children;
}
