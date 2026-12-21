"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { CalendarClock, CalendarX, ChevronLeft, ChevronRight, ExternalLink, Info, MapPin, Truck } from "lucide-react";
import type { CookPublic, Dish } from "@/domain";
import { text } from "@/domain";
import { DishCard } from "@/components";
import { analytics } from "@/features/analytics";
import { cookMetaFor, dateInWords, instagramHandle, shortCookName, storyParagraphs } from "@/data/mock/cook-meta";
import { MENU_META, cardSummary, sizesFor, externalOrderFor, menuCards, type MenuCategory } from "@/data/mock/holiday-menu";
import { catalogueMessages } from "@/features/catalogue/i18n";
import { displayImageSrc, fill } from "@/features/catalogue/facts";
import { DishDetails } from "@/features/catalogue/dish-details";
import { DishSheet, useDishSheet } from "@/features/catalogue/dish-sheet";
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

  const sheet = useDishSheet();
  const sheetDish = sheet.openId ? dishes.find((item) => item.id === sheet.openId) : undefined;
  const meta = cookMetaFor(cook.id);
  const shortName = shortCookName(cook.displayName);
  const portrait = displayImageSrc(cook.imagePath, "full");
  const summary = meta?.summary ?? text(cook.bio, locale);
  const paragraphs = storyParagraphs(meta?.story ?? null);
  const storyPhotos = (meta?.storyPhotos ?? []).filter((src) => src !== cook.imagePath);
  const groups: Array<{ category: MenuCategory | null; items: typeof menu }> = CATEGORY_ORDER.map(
    (category): { category: MenuCategory | null; items: typeof menu } => ({
      category,
      items: menu.filter(({ dish }) => MENU_META[dish.id]?.category === category),
    }),
  )
    .concat([
      {
        category: null,
        items: menu.filter(({ dish }) => !MENU_META[dish.id]?.category),
      },
    ])
    .filter((group) => group.items.length > 0);

  return (
    <div className="flex min-w-0 flex-col py-2 pb-16 md:py-6">
      <header className="grid gap-8 md:grid-cols-12 md:items-center md:gap-12">
        <div className="flex aspect-[4/5] w-full items-center justify-center overflow-hidden rounded-3xl bg-placeholder text-4xl font-semibold text-muted-foreground md:col-span-5 md:max-h-[560px]">
          {portrait ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={portrait} alt={cook.displayName} decoding="async" fetchPriority="high" className="size-full object-cover" />
          ) : (
            <span aria-label={copy.fixture}>{cook.displayName.charAt(0)}</span>
          )}
        </div>
        <div className="min-w-0 md:col-span-7">
          {meta ? <p className="text-sm text-muted-foreground">{meta.cuisine}</p> : null}
          <h1 className="mt-2 text-3xl font-semibold leading-tight tracking-tight text-balance md:text-5xl">{cook.displayName}</h1>
          <p className="mt-4 max-w-[680px] text-lg leading-8">{summary}</p>
          <ul className="mt-6 rounded-2xl bg-card p-5 text-card-foreground">
            {meta?.instagramUrl ? (
              <Fact icon={<InstagramIcon />}>
                <a href={meta.instagramUrl} target="_blank" rel="noreferrer" className="-my-2.5 inline-flex min-h-11 items-center hover:text-primary">
                  {instagramHandle(meta.instagramUrl)}
                </a>
              </Fact>
            ) : null}
            {!external ? (
              <Fact icon={<MapPin size={18} />}>{copy.pickupIn.replace("{area}", meta?.pickupArea ?? `${cook.neighborhood}, ${cook.city}`)}</Fact>
            ) : null}
            {meta ? (
              <Fact icon={<Truck size={18} />}>
                {meta.courier === "cook" ? copy.courierCook : meta.courier === "agree" ? copy.courierAgree : meta.courier === "none" ? copy.courierNone : copy.courierCustomer}
              </Fact>
            ) : null}
            {meta?.noticeDays ? (
              <Fact icon={<CalendarClock size={18} />}>
                {meta.noticeDays === 1 ? copy.noticeOne : copy.noticeMany.replace("{days}", String(meta.noticeDays))}
              </Fact>
            ) : null}
            {meta?.lastDeliveryDate ? (
              <Fact icon={<CalendarX size={18} />}>{copy.lastDelivery.replace("{date}", dateInWords(meta.lastDeliveryDate, locale))}</Fact>
            ) : null}
            {meta?.orderingNote ? <Fact icon={<Info size={18} />}>{meta.orderingNote}</Fact> : null}
          </ul>
          {external ? (
            <div className="mt-6">
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={external.url}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                >
                  {fill(dishCopy.orderOn, { site: external.site })}
                  <ExternalLink size={16} aria-hidden="true" />
                </a>
                <a
                  href="#dishes"
                  className="inline-flex min-h-11 items-center rounded-full border border-border bg-card px-6 text-sm font-medium hover:border-primary hover:text-primary"
                >
                  {copy.seeTheDishes}
                </a>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">{fill(dishCopy.orderOffsite, { cook: shortName })}</p>
            </div>
          ) : (
            <a
              href="#dishes"
              className="mt-6 inline-flex min-h-11 items-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              {copy.seeTheDishes}
            </a>
          )}
        </div>
      </header>
      {paragraphs.length > 0 ? (
        <section className="mt-10 md:mt-16" aria-labelledby="cook-story">
          <div className="grid gap-8 md:grid-cols-12 md:gap-12">
            <div className={`max-w-[680px] ${storyPhotos.length ? "md:col-span-7" : "md:col-span-12"}`}>
              <h2 id="cook-story" className="text-2xl font-semibold tracking-tight">
                {copy.story}
              </h2>
              <div className="mt-6 space-y-5 text-[17px] leading-[1.7]">
                {paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </div>
            {storyPhotos.length > 0 ? (
              <StoryCarousel
                photos={storyPhotos}
                alt={copy.storyPhotoAlt.replace("{name}", shortName)}
                previousLabel={copy.previousPhoto}
                nextLabel={copy.nextPhoto}
                photoOfLabel={copy.photoOf}
              />
            ) : null}
          </div>
        </section>
      ) : null}
      <section id="dishes" className="mt-10 flex scroll-mt-24 flex-col gap-3 md:mt-16" aria-labelledby="cook-menu">
        <h2 id="cook-menu" className="text-2xl font-semibold tracking-tight">
          {copy.dishesBy.replace("{name}", shortName)}
        </h2>
        {notice ? (
          <p className="text-sm" aria-live="polite">
            {notice}
          </p>
        ) : null}
        {menu.length === 0 ? (
          <p className="rounded-xl border bg-card p-4 text-sm text-card-foreground">{copy.menuEmpty}</p>
        ) : (
          groups.map((group) => (
            <div key={group.category ?? "other"} className="mt-3 md:mt-5">
              {group.category ? <h3 className="mb-4 text-sm font-medium text-muted-foreground">{CATEGORY_LABELS[locale][group.category]}</h3> : null}
              <ul className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {group.items.map(({ dish, sizes }) => {
                  const meta = MENU_META[dish.id];
                  const several = sizes.length > 1;
                  const name = text(dish.name, locale);
                  const summary = cardSummary(sizes, locale);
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
                        externalNote={external ? fill(dishCopy.orderOffsite, { cook: shortName }) : undefined}
                        cookName={cook.displayName}
                        cookHref={`/cooks/${cook.id}`}
                        tag={
                          meta?.badge === "holiday"
                            ? locale === "pt"
                              ? "Festa"
                              : "Holiday"
                            : meta?.badge === "new"
                              ? locale === "pt"
                                ? "Novo"
                                : "New"
                              : meta?.dietary[0]
                                ? (DIET_LABELS[locale][meta.dietary[0]] ?? null)
                                : null
                        }
                        onOpen={() => sheet.open(dish.id)}
                        photoFit={meta?.photoFit}
                        photoPosition={meta?.photoPosition}
                        onAdd={
                          !several && !external && dish.available
                            ? () => {
                                const result = offerDish(dish, addDish);
                                if (result?.status === "added") setNotice(dishCopy.added);
                                if (result?.status === "cart_full") {
                                  setNotice(
                                    fill(dishCopy.cartFull, {
                                      max: result.maxLines,
                                    }),
                                  );
                                }
                              }
                            : undefined
                        }
                      />
                    </li>
                  );
                })}
              </ul>
            </div>
          ))
        )}
      </section>
      {sheetDish ? (
        <DishSheet title={text(sheetDish.name, locale)} onClose={sheet.close}>
          <DishDetails key={sheetDish.id} dish={sheetDish} cook={cook} sizes={sizesFor(sheetDish.id, dishes)} dishes={dishes} onOpenDish={sheet.open} />
        </DishSheet>
      ) : null}
    </div>
  );
}

