"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Check, ExternalLink, Minus, Plus } from "lucide-react";
import { formatCents, text, type CookPublic, type Dish } from "@/domain";
import { DishCard } from "@/components";
import { MENU_META, cardSummary, externalOrderFor, menuCards } from "@/data/mock/holiday-menu";
import { analytics } from "@/features/analytics";
import { allergenSummary, displayImageSrc, fill, publicImageSrc } from "@/features/catalogue/facts";
import { allergenLabels, catalogueMessages } from "@/features/catalogue/i18n";
import { useCart } from "@/features/cart";
import { useLocale } from "@/features/i18n";

/**
 * Dish view from the approved Lovable layout: photo left, details right, more dishes
 * from the same cook below. Used in the dish pop-up and on the standalone dish page.
 */
export function DishDetails({
  dish,
  cook,
  sizes = [dish],
  dishes = [],
  onOpenDish,
}: {
  dish: Dish;
  cook: CookPublic;
  sizes?: Dish[];
  /** Other dishes, used for "More from this cook". */
  dishes?: readonly Dish[];
  /** When set, "More from this cook" opens dishes in place instead of navigating. */
  onOpenDish?: (dishId: string) => void;
}) {
  const { locale } = useLocale();
  const { addDish } = useCart();
  const copy = catalogueMessages[locale];
  const ordered = [...sizes].sort((a, b) => a.priceCents - b.priceCents);
  const [sizeId, setSizeId] = useState(ordered.some((size) => size.id === dish.id) ? dish.id : (ordered[0]?.id ?? dish.id));
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const tracked = useRef<string | null>(null);
  const selected = ordered.find((size) => size.id === sizeId) ?? dish;
  const name = text(dish.name, locale);
  const meta = MENU_META[selected.id];
  const priced = meta?.priced !== false;
  const external = externalOrderFor(dish.cookId);
  const shortName = cook.displayName.split(" · ")[0] ?? cook.displayName;
  const photo = publicImageSrc(dish.imagePath);
  const avatar = displayImageSrc(cook.imagePath, "card");
  const more = menuCards(dishes.filter((item) => item.cookId === dish.cookId && item.imagePath))
    .filter((card) => (MENU_META[card.dish.id]?.group ?? card.dish.id) !== (MENU_META[dish.id]?.group ?? dish.id))
    .slice(0, 4);
  const unit = meta?.unit;

  useEffect(() => {
    const key = `${locale}:${dish.id}`;
    if (tracked.current === key) return;
    tracked.current = key;
    analytics.capture({
      name: "dish_viewed",
      properties: { locale, dishId: dish.id, cookId: dish.cookId },
    });
  }, [dish.cookId, dish.id, locale]);

  // Priced but switched off by the cook: show it as sold out. Unpriced dishes already say so in the price line.
  const status = !selected.available && priced ? copy.unavailable : null;

  return (
    <div>
      <div className="grid gap-6 md:grid-cols-2 md:gap-8">
        <div className="overflow-hidden rounded-3xl bg-placeholder">
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={photo}
              alt={name}
              width={640}
              height={480}
              decoding="async"
              fetchPriority="high"
              className="aspect-[4/3] h-full w-full"
              style={{
                objectFit: meta?.photoFit ?? "cover",
                objectPosition: meta?.photoPosition ?? "center",
              }}
            />
          ) : (
            <div className="flex aspect-[4/3] items-center justify-center text-5xl font-medium text-muted-foreground">{name.charAt(0)}</div>
          )}
        </div>
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold leading-tight tracking-tight md:text-3xl">{name}</h1>
          <Link href={`/cooks/${cook.id}`} className="my-5 flex min-h-14 items-center gap-3 rounded-2xl bg-background p-3">
            <span className="inline-flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-background bg-placeholder text-sm font-medium text-muted-foreground">
              {avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={avatar} alt="" width={40} height={40} loading="lazy" className="size-full object-cover" />
              ) : (
                cook.displayName.charAt(0)
              )}
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-medium">{cook.displayName}</span>
              <span className="text-xs text-muted-foreground">{locale === "pt" ? "Conheça o cozinheiro →" : "Meet the cook →"}</span>
            </span>
          </Link>
          <p className="text-sm leading-7 text-muted-foreground">{text(dish.description, locale)}</p>
          <div className="mt-4">
            <h2 className="text-sm font-medium">{copy.allergens}</h2>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">{allergenSummary(selected.allergens, allergenLabels(copy), copy.allergensMissing)}</p>
          </div>
          {ordered.length > 1 ? (
            <fieldset className="mt-5">
              <legend className="mb-2 text-sm font-medium">{locale === "pt" ? "Escolha um tamanho" : "Choose a size"}</legend>
              <div className="flex flex-col gap-2">
                {ordered.map((size) => (
                  <button
                    type="button"
                    key={size.id}
                    aria-pressed={sizeId === size.id}
                    onClick={() => {
                      setSizeId(size.id);
                      setAdded(false);
                    }}
                    className={`min-h-11 rounded-xl border px-3 py-3 text-left text-xs ${sizeId === size.id ? "border-primary bg-primary/5 text-primary" : "border-border bg-card"}`}
                  >
                    {MENU_META[size.id]?.sizeLabel ?? text(size.name, locale)} · {formatCents(size.priceCents, locale)}
                  </button>
                ))}
              </div>
            </fieldset>
          ) : meta?.sizeLabel ? (
            <p className="mt-5 text-sm text-muted-foreground">{meta.sizeLabel}</p>
          ) : null}
          <div className="mt-6 flex items-center justify-between gap-4">
            <p className="text-lg font-semibold">
              {priced ? `${formatCents(selected.priceCents, locale)}${unit ? ` / ${unit}` : ""}` : locale === "pt" ? "Preço em breve" : "Price coming soon"}
            </p>
            {!external ? (
              <div className="flex items-center rounded-full border border-border">
                <button
                  type="button"
                  aria-label={locale === "pt" ? "Diminuir quantidade" : "Decrease quantity"}
                  disabled={quantity <= 1}
                  onClick={() => {
                    setQuantity((value) => Math.max(1, value - 1));
                    setAdded(false);
                  }}
                  className="flex size-11 items-center justify-center disabled:opacity-30"
                >
                  <Minus size={16} />
                </button>
                <output aria-label={locale === "pt" ? "Quantidade" : "Quantity"} className="min-w-6 text-center text-sm">
                  {quantity}
                </output>
                <button
                  type="button"
                  aria-label={locale === "pt" ? "Aumentar quantidade" : "Increase quantity"}
                  disabled={quantity >= 20}
                  onClick={() => {
                    setQuantity((value) => Math.min(20, value + 1));
                    setAdded(false);
                  }}
                  className="flex size-11 items-center justify-center disabled:opacity-30"
                >
                  <Plus size={16} />
                </button>
              </div>
            ) : null}
          </div>
          {status && !external ? <p className="mt-4 text-sm text-muted-foreground">{status}</p> : null}
          {external ? (
            <div className="mt-4">
              <a
                href={external.url}
                target="_blank"
                rel="noopener"
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              >
                {fill(copy.orderOn, { site: external.site })}
                <ExternalLink size={16} aria-hidden="true" />
              </a>
              <p className="mt-2 text-center text-xs text-muted-foreground">{fill(copy.orderOffsite, { cook: shortName })}</p>
            </div>
          ) : (
            <>
              <button
                type="button"
                disabled={!selected.available || !priced}
                onClick={() => {
                  const result = addDish(selected, quantity);
                  if (result.status === "added") {
                    setAdded(true);
                    setNotice(null);
                  }
                  if (result.status === "cart_full") setNotice(fill(copy.cartFull, { max: result.maxLines }));
                }}
                className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:bg-placeholder disabled:text-muted-foreground"
              >
                {added ? (
                  <>
                    <Check size={17} aria-hidden="true" />
                    {locale === "pt" ? "Adicionado ao carrinho" : "Added to cart"}
                  </>
                ) : (
                  <>
                    {locale === "pt" ? "Adicionar ao carrinho" : "Add to cart"}
                    {priced ? ` · ${formatCents(selected.priceCents * quantity, locale)}` : ""}
                  </>
                )}
              </button>
              <span role="status" className="sr-only">
                {added ? copy.added : ""}
              </span>
              {notice ? <p className="mt-2 text-sm">{notice}</p> : null}
            </>
          )}
        </div>
      </div>
      {more.length > 0 ? (
        <section className="mt-9">
          <h2 className="mb-4 text-lg font-semibold">{locale === "pt" ? "Mais deste cozinheiro" : "More from this cook"}</h2>
          <ul className="grid grid-cols-2 items-stretch gap-3 md:grid-cols-4 md:gap-5">
            {more.map(({ dish: item, sizes: itemSizes }) => {
              const itemMeta = MENU_META[item.id];
              const summary = cardSummary(itemSizes, locale);
              const itemName = text(item.name, locale);
              return (
                <li key={itemMeta?.group ?? item.id} className="h-full min-w-0">
                  <DishCard
                    dish={item}
                    locale={locale}
                    href={`/dishes/${item.id}`}
                    addLabel={fill(locale === "pt" ? "Ver {name}" : "View {name}", { name: itemName })}
                    unavailableLabel={copy.unavailable}
                    cookName={cook.displayName}
                    cookHref={`/cooks/${cook.id}`}
                    priceLabel={summary.priceLabel}
                    sizeLabel={summary.sizeLabel}
                    chooseSizeHref={external ? undefined : `/dishes/${item.id}`}
                    externalHref={external?.url}
                    externalLabel={external ? fill(copy.orderOn, { site: external.site }) : undefined}
                    photoFit={itemMeta?.photoFit}
                    photoPosition={itemMeta?.photoPosition}
                    onOpen={onOpenDish ? () => onOpenDish(item.id) : undefined}
                  />
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
