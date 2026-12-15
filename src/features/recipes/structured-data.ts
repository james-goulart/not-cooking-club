import type { Metadata } from "next";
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
      images: [{ url: absolute(siteUrl, recipe.hero.src), width: recipe.hero.width, height: recipe.hero.height, alt: recipe.hero.alt }],
    },
  };
}

export function recipeJsonLd(recipe: Recipe, siteUrl: string): Record<string, unknown>[] {
  const url = absolute(siteUrl, recipePath(recipe));
  const cook = { "@type": "Person", name: recipe.cook, description: `${recipe.writer}'s mom, a home cook in St Petersburg` };
  return [
    {
      "@context": "https://schema.org",
      "@type": "Recipe",
      name: recipe.title,
      description: recipe.summary,
      url,
      image: [recipe.hero.src, ...(recipe.stepPhoto ? [recipe.stepPhoto.src] : [])].map((src) => absolute(siteUrl, src)),
      author: cook,
      datePublished: recipe.published,
      recipeYield: recipe.yield,
      prepTime: recipe.prepTime,
      cookTime: recipe.cookTime,
      recipeCategory: recipe.category,
      recipeCuisine: recipe.cuisine,
      keywords: recipe.keywords.join(", "),
      recipeIngredient: [
        ...recipe.ingredients.map((ingredient) => `${ingredient.amount} ${ingredient.item.toLowerCase()}`),
        ...(recipe.glaze ? [`Glaze: ${recipe.glaze}`] : []),
      ],
      recipeInstructions: recipe.method.map((text, index) => ({ "@type": "HowToStep", position: index + 1, text })),
      publisher: { "@type": "Organization", name: "Not Cooking Club", url: siteUrl },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: recipe.questions.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: { "@type": "Answer", text: item.answer },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Not Cooking Club", item: absolute(siteUrl, "/") },
        { "@type": "ListItem", position: 2, name: recipe.title, item: url },
      ],
    },
  ];
}
