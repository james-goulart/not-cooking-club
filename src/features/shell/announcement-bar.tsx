"use client";

import { useLocale } from "@/features/i18n";
import { shellMessages } from "@/features/shell/i18n";

export function AnnouncementBar() {
  const { locale } = useLocale();
  return (
    <p className="bg-bar px-4 py-2 text-center text-xs text-bar-foreground">{shellMessages[locale].announcement}</p>
  );
}
