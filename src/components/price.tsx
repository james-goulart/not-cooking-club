import { formatCents, type Locale } from "@/domain";
import { cn } from "cn";

export interface PriceProps {
  cents: number;
  locale: Locale;
  className?: string;
}

export function Price({ cents, locale, className }: PriceProps) {
  return <span className={cn("tabular-nums", className)}>{formatCents(cents, locale)}</span>;
}
