"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/utils";

/** Catalog groups shown as filter chips, in this order. */
export const CATALOG_GROUPS = ["Breakfast", "Soups", "Salads", "Starters", "Mains", "Sauces & preserves", "Baking & desserts"] as const;
export type CatalogGroup = (typeof CATALOG_GROUPS)[number];

export interface CatalogCard {
  key: string;
  href: string;
  title: string;
  author: string;
  summary: string;
  group: CatalogGroup;
  image?: { src: string; alt: string; width: number; height: number };
}

type Filter = "all" | CatalogGroup;

const shadow = "shadow-[0_22px_60px_-38px_rgba(21,23,26,0.38)] hover:shadow-[0_28px_70px_-36px_rgba(21,23,26,0.42)]";

function FilterChips({ groups, value, onChange }: { groups: CatalogGroup[]; value: Filter; onChange: (value: Filter) => void }) {
  const options: { value: Filter; label: string }[] = [{ value: "all", label: "All" }, ...groups.map((group) => ({ value: group, label: group }))];
  return (
    <fieldset>
      <legend className="text-sm font-semibold">Type</legend>
      <div className="mt-3 flex flex-wrap gap-2 lg:flex-col lg:items-start">
        {options.map((option) => {
          const active = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(option.value)}
              className={cn(
                "min-h-9 rounded-full border px-3.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:px-4 sm:text-sm",
                active ? "border-primary bg-primary text-primary-foreground" : "border-foreground/15 bg-card text-muted-foreground hover:border-foreground/30 hover:text-foreground",
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export function Card({ card, priority = false, titleAs: Title = "h2" }: { card: CatalogCard; priority?: boolean; titleAs?: "h2" | "h3" }) {
  return (
    <article className="h-full">
      <Link
        href={card.href}
        className={`group flex h-full flex-col rounded-xl bg-card p-1.5 transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary sm:p-2 ${shadow}`}
      >
        <div className="relative overflow-hidden rounded-lg">
          {card.image ? (
            <>
              <img
                src={card.image.src}
                alt={card.image.alt}
                width={card.image.width}
                height={card.image.height}
                loading={priority ? "eager" : "lazy"}
                fetchPriority={priority ? "high" : "auto"}
                className="aspect-[3/2] w-full object-cover transition-transform duration-300 group-hover:scale-[1.025] motion-reduce:transition-none"
              />
              <span className="absolute left-2 top-2 max-w-[calc(100%-1rem)] rounded-full bg-card px-2.5 py-1 text-[9px] font-semibold leading-4 sm:left-3 sm:top-3 sm:text-[10px]">
                {card.group}
              </span>
            </>
          ) : (
            <div className="flex aspect-[3/2] w-full items-center justify-center bg-background px-3 text-center">
              <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground sm:text-xs">{card.group}</span>
            </div>
          )}
        </div>
        <div className="flex grow flex-col px-1.5 pb-1.5 pt-3 sm:px-2 sm:pb-2">
          <p className="truncate text-[10px] leading-4 text-muted-foreground sm:text-xs">{card.author}</p>
          <Title className="mt-1 line-clamp-2 text-sm font-semibold leading-5 tracking-tight sm:text-base sm:leading-6">{card.title}</Title>
          <p className="mt-1.5 line-clamp-2 text-[11px] leading-4 text-muted-foreground sm:text-xs sm:leading-5">{card.summary}</p>
        </div>
      </Link>
    </article>
  );
}

export function CatalogGrid({ cards }: { cards: CatalogCard[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const groups = CATALOG_GROUPS.filter((group) => cards.some((card) => card.group === group));
  const visible = filter === "all" ? cards : cards.filter((card) => card.group === filter);

  return (
    <div className="lg:grid lg:grid-cols-[10rem_minmax(0,1fr)] lg:items-start lg:gap-8 xl:grid-cols-[11rem_minmax(0,1fr)] xl:gap-12">
      <aside aria-label="Browse recipes" className="mb-9 lg:sticky lg:top-24 lg:mb-0">
        <h2 className="text-xl font-semibold tracking-tight">Browse</h2>
        <div className="mt-6">
          <FilterChips groups={groups} value={filter} onChange={setFilter} />
        </div>
      </aside>

      <div className="min-w-0">
        <div className="mb-5 flex min-h-6 items-center justify-between gap-4 sm:mb-6">
          <p aria-live="polite" className="text-sm text-muted-foreground">
            {visible.length} {visible.length === 1 ? "recipe" : "recipes"}
          </p>
          {filter !== "all" ? (
            <button type="button" onClick={() => setFilter("all")} className="shrink-0 text-sm font-semibold underline decoration-foreground/20 underline-offset-4 hover:decoration-foreground">
              Clear filters
            </button>
          ) : null}
        </div>
        <section aria-label="Recipe list" className="grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((card, index) => (
            <Card key={card.key} card={card} priority={index === 0} />
          ))}
        </section>
      </div>
    </div>
  );
}
