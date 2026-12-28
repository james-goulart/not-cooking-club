"use client";

import { useLocale } from "@/features/i18n";
import { shellMessages } from "@/features/shell/i18n";
import { areOrdersClosed } from "@/lib/orders-closed";

export function AnnouncementBar() {
  const { locale } = useLocale();
  const copy = shellMessages[locale];
  return (
    <p className="bg-bar px-4 py-2 text-center text-xs text-bar-foreground">
      {areOrdersClosed() ? copy.announcementClosed : copy.announcement}
    </p>
  );
}
