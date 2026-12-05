import type { CurrencyCode } from "@/domain/money";
import type { LocalizedText } from "@/domain/locale";

export const ALLERGENS = [
  "gluten",
  "crustaceans",
  "eggs",
  "fish",
  "peanuts",
  "soy",
  "milk",
  "nuts",
  "celery",
  "mustard",
  "sesame",
  "sulphites",
  "lupin",
  "molluscs",
] as const;

export type Allergen = (typeof ALLERGENS)[number];

export interface Dish {
  id: string;
  slug: string;
  cookId: string;
  name: LocalizedText;
  description: LocalizedText;
  priceCents: number;
  currency: CurrencyCode;
  servings: number;
  allergens: Allergen[];
  available: boolean;
  imagePath: string | null;
}
