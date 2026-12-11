"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import type { CookPublic, Dish } from "@/domain";
import { text } from "@/domain";
import { DishCard } from "@/components";
import { analytics } from "@/features/analytics";
import { MENU_META, cardSummary, externalOrderFor, menuCards } from "@/data/mock/holiday-menu";
import { catalogueMessages } from "@/features/catalogue/i18n";
import { fill } from "@/features/catalogue/facts";
import { FoodMedia } from "@/features/catalogue/food-media";
import { offerDish } from "@/features/catalogue/offer-dish";
import { useCart } from "@/features/cart";
import { cookMessages } from "@/features/cooks/i18n";
import { useLocale } from "@/features/i18n";

export function CookProfile({ cook, dishes }: { cook: CookPublic; dishes: Dish[] }) {
  const { locale } = useLocale();
  const { addDish } = useCart();
  const copy = cookMessages[locale];
  const dishCopy = catalogueMessages[locale];
  const menu = menuCards(dishes.filter((dish) => dish.cookId === cook.id && dish.imagePath));
  const external = externalOrderFor(cook.id);
  const [notice, setNotice] = useState<string | null>(null);
  const tracked = useRef<string | null>(null);

  useEffect(() => {
    const key = `${locale}:${cook.id}`;
    if (tracked.current === key) return;
    tracked.current = key;
    analytics.capture({
      name: "cook_profile_viewed",
      properties: { locale, cookId: cook.id },
    });
  }, [cook.id, locale]);

  return (
    <div className="flex min-w-0 flex-col gap-8">
      <Link href="/" className="inline-flex min-h-tap items-center text-sm underline-offset-4 hover:underline">
        {copy.back}
      </Link>
      <header className="flex flex-col gap-4">
        <FoodMedia imagePath={cook.imagePath} title={cook.displayName} fixtureLabel={copy.fixture} />
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-medium tracking-tight text-balance">{cook.displayName}</h1>
          <p className="max-w-2xl leading-relaxed">{text(cook.bio, locale)}</p>
        </div>
        {external ? (
          <div className="flex flex-col gap-2">
            <a
              href={external.url}
              target="_blank"
              rel="noopener"
              className="inline-flex min-h-11 w-fit items-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              {fill(dishCopy.orderOn, { site: external.site })}
              <ExternalLink size={16} aria-hidden="true" />
            </a>
            <p className="text-xs text-muted-foreground">{fill(dishCopy.orderOffsite, { cook: cook.displayName.split(" · ")[0] })}</p>
          </div>
        ) : null}
        <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
          <div className="flex flex-col gap-1">
            <dt className="font-medium">{copy.serviceArea}</dt>
            <dd>
              {cook.neighborhood}, {cook.city}
            </dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="font-medium">{copy.fulfilment}</dt>
            <dd className="text-muted-foreground">{copy.fulfilmentMissing}</dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="font-medium">{copy.minimum}</dt>
            <dd className="text-muted-foreground">{copy.minimumMissing}</dd>
          </div>
        </dl>
      </header>
      <section className="flex flex-col gap-3" aria-labelledby="cook-menu">
        <h2 id="cook-menu" className="text-xl font-medium tracking-tight">
          {copy.dishes}
        </h2>
        {notice ? (
          <p className="text-sm" aria-live="polite">
            {notice}
          </p>
        ) : null}
        {menu.length === 0 ? (
          <p className="rounded-xl border bg-card p-4 text-sm text-card-foreground">{copy.menuEmpty}</p>
        ) : (
          <ul className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2">
            {menu.map(({ dish, sizes }) => {
              const meta = MENU_META[dish.id];
              const several = sizes.length > 1;
              const name = text(dish.name, locale);
              const summary = cardSummary(sizes);
              return (
              <li key={meta?.group ?? dish.id} className="h-full min-w-0">
                <DishCard
                  dish={dish}
                  locale={locale}
                  href={`/dishes/${dish.id}`}
                  addLabel={several ? `Choose a size for ${name}` : dishCopy.add}
                  unavailableLabel={dishCopy.unavailable}
                  priceLabel={summary.priceLabel ?? (meta && !meta.priced ? (locale === "pt" ? "Preço em breve" : "Price coming soon") : undefined)}
                  sizeLabel={summary.sizeLabel}
                  chooseSizeHref={several && !external ? `/dishes/${dish.id}` : undefined}
                  externalHref={external?.url}
                  externalLabel={external ? fill(dishCopy.orderOn, { site: external.site }) : undefined}
                  onAdd={
                    !several && !external && dish.available
                      ? () => {
                          const result = offerDish(dish, addDish);
                          if (result?.status === "added") setNotice(dishCopy.added);
                          if (result?.status === "cart_full") {
                            setNotice(fill(dishCopy.cartFull, { max: result.maxLines }));
                          }
                        }
                      : undefined
                  }
                />
              </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
