import Link from "next/link";
import type { CookPublic, Locale } from "@/domain";
import { text } from "@/domain";

export interface CookCardProps {
  cook: CookPublic;
  locale: Locale;
  href: string;
}

export function CookCard({ cook, locale, href }: CookCardProps) {
  return (
    <article className="flex flex-col gap-1">
      <h2 className="text-lg font-medium">
        <Link href={href} className="underline-offset-4 hover:underline">
          {cook.displayName}
        </Link>
      </h2>
      <p className="text-sm text-muted-foreground">
        {cook.neighborhood}, {cook.city}
      </p>
      <p className="text-sm">{text(cook.bio, locale)}</p>
    </article>
  );
}
