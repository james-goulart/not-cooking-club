import Link from "next/link";
import { Plus } from "lucide-react";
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
  photoFit?: "cover" | "contain";
  photoPosition?: string;
  chooseSizeHref?: string;
  sizeOptions?: DishSizeOption[];
}

export interface DishSizeOption {
  id: string;
  label: string;
  priceCents: number;
  available: boolean;
  addLabel: string;
  onAdd?: () => void;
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
  photoFit,
  photoPosition,
  chooseSizeHref,
  sizeOptions,
}: DishCardProps) {
  const name = text(dish.name, locale);
  const comingSoon = Boolean(priceLabel);
  const badge = !dish.available && !comingSoon ? unavailableLabel : tag;

  return (
    <article aria-label={name} className={`flex min-w-0 flex-col overflow-hidden rounded-2xl bg-card ${!dish.available && !comingSoon ? "opacity-50" : ""}`}>
      <div className="relative">
        <Link href={href} aria-label={`View ${name}`} className="block">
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
          <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-card px-2.5 py-1 text-[10px] font-medium text-foreground">
            {badge}
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-3 md:p-4">
        <h2 className="line-clamp-2 text-sm leading-5 font-semibold md:text-base">
          <Link href={href} className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
            {name}
          </Link>
        </h2>
        {cookName && cookHref ? (
          <Link href={cookHref} className="mt-1 text-xs leading-5 text-muted-foreground hover:text-primary">
            {cookName}
          </Link>
        ) : null}
        {sizeOptions && sizeOptions.length > 1 ? (
          <ul className="mt-3 flex flex-col gap-1">
            {sizeOptions.map((option) => (
              <li key={option.id} className="flex items-center justify-between gap-2">
                <span className="min-w-0 text-[11px] leading-4 text-muted-foreground">{option.label}</span>
                <span className="shrink-0 text-xs font-medium">{euroLabel(option.priceCents)}</span>
                {option.available && option.onAdd ? (
                  <button
                    type="button"
                    aria-label={option.addLabel}
                    onClick={option.onAdd}
                    className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-colors hover:bg-primary/90"
                  >
                    <Plus size={16} aria-hidden="true" />
                  </button>
                ) : (
                  <span className="size-9 shrink-0" aria-hidden="true" />
                )}
              </li>
            ))}
          </ul>
        ) : (
        <div className="mt-auto flex items-end justify-between gap-1 pt-4">
          <div className="min-w-0">
            <p className={`text-xs md:text-sm ${comingSoon ? "text-muted-foreground" : "font-medium"}`}>{priceLabel ?? euroLabel(dish.priceCents)}</p>
            {sizeLabel ? <p className="mt-1 text-[10px] leading-4 text-muted-foreground md:text-xs">{sizeLabel}</p> : null}
          </div>
          {dish.available && chooseSizeHref ? (
            <Link
              href={chooseSizeHref}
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
