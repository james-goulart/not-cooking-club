"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import type { AddDishResult, CookPublic, Dish } from "@/domain";
import { Search } from "lucide-react";
import { DishCard } from "@/components";
import { analytics } from "@/features/analytics";
import { browseDishes, initialBrowseState, type BrowseState } from "@/features/catalogue/browse";
import { CatalogHero } from "@/features/catalogue/catalog-hero";
import { MENUS, MENU_META, cardSummary, externalOrderFor, isMenuId, menuCards, sizesFor, type MenuCategory, type MenuId } from "@/data/mock/holiday-menu";
import { DishDetails } from "@/features/catalogue/dish-details";
import { DishSheet, useDishSheet } from "@/features/catalogue/dish-sheet";
import { fill } from "@/features/catalogue/facts";
import { catalogueMessages } from "@/features/catalogue/i18n";
import { offerDish } from "@/features/catalogue/offer-dish";
import { useCart } from "@/features/cart";
import { useLocale } from "@/features/i18n";

export function CatalogueHome({ cooks, dishes }: { cooks: CookPublic[]; dishes: Dish[] }) {
  const { locale } = useLocale();
  const { addDish } = useCart();
  const copy = catalogueMessages[locale];
  const [state, setState] = useState<BrowseState>(initialBrowseState);
  const [category, setCategory] = useState<MenuCategory | null>(null);
  const [diet, setDiet] = useState<string | null>(null);
  const menu = useSyncExternalStore(subscribeMenu, menuFromUrl, () => null);
  const [notice, setNotice] = useState<string | null>(null);
  const trackedLocale = useRef<string | null>(null);
  const sheet = useDishSheet();
  const sheetDish = sheet.openId ? dishes.find((item) => item.id === sheet.openId) : undefined;
  const sheetCook = sheetDish ? cooks.find((item) => item.id === sheetDish.cookId) : undefined;

  useEffect(() => {
    if (trackedLocale.current === locale) return;
    trackedLocale.current = locale;
    analytics.capture({
      name: "catalogue_viewed",
      properties: { locale, dishCount: dishes.length },
    });
  }, [dishes.length, locale]);

  const photographed = useMemo(() => dishes.filter((dish) => dish.imagePath), [dishes]);
  const menus = useMemo(() => MENUS.filter((item) => photographed.some((dish) => MENU_META[dish.id]?.menus.includes(item.id))), [photographed]);
  const visible = useMemo(() => {
    const matched = browseDishes(photographed, cooks, state).filter((dish) => {
      const meta = MENU_META[dish.id];
      if (menu && !meta?.menus.includes(menu)) return false;
      if (category && meta?.category !== category) return false;
      if (diet && !meta?.dietary.includes(diet)) return false;
      return true;
    });
    return menuCards(matched);
  }, [category, cooks, diet, menu, photographed, state]);
  function onAdd(dish: Dish) {
    const result = offerDish(dish, addDish);
    setNotice(noticeFor(result, copy.added, copy.cartFull));
  }

  return (
    <div className="flex min-w-0 flex-col">
      <CatalogHero
        cooks={cooks}
        dishes={dishes}
        headline={copy.headline}
        eyebrow={copy.eyebrow}
        intro={copy.intro}
        meetCooks={fill(copy.meetCooks, { count: cooks.length })}
      />
      <div className="flex flex-wrap gap-x-6 gap-y-2 border-y border-border py-4 text-xs leading-5 text-muted-foreground">
        <span>{fill(copy.trustCooks, { count: cooks.length })}</span>
        <span>{copy.trustReply}</span>
        <span>{copy.trustPickup}</span>
      </div>

      <section aria-label="Filter dishes" className="sticky top-0 z-20 border-b border-border bg-background py-4">
        <div className="flex gap-3">
          <label className="flex min-w-0 flex-1 items-center gap-2 rounded-full bg-card px-4">
            <Search size={18} className="shrink-0 text-muted-foreground" aria-hidden="true" />
            <input
              type="search"
              aria-label="Search dishes"
              placeholder="Search dishes"
              value={state.query}
              onChange={(event) =>
                setState((current) => ({
                  ...current,
                  query: event.target.value,
                }))
              }
              className="min-h-11 w-full min-w-0 bg-transparent text-sm outline-hidden"
            />
          </label>
          <select
            aria-label="All chefs"
            value={state.cookId ?? ""}
            onChange={(event) =>
              setState((current) => ({
                ...current,
                cookId: event.target.value || null,
              }))
            }
            className="min-h-11 w-32 rounded-full bg-card px-4 text-xs md:w-52"
          >
            <option value="">All chefs</option>
            {cooks.map((cook) => (
              <option key={cook.id} value={cook.id}>
                {cook.displayName}
              </option>
            ))}
          </select>
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          <FilterChip
            pressed={category === null && menu === null}
            onClick={() => {
              setCategory(null);
              chooseMenu(null);
            }}
          >
            All dishes
          </FilterChip>
          {menus.map((item) => (
            <FilterChip key={item.id} pressed={menu === item.id} onClick={() => chooseMenu(menu === item.id ? null : item.id)}>
              {item.label}
            </FilterChip>
          ))}
          {presentCategories(photographed).map((item) => (
            <FilterChip key={item} pressed={category === item} onClick={() => setCategory((current) => (current === item ? null : item))}>
              {categoryLabel(item)}
            </FilterChip>
          ))}
        </div>
        <div className="mt-2 flex gap-2 overflow-x-auto">
          {(["gluten-free", "dairy-free", "vegetarian"] as const).map((item) => (
            <FilterChip key={item} pressed={diet === item} onClick={() => setDiet((current) => (current === item ? null : item))}>
              {dietLabel(item)}
            </FilterChip>
          ))}
        </div>
      </section>
      <p className="py-5 text-xs text-muted-foreground">
        {filterSummary(menu, category, diet, state.cookId, cooks, state.query)} · {visible.length}
      </p>
      {notice ? (
        <p className="pb-4 text-sm" aria-live="polite">
          {notice}
        </p>
      ) : null}
      {dishes.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted-foreground">{copy.empty}</p>
      ) : visible.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted-foreground" role="status">
          No dishes match your filters. Try another search or category.
        </p>
      ) : (
        <ul className="grid grid-cols-2 items-stretch gap-3 md:grid-cols-4 md:gap-5">
          {visible.map(({ dish, sizes }) => {
            const meta = MENU_META[dish.id];
            const cook = cooks.find((item) => item.id === dish.cookId);
            const name = dish.name.en;
            const several = sizes.length > 1;
            const summary = cardSummary(sizes);
            const external = externalOrderFor(dish.cookId);
            return (
              <li key={meta?.group ?? dish.id} className="h-full min-w-0">
                <DishCard
                  dish={dish}
                  locale="en"
                  href={`/dishes/${dish.id}`}
                  addLabel={several ? `Choose a size for ${name}` : `Add ${name}`}
                  unavailableLabel="Sold out"
                  imageFallbackLabel={name.charAt(0)}
                  cookName={cook?.displayName}
                  cookHref={cook ? `/cooks/${cook.id}` : undefined}
                  tag={meta?.badge === "holiday" ? "Holiday" : meta?.badge === "new" ? "New" : meta?.dietary[0] ? dietLabel(meta.dietary[0]) : null}
                  priceLabel={summary.priceLabel ?? (meta && !meta.priced ? "Price coming soon" : undefined)}
                  sizeLabel={summary.sizeLabel}
                  chooseSizeHref={several && !external ? `/dishes/${dish.id}` : undefined}
                  externalHref={external?.url}
                  externalLabel={external ? fill(copy.orderOn, { site: external.site }) : undefined}
                  externalNote={
                    external && cook
                      ? fill(copy.orderOffsite, {
                          cook: cook.displayName.split(" · ")[0],
                        })
                      : undefined
                  }
                  photoFit={meta?.photoFit}
                  photoPosition={meta?.photoPosition}
                  onAdd={!several && !external && dish.available ? () => onAdd(dish) : undefined}
                  onOpen={() => sheet.open(dish.id)}
                />
              </li>
            );
          })}
        </ul>
      )}
      {sheetDish && sheetCook ? (
        <DishSheet title={sheetDish.name.en} onClose={sheet.close}>
          <DishDetails key={sheetDish.id} dish={sheetDish} cook={sheetCook} sizes={sizesFor(sheetDish.id, dishes)} dishes={dishes} onOpenDish={sheet.open} />
        </DishSheet>
      ) : null}
    </div>
  );
}

