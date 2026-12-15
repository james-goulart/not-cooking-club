import type { Metadata } from "next";
import { RECIPES, RecipeCatalog, recipeCatalogJsonLd, recipeCatalogMetadata } from "@/features/recipes";
import { getSiteUrl } from "@/lib/env.public";

export function generateMetadata(): Metadata {
  return recipeCatalogMetadata(getSiteUrl(), process.env.APP_ENV);
}

export default function RecipesPage() {
  const recipes = [...RECIPES].sort((a, b) => b.published.localeCompare(a.published));
  return <RecipeCatalog recipes={recipes} jsonLd={recipeCatalogJsonLd(recipes, getSiteUrl())} />;
}
