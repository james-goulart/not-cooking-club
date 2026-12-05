"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { CookPublic, Dish } from "@/domain";
import { text } from "@/domain";
import { Price } from "@/components";
import { Button } from "@/components/ui/button";
import { analytics } from "@/features/analytics";
import { portionKind } from "@/features/catalogue/browse";
import { allergenSummary, fill } from "@/features/catalogue/facts";
import { FoodMedia } from "@/features/catalogue/food-media";
import { allergenLabels, catalogueMessages } from "@/features/catalogue/i18n";
import { offerDish } from "@/features/catalogue/offer-dish";
import { useCart } from "@/features/cart";
import { useLocale } from "@/features/i18n";

export function DishDetail({ dish, cook }: { dish: Dish; cook: CookPublic }) {
  const { locale } = useLocale();
  const { addDish } = useCart();
  const copy = catalogueMessages[locale];
  const [notice, setNotice] = useState<string | null>(null);
  const tracked = useRef<string | null>(null);
  const name = text(dish.name, locale);

  useEffect(() => {
    const key = `${locale}:${dish.id}`;
    if (tracked.current === key) return;
    tracked.current = key;
    analytics.capture({
      name: "dish_viewed",
      properties: { locale, dishId: dish.id, cookId: dish.cookId },
    });
  }, [dish.cookId, dish.id, locale]);

  const portion =
    portionKind(dish.servings) === "individual"
      ? copy.portionIndividualDetail
      : fill(copy.portionSharedDetail, { count: dish.servings });

  return (
    <article className="flex min-w-0 flex-col gap-5">
      <Link href="/" className="inline-flex min-h-tap items-center text-sm underline-offset-4 hover:underline">
        {copy.back}
      </Link>
      <FoodMedia imagePath={dish.imagePath} title={name} fixtureLabel={copy.fixture} />
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-medium tracking-tight text-balance">{name}</h1>
        <p className="text-sm text-muted-foreground">
          <Link href={`/cooks/${cook.id}`} className="underline-offset-4 hover:underline">
            {cook.displayName}
          </Link>
          {" · "}
          {cook.neighborhood}, {cook.city}
        </p>
      </header>
      <p className="max-w-2xl leading-relaxed">{text(dish.description, locale)}</p>
      <Price cents={dish.priceCents} locale={locale} className="text-lg font-medium" />
      <dl className="flex flex-col gap-4 text-sm">
        <div className="flex flex-col gap-1">
          <dt className="font-medium">{copy.servings}</dt>
          <dd>{portion}</dd>
          <dd className="text-muted-foreground">{copy.portionNote}</dd>
        </div>
        <div className="flex flex-col gap-1">
          <dt className="font-medium">{copy.ingredients}</dt>
          <dd>{copy.ingredientsMissing}</dd>
        </div>
        <div className="flex flex-col gap-1">
          <dt className="font-medium">{copy.allergens}</dt>
          <dd>{allergenSummary(dish.allergens, allergenLabels(copy), copy.allergensMissing)}</dd>
        </div>
        <div className="flex flex-col gap-1">
          <dt className="font-medium">{copy.availabilityLabel}</dt>
          <dd>{dish.available ? copy.available : copy.unavailable}</dd>
        </div>
      </dl>
      {notice ? (
        <p className="text-sm" aria-live="polite">
          {notice}
        </p>
      ) : null}
      {dish.available ? (
        <Button
          type="button"
          className="min-h-tap sm:w-fit"
          onClick={() => {
            const result = offerDish(dish, addDish);
            if (result?.status === "added") setNotice(copy.added);
            if (result?.status === "cart_full") setNotice(fill(copy.cartFull, { max: result.maxLines }));
          }}
        >
          {copy.add}
        </Button>
      ) : null}
    </article>
  );
}
