"use client";

import { useLocale } from "@/features/i18n";
import { shellMessages } from "@/features/shell/i18n";

export function SiteFooter() {
  const { locale } = useLocale();
  const copy = shellMessages[locale];

  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex w-full max-w-[var(--page-max)] flex-col gap-2 px-4 py-8">
        <p className="text-xs tracking-[0.16em] uppercase">{copy.productName}</p>
        <p className="text-sm text-muted-foreground">{copy.tagline}</p>
      </div>
    </footer>
  );
}
