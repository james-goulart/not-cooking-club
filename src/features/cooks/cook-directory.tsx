"use client";

import Link from "next/link";
import type { CookPublic, Dish } from "@/domain";
import { text } from "@/domain";
import { cookMetaFor, shortCookName } from "@/data/mock/cook-meta";
import { displayImageSrc } from "@/features/catalogue/facts";
import { cookMessages } from "@/features/cooks/i18n";
import { useLocale } from "@/features/i18n";

export function CookDirectory({ cooks }: { cooks: CookPublic[]; dishes?: Dish[] }) {
  const { locale } = useLocale();
  const copy = cookMessages[locale];
  return (
    <div className="py-2 pb-16 md:py-6">
      <h1 className="mb-8 text-3xl font-semibold tracking-tight md:text-4xl">{copy.meetTitle}</h1>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-4">
        {cooks.map((cook) => (
          <li key={cook.id} className="h-full">
            <DirectoryCard cook={cook} locale={locale} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function DirectoryCard({ cook, locale }: { cook: CookPublic; locale: "pt" | "en" }) {
  const copy = cookMessages[locale];
  const meta = cookMetaFor(cook.id);
  const href = `/cooks/${cook.id}`;
  const src = displayImageSrc(cook.imagePath, "card");
  const summary = meta?.summary ?? text(cook.bio, locale);
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl bg-card text-card-foreground">
      <Link href={href} className="block" tabIndex={-1} aria-hidden="true">
        <div className="flex aspect-[4/5] w-full items-center justify-center overflow-hidden bg-placeholder text-4xl font-semibold text-muted-foreground">
          {src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={src} alt="" loading="lazy" decoding="async" className="size-full object-cover" />
          ) : (
            cook.displayName.charAt(0)
          )}
        </div>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <h2 className="text-base font-semibold leading-6">
          <Link href={href} className="hover:text-primary">
            {cook.displayName}
          </Link>
        </h2>
        <p className="mt-1 text-xs text-muted-foreground">{meta?.cuisine ?? `${cook.neighborhood}, ${cook.city}`}</p>
        <p className="mt-3 line-clamp-3 text-sm leading-6">{summary}</p>
        <Link href={href} className="mt-auto inline-flex min-h-11 items-center pt-4 text-sm font-medium text-primary">
          {copy.seeDishes.replace("{name}", shortCookName(cook.displayName))} →
        </Link>
      </div>
    </article>
  );
}
