"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { text } from "@/domain";
import { Price } from "@/components";
import { Button } from "@/components/ui/button";
import { analytics } from "@/features/analytics";
import { cartMessages } from "@/features/cart/i18n";
import { useCart } from "@/features/cart/cart-context";
import { useLocale } from "@/features/i18n";

export function CartPage() {
  const { locale } = useLocale();
  const { cart, ready, totalCents, updateQuantity, removeDish } = useCart();
  const copy = cartMessages[locale];
  const tracked = useRef(false);

  useEffect(() => {
    if (!ready || tracked.current) return;
    tracked.current = true;
    analytics.capture({
      name: "cart_viewed",
      properties: { locale, cookId: cart.cookId, lineCount: cart.lines.length, totalCents },
    });
  }, [cart.cookId, cart.lines.length, locale, ready, totalCents]);

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-medium">{copy.title}</h1>
      {!ready || cart.lines.length === 0 ? (
        <p className="text-sm text-muted-foreground">{copy.empty}</p>
      ) : (
        <>
          <ul className="flex flex-col gap-3">
            {cart.lines.map((line) => (
              <li key={line.dishId} className="flex flex-col gap-2 rounded-xl border p-4">
                <div className="flex items-start justify-between gap-3">
                  <span className="font-medium">{text(line.name, locale)}</span>
                  <Price cents={line.unitPriceCents * line.quantity} locale={locale} />
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="min-h-tap min-w-tap"
                    aria-label={copy.decrease}
                    onClick={() => updateQuantity(line.dishId, line.quantity - 1)}
                  >
                    −
                  </Button>
                  <span>{line.quantity}</span>
                  <Button
                    type="button"
                    variant="outline"
                    className="min-h-tap min-w-tap"
                    aria-label={copy.increase}
                    onClick={() => updateQuantity(line.dishId, line.quantity + 1)}
                  >
                    +
                  </Button>
                  <Button type="button" variant="ghost" className="min-h-tap" onClick={() => removeDish(line.dishId)}>
                    {copy.remove}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
          <p className="flex items-center justify-between font-medium">
            <span>{copy.total}</span>
            <Price cents={totalCents} locale={locale} />
          </p>
          <Button render={<Link href="/checkout" />} className="min-h-tap">
            {copy.checkout}
          </Button>
        </>
      )}
    </div>
  );
}
