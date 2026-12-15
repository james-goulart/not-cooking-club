import type { MetadataRoute } from "next";
import { RECIPES, recipePath } from "@/features/recipes";
import { getSiteUrl } from "@/lib/env.public";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl().replace(/\/$/, "");
  const pages: MetadataRoute.Sitemap = ["/", "/cooks", "/how-it-works"].map((path) => ({
    url: `${siteUrl}${path === "/" ? "" : path}`,
    changeFrequency: "weekly",
    priority: path === "/" ? 1 : 0.7,
  }));
  const recipes: MetadataRoute.Sitemap = RECIPES.map((recipe) => ({
    url: `${siteUrl}${recipePath(recipe)}`,
    lastModified: recipe.published,
    changeFrequency: "monthly",
    priority: 0.6,
  }));
  return [...pages, ...recipes];
}
