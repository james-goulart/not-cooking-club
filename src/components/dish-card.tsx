import Link from "next/link";
import type { Dish, Locale } from "@/domain";
import { text } from "@/domain";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/price";

export interface DishCardProps {
  dish: Dish;
  locale: Locale;
  href: string;
  addLabel: string;
  unavailableLabel: string;
  onAdd?: () => void;
}

export function DishCard({ dish, locale, href, addLabel, unavailableLabel, onAdd }: DishCardProps) {
  return (
    <article className="flex flex-col gap-3 rounded-xl border bg-card p-4 text-card-foreground">
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-base font-medium leading-snug">
          <Link href={href} className="underline-offset-4 hover:underline">
            {text(dish.name, locale)}
          </Link>
        </h2>
        <Price cents={dish.priceCents} locale={locale} className="shrink-0 font-medium" />
      </div>
      <p className="text-sm text-muted-foreground">{text(dish.description, locale)}</p>
      {dish.available && onAdd ? (
        <Button type="button" className="min-h-tap" onClick={onAdd}>
          {addLabel}
        </Button>
      ) : (
        <Badge variant="secondary" className="w-fit">
          {unavailableLabel}
        </Badge>
      )}
    </article>
  );
}
