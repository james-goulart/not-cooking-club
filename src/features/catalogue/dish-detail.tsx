"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { formatCents, text, type CookPublic, type Dish } from "@/domain";
import { Price } from "@/components";
import { MENU_META, externalOrderFor } from "@/data/mock/holiday-menu";
import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { analytics } from "@/features/analytics";
import { portionKind } from "@/features/catalogue/browse";
import { allergenSummary, fill } from "@/features/catalogue/facts";
import { FoodMedia } from "@/features/catalogue/food-media";
import { allergenLabels, catalogueMessages } from "@/features/catalogue/i18n";
import { offerDish } from "@/features/catalogue/offer-dish";
import { useCart } from "@/features/cart";
import { useLocale } from "@/features/i18n";

export function DishDetail({ dish, cook, sizes = [dish] }: { dish: Dish; cook: CookPublic; sizes?: Dish[] }) {
  const { locale } = useLocale();
  const { addDish } = useCart();
  const copy = catalogueMessages[locale];
  const [notice, setNotice] = useState<string | null>(null);
  const tracked = useRef<string | null>(null);
  const name = text(dish.name, locale);
  const external = externalOrderFor(dish.cookId);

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
      <FoodMedia
        imagePath={dish.imagePath}
        title={name}
        fixtureLabel={copy.fixture}
        objectFit={MENU_META[dish.id]?.photoFit}
        objectPosition={MENU_META[dish.id]?.photoPosition}
      />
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
      {MENU_META[dish.id]?.priced === false ? (
        <p className="text-lg font-medium">{locale === "pt" ? "Preço em breve" : "Price coming soon"}</p>
      ) : (
        <Price cents={dish.priceCents} locale={locale} className="text-lg font-medium" />
      )}
      {sizes.length > 1 ? (
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium">{locale === "pt" ? "Tamanho" : "Size"}</p>
          <div className="flex flex-wrap gap-2">
            {sizes.map((size) => {
              const selected = size.id === dish.id;
              const label = `${MENU_META[size.id]?.sizeLabel ?? text(size.name, locale)} · ${formatCents(size.priceCents, locale)}`;
              return (
                <Link
                  key={size.id}
                  href={`/dishes/${size.id}`}
                  aria-current={selected ? "true" : undefined}
                  className={`min-h-11 rounded-full px-4 py-2 text-sm ${selected ? "bg-bar text-bar-foreground" : "bg-card text-foreground"}`}
                >
                  {label}
                </Link>
              );
            })}
          </div>
        </div>
      ) : MENU_META[dish.id]?.sizeLabel ? (
        <p className="text-sm text-muted-foreground">{MENU_META[dish.id]?.sizeLabel}</p>
      ) : null}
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
      {external ? (
        <div className="flex flex-col gap-2">
          <a
            href={external.url}
            target="_blank"
            rel="noopener"
            className="inline-flex min-h-tap w-fit items-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            {fill(copy.orderOn, { site: external.site })}
            <ExternalLink size={16} aria-hidden="true" />
          </a>
          <p className="text-xs text-muted-foreground">{fill(copy.orderOffsite, { cook: cook.displayName.split(" · ")[0] })}</p>
        </div>
      ) : dish.available ? (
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
