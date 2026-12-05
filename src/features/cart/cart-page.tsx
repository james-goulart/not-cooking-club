"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { lineTotalCents, MAX_LINE_QUANTITY, text, type CookPublic } from "@/domain";
import { ConfirmDialog, Price } from "@/components";
import { Button, buttonVariants } from "@/components/ui/button";
import { captureCartEvent } from "@/features/cart/capture";
import { useCart } from "@/features/cart/cart-context";
import { cartMessages } from "@/features/cart/i18n";
import { cartTotalQuantity } from "@/features/cart/plan";
import { useLocale } from "@/features/i18n";
import { getPublicCatalogueAdapter } from "@/services/catalogue/browser";

const EMPTY_SERVINGS = new Map<string, number>();

export function CartPage() {
  const { locale } = useLocale();
  const { cart, ready, totalCents, updateQuantity, removeDish, clear } = useCart();
  const copy = cartMessages[locale];
  const tracked = useRef(false);
  const [catalogue, setCatalogue] = useState<{ cookId: string; cook: CookPublic | null; servings: Map<string, number> } | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const cook = catalogue?.cookId === cart.cookId ? catalogue.cook : null;
  const servings = catalogue?.cookId === cart.cookId ? catalogue.servings : EMPTY_SERVINGS;

  useEffect(() => {
    if (!ready || tracked.current) return;
    tracked.current = true;
    captureCartEvent({
      name: "cart_viewed",
      properties: { locale, cookId: cart.cookId, lineCount: cart.lines.length, totalCents },
    });
  }, [cart.cookId, cart.lines.length, locale, ready, totalCents]);

  useEffect(() => {
    if (!cart.cookId) return;
    let cancelled = false;
    const cookId = cart.cookId;
    const adapter = getPublicCatalogueAdapter();
    void Promise.all([adapter.getCook(cookId), adapter.listDishes({ cookId })]).then(([nextCook, dishes]) => {
      if (cancelled) return;
      setCatalogue({
        cookId,
        cook: nextCook,
        servings: new Map(dishes.map((dish) => [dish.id, dish.servings])),
      });
    });
    return () => {
      cancelled = true;
    };
  }, [cart.cookId]);

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-medium">{copy.title}</h1>
      {!ready ? <p className="text-sm text-muted-foreground">{copy.loading}</p> : null}
      {ready && cart.lines.length === 0 ? <p className="text-sm text-muted-foreground">{copy.empty}</p> : null}
      {ready && cart.lines.length > 0 ? (
        <>
          <section className="flex flex-col gap-1 rounded-xl border p-4">
            <p className="text-sm text-muted-foreground">{copy.cook}</p>
            <h2 className="text-lg font-medium">{cook?.displayName ?? cart.cookId}</h2>
            {cook ? (
              <p className="text-sm">
                {cook.neighborhood}, {cook.city}
              </p>
            ) : null}
            <p className="text-sm text-muted-foreground">{copy.minimum}</p>
            <p className="text-sm text-muted-foreground">{copy.fulfilment}</p>
          </section>
          <ul className="flex flex-col gap-3">
            {cart.lines.map((line) => {
              const serves = servings.get(line.dishId);
              return (
                <li key={line.dishId} className="flex flex-col gap-2 rounded-xl border p-4">
                  <div className="flex items-start justify-between gap-3">
                    <span className="font-medium">{text(line.name, locale)}</span>
                    <Price cents={lineTotalCents(line.unitPriceCents, line.quantity)} locale={locale} />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {copy.unitPrice}: <Price cents={line.unitPriceCents} locale={locale} />
                  </p>
                  {serves ? <p className="text-sm text-muted-foreground">{copy.eachServes?.replace("{count}", String(serves))}</p> : null}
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
                    <span>
                      {copy.portions}: {line.quantity}
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      className="min-h-tap min-w-tap"
                      aria-label={copy.increase}
                      disabled={line.quantity >= MAX_LINE_QUANTITY}
                      onClick={() => updateQuantity(line.dishId, line.quantity + 1)}
                    >
                      +
                    </Button>
                    <Button type="button" variant="ghost" className="min-h-tap" onClick={() => removeDish(line.dishId)}>
                      {copy.remove}
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="text-sm">
            {copy.totalPortions}: {cartTotalQuantity(cart)}
          </p>
          <p className="flex items-center justify-between font-medium">
            <span>{copy.subtotal}</span>
            <Price cents={totalCents} locale={locale} />
          </p>
          <Link href="/checkout" className={buttonVariants({ className: "min-h-tap" })}>
            {copy.checkout}
          </Link>
          <Button type="button" variant="outline" className="min-h-tap" onClick={() => setConfirmClear(true)}>
            {copy.clear}
          </Button>
          <ConfirmDialog
            open={confirmClear}
            title={copy.clearTitle ?? ""}
            description={copy.clearBody ?? ""}
            confirmLabel={copy.clearConfirm ?? ""}
            cancelLabel={copy.cancel ?? ""}
            onConfirm={() => {
              clear();
              setConfirmClear(false);
            }}
            onCancel={() => setConfirmClear(false)}
          />
        </>
      ) : null}
    </div>
  );
}