const CATEGORY_ORDER: MenuCategory[] = ["holiday", "bread", "mains", "desserts", "preserves", "frozen"];

const CATEGORY_LABELS: Record<"pt" | "en", Record<MenuCategory, string>> = {
  en: {
    holiday: "Holiday table",
    bread: "Bread and baking",
    mains: "Mains",
    desserts: "Desserts",
    preserves: "Preserves and ferments",
    frozen: "Frozen and ready to cook",
  },
  pt: {
    holiday: "Mesa de festa",
    bread: "Pão e padaria",
    mains: "Pratos principais",
    desserts: "Sobremesas",
    preserves: "Conservas e fermentados",
    frozen: "Congelados e prontos a cozinhar",
  },
};

function Fact({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <li className="grid grid-cols-[20px_minmax(0,1fr)] items-start gap-3 py-2 text-sm leading-6">
      <span className="mt-0.5 text-muted-foreground" aria-hidden>
        {icon}
      </span>
      <span className="min-w-0">{children}</span>
    </li>
  );
}

function InstagramIcon() {
  return (
    <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" />
    </svg>
  );
}

const DIET_LABELS: Record<"pt" | "en", Record<string, string>> = {
  en: {
    "gluten-free": "Gluten-free",
    "dairy-free": "Dairy-free",
    vegetarian: "Vegetarian",
  },
  pt: {
    "gluten-free": "Sem glúten",
    "dairy-free": "Sem lactose",
    vegetarian: "Vegetariano",
  },
};

