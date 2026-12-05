"use client";

import Link from "next/link";
import { shellMessages } from "@/features/shell/i18n";
import { useCart } from "@/features/cart";
import { useLocale } from "@/features/i18n";

export function SiteHeader() {
  const { locale, setLocale } = useLocale();
  const { cart } = useCart();
  const copy = shellMessages[locale];
  const nextLocale = locale === "pt" ? "en" : "pt";
  const count = cart.lines.reduce((sum, line) => sum + line.quantity, 0);

  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex w-full max-w-[var(--page-max)] items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="text-base font-medium">
          {copy.productName}
        </Link>
        <nav className="flex items-center gap-2">
          <button
            type="button"
            className="min-h-tap rounded-lg px-3 text-sm"
            onClick={() => setLocale(nextLocale)}
            aria-label={copy.language}
          >
            {nextLocale.toUpperCase()}
          </button>
          <Link href="/cart" className="min-h-tap inline-flex items-center rounded-lg px-3 text-sm">
            {copy.cart} ({count})
          </Link>
        </nav>
      </div>
    </header>
  );
}
