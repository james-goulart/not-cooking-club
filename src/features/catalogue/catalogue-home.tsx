"use client";

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import type { AddDishResult, CookPublic, Dish } from "@/domain";
import { CookCard, DishCard } from "@/components";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { analytics } from "@/features/analytics";
import { browseDishes, initialBrowseState, isBrowseDirty, portionKind, resetBrowse, type BrowseState } from "@/features/catalogue/browse";
import { fill } from "@/features/catalogue/facts";
import { FoodMedia } from "@/features/catalogue/food-media";
import { catalogueMessages } from "@/features/catalogue/i18n";
import { offerDish } from "@/features/catalogue/offer-dish";
import { useCart } from "@/features/cart";
import { useLocale } from "@/features/i18n";

export function CatalogueHome({ cooks, dishes }: { cooks: CookPublic[]; dishes: Dish[] }) {
  const { locale } = useLocale();
  const { addDish } = useCart();
  const copy = catalogueMessages[locale];
  const searchId = useId();
  const [state, setState] = useState<BrowseState>(initialBrowseState);
  const [notice, setNotice] = useState<string | null>(null);
  const trackedLocale = useRef<string | null>(null);

  useEffect(() => {
    if (trackedLocale.current === locale) return;
    trackedLocale.current = locale;
    analytics.capture({
      name: "catalogue_viewed",
      properties: { locale, dishCount: dishes.length },
    });
  }, [dishes.length, locale]);

  const visible = useMemo(() => browseDishes(dishes, cooks, state), [cooks, dishes, state]);
  const dirty = isBrowseDirty(state);

  function onAdd(dish: Dish) {
    const result = offerDish(dish, addDish);
    setNotice(noticeFor(result, copy.added, copy.cartFull));
  }

  return (
    <div className="flex min-w-0 flex-col gap-10">
      <header className="flex max-w-2xl flex-col gap-3">
        <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">{copy.eyebrow}</p>
        <h1 className="text-3xl font-medium tracking-tight text-balance sm:text-5xl">{copy.headline}</h1>
        <p className="text-base leading-relaxed text-muted-foreground">{copy.intro}</p>
      </header>

      <section className="flex min-w-0 flex-col gap-4" aria-labelledby="catalogue-food">
        <div className="flex flex-col gap-1">
          <h2 id="catalogue-food" className="text-xl font-medium tracking-tight">
            {copy.foodHeading}
          </h2>
        </div>
        <form role="search" className="flex flex-col gap-2" onSubmit={(event) => event.preventDefault()}>
          <label htmlFor={searchId} className="text-sm font-medium">
            {copy.searchLabel}
          </label>
          <Input
            id={searchId}
            type="search"
            value={state.query}
            placeholder={copy.searchPlaceholder}
            className="min-h-tap"
            onChange={(event) => setState((current) => ({ ...current, query: event.target.value }))}
          />
        </form>
        <FilterGroup legend={copy.cookFilter}>
          <FilterButton pressed={state.cookId === null} onClick={() => setState((current) => ({ ...current, cookId: null }))}>
            {copy.allCooks}
          </FilterButton>
          {cooks.map((cook) => (
            <FilterButton
              key={cook.id}
              pressed={state.cookId === cook.id}
              onClick={() => setState((current) => ({ ...current, cookId: cook.id }))}
            >
              {cook.displayName}
            </FilterButton>
          ))}
        </FilterGroup>
        <FilterGroup legend={copy.availability}>
          <FilterButton
            pressed={state.availability === "all"}
            onClick={() => setState((current) => ({ ...current, availability: "all" }))}
          >
            {copy.availabilityAll}
          </FilterButton>
          <FilterButton
            pressed={state.availability === "available"}
            onClick={() => setState((current) => ({ ...current, availability: "available" }))}
          >
            {copy.availabilityOnly}
          </FilterButton>
        </FilterGroup>
        <FilterGroup legend={copy.portion}>
          <FilterButton pressed={state.portion === "all"} onClick={() => setState((current) => ({ ...current, portion: "all" }))}>
            {copy.portionAll}
          </FilterButton>
          <FilterButton
            pressed={state.portion === "individual"}
            onClick={() => setState((current) => ({ ...current, portion: "individual" }))}
          >
            {copy.portionIndividual}
          </FilterButton>
          <FilterButton
            pressed={state.portion === "shared"}
            onClick={() => setState((current) => ({ ...current, portion: "shared" }))}
          >
            {copy.portionShared}
          </FilterButton>
        </FilterGroup>
        {dirty ? (
          <Button type="button" variant="outline" className="min-h-tap w-fit" onClick={() => setState(resetBrowse())}>
            {copy.reset}
          </Button>
        ) : null}
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {visible.length === 1 ? copy.resultCountOne : fill(copy.resultCount, { count: visible.length })}
        </p>
        {notice ? (
          <p className="text-sm" aria-live="polite">
            {notice}
          </p>
        ) : null}
        {dishes.length === 0 ? (
          <p className="rounded-xl border bg-card p-4 text-sm text-card-foreground">{copy.empty}</p>
        ) : visible.length === 0 ? (
          <p className="rounded-xl border bg-card p-4 text-sm text-card-foreground" role="status">
            {copy.noResults}
          </p>
        ) : (
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((dish) => {
              const name = dish.name[locale];
              return (
                <li key={dish.id} className="flex min-w-0 flex-col gap-3">
                  <FoodMedia imagePath={dish.imagePath} title={name} fixtureLabel={copy.fixture} />
                  <p className="text-xs text-muted-foreground">
                    {portionKind(dish.servings) === "individual"
                      ? copy.portionIndividualDetail
                      : fill(copy.portionSharedDetail, { count: dish.servings })}
                  </p>
                  <DishCard
                    dish={dish}
                    locale={locale}
                    href={`/dishes/${dish.id}`}
                    addLabel={copy.add}
                    unavailableLabel={copy.unavailable}
                    onAdd={dish.available ? () => onAdd(dish) : undefined}
                  />
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="flex min-w-0 flex-col gap-4" aria-labelledby="catalogue-cooks">
        <div className="flex max-w-2xl flex-col gap-2">
          <h2 id="catalogue-cooks" className="text-xl font-medium tracking-tight">
            {copy.cooksHeading}
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">{copy.cooksLead}</p>
        </div>
        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {cooks.map((cook) => {
            const count = dishes.filter((dish) => dish.cookId === cook.id).length;
            return (
              <li key={cook.id} className="flex min-w-0 flex-col gap-3 rounded-xl border bg-card p-4 text-card-foreground">
                <FoodMedia imagePath={cook.imagePath} title={cook.displayName} fixtureLabel={copy.fixture} />
                <CookCard cook={cook} locale={locale} href={`/cooks/${cook.id}`} />
                <p className="text-xs text-muted-foreground">
                  {count === 1 ? copy.menuCountOne : fill(copy.menuCount, { count })}
                </p>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

function noticeFor(result: AddDishResult | null, added: string, cartFull: string): string | null {
  if (!result || result.status === "confirmation_required") return null;
  if (result.status === "added") return added;
  if (result.status === "cart_full") return fill(cartFull, { max: result.maxLines });
  return null;
}

function FilterGroup({ legend, children }: { legend: string; children: ReactNode }) {
  return (
    <fieldset className="flex min-w-0 flex-col gap-2">
      <legend className="text-sm font-medium">{legend}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

function FilterButton({
  pressed,
  onClick,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Button type="button" variant={pressed ? "default" : "outline"} className="min-h-tap" aria-pressed={pressed} onClick={onClick}>
      {children}
    </Button>
  );
}
