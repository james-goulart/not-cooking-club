"use client";

import Link from "next/link";
import type { CookPublic, Dish } from "@/domain";
import { DishDetails } from "@/features/catalogue/dish-details";
import { catalogueMessages } from "@/features/catalogue/i18n";
import { useLocale } from "@/features/i18n";

/** Standalone dish page (direct links, search engines). Same layout as the dish pop-up. */
export function DishDetail({ dish, cook, sizes = [dish], dishes = [] }: { dish: Dish; cook: CookPublic; sizes?: Dish[]; dishes?: readonly Dish[] }) {
  const { locale } = useLocale();
  const copy = catalogueMessages[locale];
  return (
    <article className="flex min-w-0 flex-col gap-6 py-2 pb-16 md:py-6">
      <Link href="/" className="inline-flex min-h-tap w-fit items-center text-sm underline-offset-4 hover:underline">
        ← {copy.back}
      </Link>
      <div className="rounded-2xl bg-card p-5 text-card-foreground md:p-8">
        <DishDetails dish={dish} cook={cook} sizes={sizes} dishes={dishes} />
      </div>
    </article>
  );
}
