"use client";

import { setAnalyticsConsent, useAnalyticsConsent } from "@/features/analytics";
import { useLocale } from "@/features/i18n";
import { shellMessages } from "@/features/shell/i18n";
import { Button } from "@/components/ui/button";

export function SiteFooter() {
  const { locale } = useLocale();
  const copy = shellMessages[locale];
  const consent = useAnalyticsConsent();

  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex w-full max-w-[var(--page-max)] flex-col gap-4 px-4 py-8">
        <p className="text-xs tracking-[0.16em] uppercase">{copy.productName}</p>
        <p className="text-sm text-muted-foreground">{copy.tagline}</p>
        <div className="flex max-w-xl flex-col items-start gap-3">
          <p className="text-sm text-muted-foreground">{copy.analyticsLead}</p>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant={consent === "granted" ? "default" : "outline"}
              aria-pressed={consent === "granted"}
              onClick={() => setAnalyticsConsent("granted")}
            >
              {copy.analyticsAccept}
            </Button>
            <Button
              type="button"
              variant={consent === "denied" ? "default" : "outline"}
              aria-pressed={consent === "denied"}
              onClick={() => setAnalyticsConsent("denied")}
            >
              {copy.analyticsDecline}
            </Button>
          </div>
        </div>
      </div>
    </footer>
  );
}
