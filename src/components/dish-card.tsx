import Link from "next/link";
import type { Dish, Locale } from "@/domain";
import { text } from "@/domain";
import { ImageFrame } from "@/components/image-frame";
import { Price } from "@/components/price";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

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
}

export function DishCard({
  dish,
  locale,
  href,
  addLabel,
  unavailableLabel,
  onAdd,
  imageFallbackLabel,
}: DishCardProps) {
  const name = text(dish.name, locale);

  return (
    <article className="flex min-w-0 flex-col border border-border bg-card text-card-foreground">
      <ImageFrame
        src={dish.imagePath}
        alt={name}
        fallbackLabel={imageFallbackLabel ?? imageFallback[locale]}
        ratio="landscape"
      />
      <div className="flex flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-lg font-medium leading-snug">
            <Link href={href} className="underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
              {name}
            </Link>
          </h2>
          <Price cents={dish.priceCents} locale={locale} className="shrink-0 font-medium" />
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">{text(dish.description, locale)}</p>
        {dish.available && onAdd ? (
          <Button type="button" className="min-h-tap w-full sm:w-auto" onClick={onAdd}>
            {addLabel}
          </Button>
        ) : (
          <Badge variant="secondary" className="w-fit">
            {unavailableLabel}
          </Badge>
        )}
      </div>
    </article>
  );
}
