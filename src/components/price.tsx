import { formatCents, type Locale } from "@/domain";

export interface PriceProps {
  cents: number;
  locale: Locale;
  className?: string;
}

export function Price({ cents, locale, className }: PriceProps) {
  return <span className={className}>{formatCents(cents, locale)}</span>;
}