function StoryCarousel({
  photos,
  alt,
  previousLabel,
  nextLabel,
  photoOfLabel,
}: {
  photos: string[];
  alt: string;
  previousLabel: string;
  nextLabel: string;
  photoOfLabel: string;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const several = photos.length > 1;

  function go(next: number) {
    const element = track.current;
    if (!element) return;
    const target = (next + photos.length) % photos.length;
    element.scrollTo({ left: target * element.clientWidth, behavior: "smooth" });
    setIndex(target);
  }

  function onScroll() {
    const element = track.current;
    if (!element || element.clientWidth === 0) return;
    setIndex(Math.round(element.scrollLeft / element.clientWidth));
  }

  return (
    <div className="self-start md:col-span-5" aria-roledescription="carousel">
      <div className="relative">
        <div
          ref={track}
          onScroll={onScroll}
          className="flex snap-x snap-mandatory overflow-x-auto rounded-3xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {photos.map((src, position) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={src}
              src={src}
              alt={alt}
              loading={position === 0 ? "eager" : "lazy"}
              decoding="async"
              className="aspect-[4/5] w-full shrink-0 snap-center bg-placeholder object-cover md:aspect-[4/3]"
            />
          ))}
        </div>
        {several ? (
          <>
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label={previousLabel}
              className="absolute left-3 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-card/90 text-foreground shadow-sm transition hover:bg-card"
            >
              <ChevronLeft className="size-5" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              aria-label={nextLabel}
              className="absolute right-3 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-card/90 text-foreground shadow-sm transition hover:bg-card"
            >
              <ChevronRight className="size-5" aria-hidden />
            </button>
          </>
        ) : null}
      </div>
      {several ? (
        <div className="mt-3 flex justify-center gap-2">
          {photos.map((src, position) => (
            <button
              key={src}
              type="button"
              onClick={() => go(position)}
              aria-label={fill(photoOfLabel, { n: String(position + 1), total: String(photos.length) })}
              aria-current={position === index}
              className={`h-2 rounded-full transition-all ${position === index ? "w-6 bg-foreground" : "w-2 bg-muted-foreground/40"}`}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
