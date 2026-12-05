"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import type { CookPublic, Dish } from "@/domain";
import { text } from "@/domain";
import { DishCard } from "@/components";
import { analytics } from "@/features/analytics";
import { catalogueMessages } from "@/features/catalogue/i18n";
import { useCart } from "@/features/cart";
import { cookMessages } from "@/features/cooks/i18n";
import { useLocale } from "@/features/i18n";

export function CookProfile({ cook, dishes }: { cook: CookPublic; dishes: Dish[] }) {
  const { locale } = useLocale();
  const { addDish } = useCart();
  const copy = cookMessages[locale];
  const dishCopy = catalogueMessages[locale];
  const tracked = useRef(false);

  useEffect(() => {
    if (tracked.current) return;
    tracked.current = true;
    analytics.capture({
      name: "cook_profile_viewed",
      properties: { locale, cookId: cook.id },
    });
  }, [cook.id, locale]);

  return (
    <div className="flex flex-col gap-6">
      <Link href="/" className="text-sm text-muted-foreground underline-offset-4 hover:underline">
        {copy.back}
      </Link>
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-medium">{cook.displayName}</h1>
        <p className="text-sm text-muted-foreground">
          {cook.neighborhood}, {cook.city}
        </p>
        <p>{text(cook.bio, locale)}</p>
      </header>
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-medium">{copy.dishes}</h2>
        {dishes.map((dish) => (
          <DishCard
            key={dish.id}
            dish={dish}
            locale={locale}
            href={`/dishes/${dish.id}`}
            addLabel={dishCopy.add ?? "Add"}
            unavailableLabel={dishCopy.unavailable ?? "Unavailable"}
            onAdd={dish.available ? () => addDish(dish) : undefined}
          />
        ))}
      </section>
    </div>
  );
}
