"use client";

import { useEffect, type ReactNode } from "react";
import { initAnalytics } from "@/features/analytics/client";

export function AnalyticsProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    void initAnalytics();
  }, []);
  return children;
}
