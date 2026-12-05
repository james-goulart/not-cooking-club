"use client";

import { CatalogueError } from "@/features/catalogue/status";

export default function DishError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <CatalogueError onRetry={reset} />;
}
