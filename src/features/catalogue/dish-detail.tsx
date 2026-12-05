"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import type { CookPublic, Dish } from "@/domain";
import { text } from "@/domain";
import { Price } from "@/components";
import { Button } from "@/components/ui/button";
import { analytics } from "@/features/analytics";
import { catalogueMessages } from "@/features/catalogue/i18n";
import { useCart } from "@/features/cart";
import { useLocale } from "@/features/i18n";

export function DishDetail({ dish, cook }: { dish: Dish; cook: CookPublic }) {
  const { locale } = useLocale();
  const { addDish } = useCart();
  const copy = catalogueMessages[locale];
  const tracked = useRef(false);

  useEffect(() => {
    if (tracked.current) return;
    tracked.current = true;
    analytics.capture({
      name: "dish_viewed",
      properties: { locale, dishId: dish.id, cookId: dish.cookId },
    });
  }, [dish.cookId, dish.id, locale]);

  return (
    <article className="flex flex-col gap-4">
      <Link href="/" className="text-sm text-muted-foreground underline-offset-4 hover:underline">
        {copy.back}
      </Link>
      <h1 className="text-2xl font-medium">{text(dish.name, locale)}</h1>
      <p className="text-sm text-muted-foreground">
        <Link href={`/cooks/${cook.id}`} className="underline-offset-4 hover:underline">
          {cook.displayName}
        </Link>
        {" · "}
        {cook.neighborhood}
      </p>
      <p>{text(dish.description, locale)}</p>
      <Price cents={dish.priceCents} locale={locale} className="text-lg font-medium" />
      <p className="text-sm">
        {copy.servings}: {dish.servings}
      </p>
      <p className="text-sm">
        {copy.allergens}: {dish.allergens.length > 0 ? dish.allergens.join(", ") : "—"}
      </p>
      {dish.available ? (
        <Button type="button" className="min-h-tap" onClick={() => addDish(dish)}>
          {copy.add}
        </Button>
      ) : (
        <p className="text-sm text-muted-foreground">{copy.unavailable}</p>
      )}
    </article>
  );
}
