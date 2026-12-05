export const LOCALES = ["pt", "en"] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "pt";

export interface LocalizedText {
  pt: string;
  en: string;
}

export function isLocale(value: string): value is Locale {
  return value === "pt" || value === "en";
}

export function text(value: LocalizedText, locale: Locale): string {
  return value[locale];
}
