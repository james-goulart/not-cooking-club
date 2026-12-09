import Link from "next/link";
import type { CookPublic, Locale } from "@/domain";
import { text } from "@/domain";
import { ImageFrame } from "@/components/image-frame";
import { displayImageSrc, publicImageSrc } from "@/features/catalogue/facts";

const imageFallback: Record<Locale, string> = {
  pt: "Fotografia por chegar",
  en: "Photograph pending",
};

export interface CookCardProps {
  cook: CookPublic;
  locale: Locale;
  href: string;
  imageFallbackLabel?: string;
}

export function CookCard({ cook, locale, href, imageFallbackLabel }: CookCardProps) {
  return (
    <article className="flex min-w-0 gap-4 border border-border bg-card p-4">
      <ImageFrame
        src={displayImageSrc(cook.imagePath, "card")}
        fallbackSrc={publicImageSrc(cook.imagePath)}
        alt={cook.displayName}
        fallbackLabel={imageFallbackLabel ?? imageFallback[locale]}
        ratio="square"
        className="w-20 shrink-0 sm:w-28"
      />
      <div className="flex min-w-0 flex-col gap-1">
        <h2 className="text-lg font-medium">
          <Link href={href} className="underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
            {cook.displayName}
          </Link>
        </h2>
        <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
          {cook.neighborhood}, {cook.city}
        </p>
        <p className="text-sm leading-relaxed">{text(cook.bio, locale)}</p>
      </div>
    </article>
  );
}
