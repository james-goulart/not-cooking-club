import type React from "react";
import Link from "next/link";
import { ExternalLink, Plus } from "lucide-react";
import type { Dish, Locale } from "@/domain";
import { text } from "@/domain";
import { ImageFrame } from "@/components/image-frame";
import { displayImageSrc, publicImageSrc } from "@/features/catalogue/facts";

const imageFallback: Record<Locale, string> = {
  pt: "Fotografia por chegar",
  en: "Photograph pending",
};

export interface DishCardProps {
  dish: Dish;
  locale: Locale;
  href: string;
  addLabel: string;
  unavailableLabel: string;
  onAdd?: () => void;
  imageFallbackLabel?: string;
  cookName?: string;
  cookHref?: string;
  tag?: string | null;
  priceLabel?: string;
  sizeLabel?: string | null;
  chooseSizeHref?: string;
  /** Cooks who sell in their own shop: the card links out instead of adding. */
  externalHref?: string;
  externalLabel?: string;
  /** Short line under the external order button, e.g. "You order and pay on Farm to Home's own site." */
  externalNote?: string;
  /** Opens the dish in place (pop-up). The links keep their href for crawlers and new tabs. */
  onOpen?: () => void;
  photoFit?: "cover" | "contain";
  photoPosition?: string;
}

export function DishCard({
  dish,
  locale,
  href,
  addLabel,
  unavailableLabel,
  onAdd,
  imageFallbackLabel,
  cookName,
  cookHref,
  tag,
  priceLabel,
  sizeLabel,
  chooseSizeHref,
  externalHref,
  externalLabel,
  externalNote,
  onOpen,
  photoFit = "cover",
  photoPosition = "center",
}: DishCardProps) {
  const name = text(dish.name, locale);
  const comingSoon = priceLabel === "Price coming soon" || priceLabel === "Preço em breve";
  const soldOut = !dish.available && !comingSoon;
  const badge = soldOut ? unavailableLabel : tag;
  const openInPlace = onOpen
    ? (event: React.MouseEvent<HTMLAnchorElement>) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
        event.preventDefault();
        onOpen();
      }
    : undefined;
  const plusHref = externalHref ? null : (chooseSizeHref ?? (dish.available && !onAdd ? href : null));

  return (
    <article aria-label={name} className={`flex h-full min-w-0 flex-col overflow-hidden rounded-2xl bg-card ${soldOut ? "opacity-50" : ""}`}>
      <div className="relative">
        <Link onClick={openInPlace} href={href} aria-label={`View ${name}`} className="block">
          <ImageFrame
            src={displayImageSrc(dish.imagePath, "card")}
            fallbackSrc={publicImageSrc(dish.imagePath)}
            alt={name}
            fallbackLabel={imageFallbackLabel ?? imageFallback[locale]}
            ratio="landscape"
            objectFit={photoFit}
            objectPosition={photoPosition}
          />
        </Link>
        {badge ? (
          <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-card px-2.5 py-1 text-[10px] font-medium text-foreground">{badge}</span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-3 md:p-4">
        <h2 className="line-clamp-2 text-sm leading-5 font-semibold md:text-base">
          <Link onClick={openInPlace} href={href} className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
            {name}
          </Link>
        </h2>
        {cookName && cookHref ? (
          <Link href={cookHref} className="mt-1 line-clamp-1 text-xs leading-5 text-muted-foreground hover:text-primary">
            {cookName}
          </Link>
        ) : null}
        {externalHref ? (
          <div className="mt-auto pt-4">
            <div className="min-w-0">
              <p className={`text-xs md:text-sm ${comingSoon ? "text-muted-foreground" : "font-medium"}`}>{priceLabel ?? euroLabel(dish.priceCents)}</p>
              {sizeLabel ? <p className="mt-1 line-clamp-1 text-[10px] leading-4 text-muted-foreground md:text-xs">{sizeLabel}</p> : null}
            </div>
            {dish.available ? (
              <>
                <a
                  href={externalHref}
                  target="_blank"
                  rel="noopener"
                  className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full bg-primary px-3 py-2 text-center text-xs leading-tight font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  {externalLabel}
                  <ExternalLink size={14} aria-hidden="true" />
                </a>
                {externalNote ? <p className="mt-2 text-[11px] leading-4 text-muted-foreground">{externalNote}</p> : null}
              </>
            ) : null}
          </div>
        ) : (
          <div className="mt-auto flex items-end justify-between gap-1 pt-4">
            <div className="min-w-0">
              <p className={`text-xs md:text-sm ${comingSoon ? "text-muted-foreground" : "font-medium"}`}>{priceLabel ?? euroLabel(dish.priceCents)}</p>
              {sizeLabel ? <p className="mt-1 line-clamp-1 text-[10px] leading-4 text-muted-foreground md:text-xs">{sizeLabel}</p> : null}
            </div>
            {plusHref ? (
              <Link
                onClick={openInPlace}
                href={plusHref}
                aria-label={addLabel}
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-colors hover:bg-primary/90"
              >
                <Plus size={19} aria-hidden="true" />
              </Link>
            ) : dish.available && onAdd ? (
              <button
                type="button"
                aria-label={addLabel}
                onClick={onAdd}
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-colors hover:bg-primary/90"
              >
                <Plus size={19} aria-hidden="true" />
              </button>
            ) : null}
          </div>
        )}
      </div>
    </article>
  );
}

function euroLabel(cents: number): string {
  const euros = cents / 100;
  return `€${Number.isInteger(euros) ? euros.toFixed(0) : euros.toFixed(2)}`;
}