// The selected menu lives in the URL (/?menu=new-year), so a shared link opens the catalogue with it selected.
const MENU_EVENT = "ncc:menu-change";

function menuFromUrl(): MenuId | null {
  const value = new URLSearchParams(window.location.search).get("menu");
  return isMenuId(value) ? value : null;
}

function subscribeMenu(onChange: () => void): () => void {
  window.addEventListener("popstate", onChange);
  window.addEventListener(MENU_EVENT, onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(MENU_EVENT, onChange);
  };
}

function chooseMenu(next: MenuId | null) {
  const url = new URL(window.location.href);
  if (next) url.searchParams.set("menu", next);
  else url.searchParams.delete("menu");
  window.history.replaceState(window.history.state, "", url);
  window.dispatchEvent(new Event(MENU_EVENT));
}

const categoryLabels: Record<MenuCategory, string> = {
  holiday: "Holiday table",
  bread: "Bread and baking",
  mains: "Mains",
  desserts: "Desserts",
  preserves: "Preserves and ferments",
  frozen: "Frozen and ready to cook",
};

const dietLabels: Record<string, string> = {
  "gluten-free": "Gluten-free",
  "dairy-free": "Dairy-free",
  vegetarian: "Vegetarian",
};

function categoryLabel(category: MenuCategory): string {
  return categoryLabels[category];
}

function dietLabel(diet: string): string {
  return dietLabels[diet] ?? diet;
}

function presentCategories(dishes: Dish[]): MenuCategory[] {
  const order: MenuCategory[] = ["holiday", "bread", "mains", "desserts", "preserves", "frozen"];
  return order.filter((category) => dishes.some((dish) => MENU_META[dish.id]?.category === category));
}

function filterSummary(
  menu: MenuId | null,
  category: MenuCategory | null,
  diet: string | null,
  cookId: string | null,
  cooks: CookPublic[],
  query: string,
): string {
  const labels = [
    MENUS.find((item) => item.id === menu)?.label,
    category ? categoryLabel(category) : null,
    diet ? dietLabel(diet) : null,
    cooks.find((cook) => cook.id === cookId)?.displayName,
    query.trim() ? `“${query.trim()}”` : null,
  ].filter(Boolean);
  return labels.length ? labels.join(" · ") : "All dishes";
}

function FilterChip({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`min-h-11 shrink-0 rounded-full px-4 text-xs font-medium transition-colors ${pressed ? "bg-bar text-bar-foreground" : "bg-card text-muted-foreground hover:text-foreground"}`}
    >
      {children}
    </button>
  );
}

function noticeFor(result: AddDishResult | null, added: string, cartFull: string): string | null {
  if (!result || result.status === "confirmation_required") return null;
  if (result.status === "added") return added;
  if (result.status === "cart_full") return fill(cartFull, { max: result.maxLines });
  return null;
}
