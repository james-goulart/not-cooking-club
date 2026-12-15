import type { MetadataRoute } from "next";
import { RECIPES, recipePath } from "@/features/recipes";
import { getSiteUrl } from "@/lib/env.public";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl().replace(/\/$/, "");
  const latest = RECIPES.map((recipe) => recipe.published).sort().at(-1);
  const pages: MetadataRoute.Sitemap = ["/", "/cooks", "/recipes", "/how-it-works"].map((path) => ({
    url: `${siteUrl}${path === "/" ? "" : path}`,
    changeFrequency: "weekly",
    priority: path === "/" ? 1 : 0.7,
    ...(path === "/recipes" ? { lastModified: latest } : {}),
  }));
  const recipes: MetadataRoute.Sitemap = RECIPES.map((recipe) => ({
    url: `${siteUrl}${recipePath(recipe)}`,
    lastModified: recipe.published,
    changeFrequency: "monthly",
    priority: 0.6,
    images: recipe.hero ? [`${siteUrl}${recipe.hero.src}`] : undefined,
  }));
  return [...pages, ...recipes];
}
