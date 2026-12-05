"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cookMessages } from "@/features/cooks/i18n";
import { useLocale } from "@/features/i18n";

export function CookError({ onRetry }: { onRetry?: () => void }) {
  const { locale } = useLocale();
  const copy = cookMessages[locale];
  return (
    <div className="flex flex-col gap-3 rounded-xl border bg-card p-4 text-card-foreground" role="alert">
      <h1 className="text-xl font-medium">{copy.errorTitle}</h1>
      <p className="text-sm text-muted-foreground">{copy.errorBody}</p>
      {onRetry ? (
        <Button type="button" className="min-h-tap w-fit" onClick={onRetry}>
          {copy.retry}
        </Button>
      ) : (
        <Link href="/" className="inline-flex min-h-tap w-fit items-center text-sm underline-offset-4 hover:underline">
          {copy.back}
        </Link>
      )}
    </div>
  );
}

export function CookLoading() {
  const { locale } = useLocale();
  return (
    <div className="flex flex-col gap-4" aria-live="polite" aria-busy="true">
      <p className="text-sm text-muted-foreground">{cookMessages[locale].loading}</p>
      <div className="h-48 rounded-xl border bg-muted" />
      <div className="h-24 rounded-xl border bg-muted" />
    </div>
  );
}

export function CookNotFound() {
  const { locale } = useLocale();
  const copy = cookMessages[locale];
  return (
    <div className="flex flex-col gap-3">
      <h1 className="text-2xl font-medium">{copy.notFoundTitle}</h1>
      <p className="text-sm text-muted-foreground">{copy.notFoundBody}</p>
      <Link href="/" className="inline-flex min-h-tap items-center text-sm underline-offset-4 hover:underline">
        {copy.back}
      </Link>
    </div>
  );
}
