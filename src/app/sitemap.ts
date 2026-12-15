import type { MetadataRoute } from "next";
import { RECIPES, recipePath } from "@/features/recipes";
import { MENU_META } from "@/data/mock/holiday-menu";
import { getSiteUrl } from "@/lib/env.public";
import { getCatalogueAdapter } from "@/services/catalogue";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl().replace(/\/$/, "");
  const latest = RECIPES.map((recipe) => recipe.published)
    .sort()
    .at(-1);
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
  const catalogue = getCatalogueAdapter();
  const [cooks, dishes] = await Promise.all([catalogue.listCooks(), catalogue.listDishes()]);
  const active = cooks.filter((cook) => cook.active);
  const activeIds = new Set(active.map((cook) => cook.id));
  const absolute = (path: string) => (path.startsWith("http") ? path : `${siteUrl}${path}`);
  const cookPages: MetadataRoute.Sitemap = active.map((cook) => ({
    url: `${siteUrl}/cooks/${cook.id}`,
    changeFrequency: "weekly",
    priority: 0.6,
    images: cook.imagePath ? [absolute(cook.imagePath)] : undefined,
  }));
  // One URL per dish: size variants share the main dish page as canonical.
  const dishPages: MetadataRoute.Sitemap = dishes
    .filter((dish) => dish.imagePath && dish.available && activeIds.has(dish.cookId))
    .filter((dish) => (MENU_META[dish.id]?.group ?? dish.id) === dish.id)
    .map((dish) => ({
      url: `${siteUrl}/dishes/${dish.id}`,
      changeFrequency: "weekly",
      priority: 0.5,
      images: dish.imagePath ? [absolute(dish.imagePath)] : undefined,
    }));
  return [...pages, ...cookPages, ...dishPages, ...recipes];
}
