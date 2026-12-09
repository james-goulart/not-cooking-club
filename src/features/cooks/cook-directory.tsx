"use client";

import Link from "next/link";
import type { CookPublic, Dish } from "@/domain";
import { CookCard } from "@/components";
import { useLocale } from "@/features/i18n";

export function CookDirectory({ cooks, dishes }: { cooks: CookPublic[]; dishes: Dish[] }) {
  const { locale } = useLocale();
  return (
    <div className="flex flex-col gap-8">
      <header className="flex max-w-2xl flex-col gap-2">
        <h1 className="text-4xl font-semibold tracking-tight">{locale === "pt" ? "Cozinheiros" : "Cooks"}</h1>
        <p className="text-muted-foreground">
          {locale === "pt"
            ? "Quatro cozinhas à volta de Lisboa. Cada uma trata da sua comida e dos seus alergénios."
            : "Four kitchens around Lisbon. Each cook is responsible for their own food and allergens."}
        </p>
      </header>
      <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        {cooks.map((cook) => {
          const count = dishes.filter((dish) => dish.cookId === cook.id).length;
          return (
            <li key={cook.id} className="flex flex-col gap-2">
              <CookCard cook={cook} locale={locale} href={`/cooks/${cook.id}`} />
              <p className="text-sm text-muted-foreground">
                {count} {locale === "pt" ? "pratos" : "dishes"}
              </p>
              <Link href={`/cooks/${cook.id}`} className="text-sm font-medium text-primary underline-offset-4 hover:underline">
                {locale === "pt" ? "Ver o menu" : "See the menu"}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
