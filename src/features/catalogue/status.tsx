"use client";

import { Component, type ReactNode } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { catalogueMessages } from "@/features/catalogue/i18n";
import { useLocale } from "@/features/i18n";

export function CatalogueError({ onRetry }: { onRetry?: () => void }) {
  const { locale } = useLocale();
  const copy = catalogueMessages[locale];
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

export class CatalogueBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return <CatalogueError onRetry={() => this.setState({ failed: false })} />;
    }
    return this.props.children;
  }
}

export function CatalogueLoading() {
  const { locale } = useLocale();
  return (
    <div className="flex flex-col gap-4" aria-live="polite" aria-busy="true">
      <p className="text-sm text-muted-foreground">{catalogueMessages[locale].loading}</p>
      <div className="h-40 rounded-xl border bg-muted" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="h-48 rounded-xl border bg-muted" />
        <div className="h-48 rounded-xl border bg-muted" />
      </div>
    </div>
  );
}

export function CatalogueNotFound() {
  const { locale } = useLocale();
  const copy = catalogueMessages[locale];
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
