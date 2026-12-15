"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, ShoppingBag } from "lucide-react";
import { useAuth } from "@/features/auth";
import { useCart } from "@/features/cart";
import { useLocale } from "@/features/i18n";
import { shellMessages, type ShellCopy } from "@/features/shell/i18n";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const linkClass =
  "min-h-tap items-center px-2 text-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";

export function SiteHeader() {
  const { locale } = useLocale();
  const { cart } = useCart();
  const copy = shellMessages[locale];
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    document.documentElement.lang = "en";
  }, [locale]);
  const count = cart.lines.reduce((sum, line) => sum + line.quantity, 0);
  const cartLabel = copy.cartWithCount.replace("{count}", String(count));

  return (
    <header className="border-b border-border bg-background">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:bg-background focus:px-4 focus:py-3 focus:text-sm focus:outline-2 focus:outline-offset-2 focus:outline-ring"
      >
        {copy.skip}
      </a>
      <div className="mx-auto flex w-full max-w-[var(--page-max)] items-center gap-2 px-4 py-3">
        <Link href="/" aria-label={copy.productName} className="shrink-0">
          <img src="/ncc-wordmark.webp" alt="" width={154} height={96} className="h-10 w-auto mix-blend-multiply md:h-12" />
        </Link>
        <nav aria-label={copy.primaryNav} className="ml-6 hidden items-center gap-2 md:flex">
          <NavLinks copy={copy} pathname={pathname} countLabel={cartLabel} count={count} />
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <div className="hidden md:flex">
            <AccountControls copy={copy} />
          </div>
          <Link href="/cart" className={`relative inline-flex min-w-tap justify-center ${linkClass}`} aria-label={cartLabel} aria-current={pathname === "/cart" ? "page" : undefined}>
            <ShoppingBag aria-hidden="true" className="size-5" />
            {count > 0 ? (
              <span className="absolute top-1 right-1 inline-flex min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-medium text-primary-foreground tabular-nums">
                {count}
              </span>
            ) : null}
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
      <Link href="/" className={stacked ? `inline-flex ${linkClass} justify-start` : `inline-flex ${linkClass} font-medium`} aria-current={pathname === "/" ? "page" : undefined} onClick={onNavigate}>
        {copy.food}
      </Link>
      <Link href="/cooks" className={stacked ? `inline-flex ${linkClass} justify-start` : `inline-flex ${linkClass} font-medium`} aria-current={pathname.startsWith("/cooks") ? "page" : undefined} onClick={onNavigate}>
        {copy.cooks}
      </Link>
      <Link href="/recipes" className={stacked ? `inline-flex ${linkClass} justify-start` : `inline-flex ${linkClass} font-medium`} aria-current={pathname.startsWith("/recipes") ? "page" : undefined} onClick={onNavigate}>
        {copy.recipes}
      </Link>
      <Link href="/how-it-works" className={stacked ? `inline-flex ${linkClass} justify-start` : `inline-flex ${linkClass} font-medium`} aria-current={pathname === "/how-it-works" ? "page" : undefined} onClick={onNavigate}>
        {copy.how}
      </Link>
      {stacked ? (
        <Link href="/cart" className={`inline-flex ${linkClass} justify-start`} aria-label={countLabel} onClick={onNavigate}>
          {copy.cart}
        </Link>
      ) : null}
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
