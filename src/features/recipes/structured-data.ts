import type { Metadata } from "next";
import { organizationId } from "@/features/shell/site-schema";
import type { Recipe } from "./types";

export function recipePath(recipe: Recipe): string {
  return `/recipes/${recipe.collection}/${recipe.slug}`;
}

function absolute(siteUrl: string, path: string): string {
  return `${siteUrl.replace(/\/+$/, "")}${path}`;
}

export function recipeMetadata(recipe: Recipe, siteUrl: string, appEnv: string | undefined): Metadata {
  const canonical = absolute(siteUrl, recipePath(recipe));
  const index = appEnv === "production";
  const title = `${recipe.title} · Not Cooking Club`;
  return {
    title,
    description: recipe.summary,
    alternates: { canonical },
    robots: index ? { index: true, follow: true } : { index: false, follow: false },
    openGraph: {
      title: recipe.title,
      description: recipe.summary,
      url: canonical,
      locale: "en_GB",
      type: "article",
      images: recipe.hero ? [{ url: absolute(siteUrl, recipe.hero.src), width: recipe.hero.width, height: recipe.hero.height, alt: recipe.hero.alt }] : undefined,
      publishedTime: recipe.published,
      authors: [recipe.cook],
    },
    twitter: {
      card: recipe.hero ? "summary_large_image" : "summary",
      title: recipe.title,
      description: recipe.summary,
      images: recipe.hero ? [absolute(siteUrl, recipe.hero.src)] : undefined,
    },
  };
}

export function recipeJsonLd(recipe: Recipe, siteUrl: string): Record<string, unknown>[] {
  const url = absolute(siteUrl, recipePath(recipe));
  const images = [recipe.hero?.src, recipe.stepPhoto?.src].filter((src): src is string => Boolean(src)).map((src) => absolute(siteUrl, src));
  const cook = { "@type": "Person", name: recipe.cook, description: `${recipe.writer}'s mom, a home cook in St Petersburg` };
  return [
    {
      "@context": "https://schema.org",
      "@type": "Recipe",
      name: recipe.title,
      description: recipe.summary,
      url,
      mainEntityOfPage: url,
      inLanguage: "en",
      image: images.length ? images : undefined,
      author: cook,
      datePublished: recipe.published,
      dateModified: recipe.published,
      recipeYield: recipe.yield,
      prepTime: recipe.prepTime,
      cookTime: recipe.cookTime,
      totalTime: recipe.totalTime,
      recipeCategory: recipe.category,
      recipeCuisine: recipe.cuisine,
      keywords: recipe.keywords.join(", "),
      recipeIngredient: [
        ...recipe.ingredients.map((ingredient) => (ingredient.amount ? `${ingredient.amount} ${ingredient.item.toLowerCase()}` : ingredient.item)),
        ...(recipe.glaze ? [`Glaze: ${recipe.glaze}`] : []),
      ],
      recipeInstructions: recipe.method.map((text, index) => ({ "@type": "HowToStep", position: index + 1, text })),
      publisher: { "@type": "Organization", "@id": organizationId(siteUrl), name: "Not Cooking Club", url: siteUrl },
    },
    ...(recipe.questions?.length
      ? [
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: recipe.questions.map((item) => ({
              "@type": "Question",
              name: item.question,
              acceptedAnswer: { "@type": "Answer", text: item.answer },
            })),
          },
        ]
      : []),
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Not Cooking Club", item: absolute(siteUrl, "/") },
        { "@type": "ListItem", position: 2, name: "Recipes", item: absolute(siteUrl, "/recipes") },
        { "@type": "ListItem", position: 3, name: recipe.title, item: url },
      ],
    },
  ];
}
