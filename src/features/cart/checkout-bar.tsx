"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";
import { useCart } from "@/features/cart";
import { cartMessages } from "@/features/cart/i18n";
import { useLocale } from "@/features/i18n";
import { areOrdersClosed } from "@/lib/orders-closed";

export function CheckoutBar() {
  const pathname = usePathname();
  const { locale } = useLocale();
  const { cart, ready } = useCart();
  const copy = cartMessages[locale];
  const ordersClosed = areOrdersClosed();
  if (!ready || cart.lines.length === 0 || pathname === "/checkout") return null;

  return (
    <>
      <div className="h-20 shrink-0" aria-hidden="true" />
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 px-4 py-3 backdrop-blur">
        <div className="mx-auto flex w-full max-w-[var(--page-max)] items-center justify-between gap-3">
          <p className="text-sm">{ordersClosed ? copy.ordersClosedBar : copy.readyToSend}</p>
          <Link href="/checkout" className={cn(buttonVariants(), "min-h-tap shrink-0")}>
            {ordersClosed ? copy.reviewCart : copy.sendRequest}
          </Link>
        </div>
      </div>
    </>
  );
}
