"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { setAnalyticsConsent, useAnalyticsConsent } from "@/features/analytics";
import { useLocale } from "@/features/i18n";
import { shellMessages } from "@/features/shell/i18n";
import { Button } from "@/components/ui/button";
import { isOrdersClosedNoticeOpen, subscribeOrdersClosedNotice } from "@/lib/orders-closed";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function SiteFooter() {
  const { locale } = useLocale();
  const copy = shellMessages[locale];
  const consent = useAnalyticsConsent();
  const mounted = useSyncExternalStore(
    () => () => undefined,
    () => true,
    () => false,
  );
  const ordersNoticeOpen = useSyncExternalStore(subscribeOrdersClosedNotice, isOrdersClosedNoticeOpen, () => false);

  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex w-full max-w-[var(--page-max)] flex-col gap-4 px-4 py-8">
        <p className="text-sm font-medium">{copy.productName}</p>
        <p className="max-w-xl text-sm text-muted-foreground">{copy.footerResponsibility}</p>
        <p className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
          <a href="https://instagram.com/notcookingclub" className="underline-offset-4 hover:underline">
            Instagram
          </a>
          <Link href="/recipes" className="underline-offset-4 hover:underline">
            {copy.recipes}
          </Link>
          <Link href="/how-it-works" className="underline-offset-4 hover:underline">
            {copy.how}
          </Link>
          <a href="mailto:hello@notcookingclub.com" className="underline-offset-4 hover:underline">
            {copy.tagline}
          </a>
        </p>
      </div>
      <Dialog
        open={mounted && consent === "unknown" && !ordersNoticeOpen}
        disablePointerDismissal
        onOpenChange={(next, eventDetails) => {
          if (!next && (eventDetails.reason === "escape-key" || eventDetails.reason === "outside-press" || eventDetails.reason === "close-press")) {
            eventDetails.cancel();
          }
        }}
      >
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>{copy.analyticsTitle}</DialogTitle>
            <DialogDescription>{copy.analyticsLead}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" className="min-h-tap" onClick={() => setAnalyticsConsent("denied")}>
              {copy.analyticsDecline}
            </Button>
            <Button type="button" className="min-h-tap" onClick={() => setAnalyticsConsent("granted")}>
              {copy.analyticsAccept}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </footer>
  );
}
