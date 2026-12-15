import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RECIPES, RecipePage, getRecipe, recipeJsonLd, recipeMetadata, relatedCards } from "@/features/recipes";
import { getSiteUrl } from "@/lib/env.public";

export const dynamicParams = false;

export function generateStaticParams() {
  return RECIPES.filter((recipe) => recipe.collection === "larisa").map((recipe) => ({ slug: recipe.slug }));
}

export async function generateMetadata({ params }: PageProps<"/recipes/larisa/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const recipe = getRecipe("larisa", slug);
  if (!recipe) notFound();
  return recipeMetadata(recipe, getSiteUrl(), process.env.APP_ENV);
}

export default async function LarisaRecipePage({ params }: PageProps<"/recipes/larisa/[slug]">) {
  const { slug } = await params;
  const recipe = getRecipe("larisa", slug);
  if (!recipe) notFound();
  return <RecipePage recipe={recipe} jsonLd={recipeJsonLd(recipe, getSiteUrl())} related={relatedCards(recipe, RECIPES)} />;
}
