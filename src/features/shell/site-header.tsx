"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { useAuth } from "@/features/auth";
import { useCart } from "@/features/cart";
import { useLocale } from "@/features/i18n";
import { shellMessages, type ShellCopy } from "@/features/shell/i18n";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const linkClass =
  "min-h-tap items-center px-2 text-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";

export function SiteHeader() {
  const { locale, setLocale } = useLocale();
  const { cart } = useCart();
  const copy = shellMessages[locale];
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const nextLocale = locale === "pt" ? "en" : "pt";

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  const count = cart.lines.reduce((sum, line) => sum + line.quantity, 0);
  const cartLabel = copy.cartWithCount.replace("{count}", String(count));

  function switchLocale() {
    setLocale(nextLocale);
  }

  return (
    <header className="border-b border-border bg-background">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:bg-background focus:px-4 focus:py-3 focus:text-sm focus:outline-2 focus:outline-offset-2 focus:outline-ring"
      >
        {copy.skip}
      </a>
      <div className="mx-auto flex w-full max-w-[var(--page-max)] items-center gap-2 px-4 py-3">
        <Link href="/" className="max-w-[9.5rem] text-xs leading-tight font-medium tracking-[0.16em] uppercase sm:max-w-none">
          {copy.productName}
        </Link>
        <nav aria-label={copy.primaryNav} className="ml-6 hidden items-center gap-2 md:flex">
          <NavLinks copy={copy} pathname={pathname} countLabel={cartLabel} count={count} />
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <button type="button" className={`hidden min-w-tap justify-center md:inline-flex ${linkClass}`} onClick={switchLocale} aria-label={copy.languageSwitch}>
            {nextLocale.toUpperCase()}
          </button>
          <div className="hidden md:flex">
            <AccountControls copy={copy} />
          </div>
          <Link href="/cart" className={`inline-flex min-w-tap justify-center md:hidden ${linkClass}`} aria-label={cartLabel} aria-current={pathname === "/cart" ? "page" : undefined}>
            <span className="tabular-nums">{count}</span>
          </Link>
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger
              className="inline-flex size-tap items-center justify-center border border-border md:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              aria-label={copy.menu}
            >
              <Menu aria-hidden="true" />
            </SheetTrigger>
            <SheetContent side="right">
              <SheetHeader>
                <SheetTitle>{copy.menu}</SheetTitle>
              </SheetHeader>
              <nav aria-label={copy.primaryNav} className="flex flex-col px-4">
                <NavLinks
                  copy={copy}
                  pathname={pathname}
                  countLabel={cartLabel}
                  count={count}
                  onNavigate={() => setMenuOpen(false)}
                  stacked
                />
                <button type="button" className={`inline-flex min-w-tap ${linkClass} justify-start`} onClick={switchLocale} aria-label={copy.languageSwitch}>
                  {copy.language}: {nextLocale.toUpperCase()}
                </button>
              </nav>
              <div className="px-4 pt-4">
                <AccountControls copy={copy} />
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

function NavLinks({
  copy,
  pathname,
  countLabel,
  count,
  onNavigate,
  stacked = false,
}: {
  copy: ShellCopy;
  pathname: string;
  countLabel: string;
  count: number;
  onNavigate?: () => void;
  stacked?: boolean;
}) {
  return (
    <>
      <Link
        href="/"
        className={stacked ? `inline-flex ${linkClass} justify-start` : `inline-flex ${linkClass}`}
        aria-current={pathname === "/" ? "page" : undefined}
        onClick={onNavigate}
      >
        {copy.food}
      </Link>
      <Link
        href="/cart"
        className={stacked ? `inline-flex ${linkClass} justify-start gap-2` : `inline-flex ${linkClass} gap-2`}
        aria-label={countLabel}
        aria-current={pathname === "/cart" ? "page" : undefined}
        onClick={onNavigate}
      >
        {copy.cart}
        <span className="tabular-nums">{count}</span>
      </Link>
    </>
  );
}

function AccountControls({ copy }: { copy: ShellCopy }) {
  const { state, signInWithGoogle, signOut } = useAuth();
  const [message, setMessage] = useState<string | null>(null);

  if (state.status === "loading") {
    return (
      <span className="inline-flex min-h-tap items-center text-sm text-muted-foreground" aria-busy="true">
        {copy.accountLoading}
      </span>
    );
  }

  if (state.status === "authenticated" && state.user) {
    const label = state.user.displayName ?? state.user.email;
    return (
      <div className="flex min-w-0 items-center gap-2">
        <span className="max-w-40 truncate text-sm">{label}</span>
        <Button type="button" variant="outline" className="min-h-tap" onClick={() => void signOut()}>
          {copy.signOut}
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <Button
        type="button"
        className="min-h-tap"
        onClick={() => {
          setMessage(null);
          void signInWithGoogle("/").catch(() => {
            setMessage(copy.signInUnavailable);
          });
        }}
      >
        {copy.signIn}
      </Button>
      {message ? (
        <p role="status" className="max-w-xs text-sm text-muted-foreground">
          {message}
        </p>
      ) : null}
    </div>
  );
}
