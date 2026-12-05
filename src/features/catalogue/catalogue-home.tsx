"use client";

import { useEffect, useRef } from "react";
import type { CookPublic, Dish } from "@/domain";
import { CookCard, DishCard } from "@/components";
import { analytics } from "@/features/analytics";
import { catalogueMessages } from "@/features/catalogue/i18n";
import { useCart } from "@/features/cart";
import { useLocale } from "@/features/i18n";
import { shellMessages } from "@/features/shell/i18n";

export function CatalogueHome({ cooks, dishes }: { cooks: CookPublic[]; dishes: Dish[] }) {
  const { locale } = useLocale();
  const { addDish } = useCart();
  const copy = catalogueMessages[locale];
  const tracked = useRef(false);

  useEffect(() => {
    if (tracked.current) return;
    tracked.current = true;
    analytics.capture({
      name: "catalogue_viewed",
      properties: { locale, dishCount: dishes.length },
    });
  }, [dishes.length, locale]);

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-medium tracking-tight">{shellMessages[locale].productName}</h1>
        <p className="text-sm text-muted-foreground">{copy.intro}</p>
      </header>
      {cooks.map((cook) => (
        <section key={cook.id} className="flex flex-col gap-3">
          <CookCard cook={cook} locale={locale} href={`/cooks/${cook.id}`} />
          <div className="flex flex-col gap-3">
            {dishes
              .filter((dish) => dish.cookId === cook.id)
              .map((dish) => (
                <DishCard
                  key={dish.id}
                  dish={dish}
                  locale={locale}
                  href={`/dishes/${dish.id}`}
                  addLabel={copy.add ?? "Add"}
                  unavailableLabel={copy.unavailable ?? "Unavailable"}
                  onAdd={dish.available ? () => addDish(dish) : undefined}
                />
              ))}
          </div>
        </section>
      ))}
    </div>
  );
}
