import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { CookPublic, Dish } from "@/domain";
import { text } from "@/domain";
import { menuCards } from "@/data/mock/holiday-menu";
import { displayImageSrc } from "@/features/catalogue/facts";

export function CatalogHero({
  cooks,
  dishes,
  headline,
  eyebrow,
  intro,
  meetCooks,
}: {
  cooks: CookPublic[];
  dishes: Dish[];
  headline: string;
  eyebrow: string;
  intro: string;
  meetCooks: string;
}) {
  return (
    <section className="pb-8 pt-2 md:pb-10 lg:grid lg:grid-cols-2 lg:items-center lg:gap-12">
      <div
        className="flex snap-x snap-mandatory gap-3 overflow-x-auto rounded-3xl md:gap-6 lg:order-2 lg:grid lg:max-h-[520px] lg:grid-cols-[minmax(0,calc((100%_-_12px)*8/13_+_48px/13))_minmax(0,1fr)] lg:grid-rows-2 lg:gap-3 lg:overflow-hidden lg:rounded-none"
        aria-label="Holiday dishes"
      >
        {menuCards(dishes.filter((dish) => dish.imagePath))
          .slice(0, 3)
          .map((card, index) => (
          <div
            key={card.dish.id}
            className={`aspect-[4/3] w-[78%] shrink-0 snap-start overflow-hidden rounded-3xl md:aspect-[16/10] md:w-[calc((100%-3rem)/3)] lg:w-full lg:rounded-[24px] ${index === 0 ? "lg:row-span-2 lg:aspect-[4/5]" : "lg:col-start-2 lg:aspect-square"}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={displayImageSrc(card.dish.imagePath, index === 0 ? "full" : "card") ?? ""}
              alt={text(card.dish.name, "en")}
              width={960}
              height={720}
              decoding="async"
              loading={index === 0 ? "eager" : "lazy"}
              fetchPriority={index === 0 ? "high" : "low"}
              className="h-full w-full object-cover"
            />
          </div>
        ))}
      </div>
      <div className="mt-8 max-w-[680px] md:mt-10 lg:order-1 lg:mt-0">
        <h1 className="text-3xl leading-tight font-semibold tracking-tight md:text-[42px]">{headline}</h1>
        <p className="mt-4 text-sm font-medium text-primary">{eyebrow}</p>
        <p className="mt-3 text-sm leading-7 text-muted-foreground md:text-base">{intro}</p>
        <Link href="/cooks" className="mt-5 inline-flex min-h-11 items-center gap-3 text-sm font-medium">
          <span className="flex -space-x-3">
            {cooks.map((cook) => (
              <span
                key={cook.id}
                className="inline-flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-background bg-placeholder text-sm font-medium text-muted-foreground"
              >
                {cook.imagePath ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={displayImageSrc(cook.imagePath, "card") ?? ""} alt="" width={80} height={80} decoding="async" loading="lazy" className="size-full object-cover" />
                ) : (
                  cook.displayName.charAt(0)
                )}
              </span>
            ))}
          </span>
          {meetCooks} <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
