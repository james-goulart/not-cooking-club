"use client";

import { CookError } from "@/features/cooks/status";

export default function CookRouteError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <CookError onRetry={reset} />;
}
