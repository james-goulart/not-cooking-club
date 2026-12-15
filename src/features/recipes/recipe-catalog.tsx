import type { Metadata } from "next";
import { CatalogGrid, type CatalogCard, type CatalogGroup } from "./catalog-grid";
import { recipePath } from "./structured-data";
import type { Recipe } from "./types";

const TITLE = "Recipes";
const INTRO =
  "Home recipes from the chefs on Not Cooking Club and from the home cooks who taught us. Each one comes with the cook's own tips. When a chef on the site makes the dish, you can order it from them instead.";

function absolute(siteUrl: string, path: string): string {
  return `${siteUrl.replace(/\/+$/, "")}${path}`;
}

export function recipeCatalogMetadata(siteUrl: string, appEnv: string | undefined): Metadata {
  const canonical = absolute(siteUrl, "/recipes");
  const index = appEnv === "production";
  return {
    title: `${TITLE} · Not Cooking Club`,
    description: INTRO,
    alternates: { canonical },
    robots: index ? { index: true, follow: true } : { index: false, follow: false },
    openGraph: { title: `${TITLE} · Not Cooking Club`, description: INTRO, url: canonical, locale: "en_GB", type: "website", images: [{ url: absolute(siteUrl, OG_IMAGE), width: 1200, height: 900, alt: "A stack of thin lacy blini" }] },
    twitter: { card: "summary_large_image", title: `${TITLE} · Not Cooking Club`, description: INTRO, images: [absolute(siteUrl, OG_IMAGE)] },
  };
}

const OG_IMAGE = "/recipes/blini.jpg";

export function recipeCatalogJsonLd(recipes: readonly Recipe[], siteUrl: string): Record<string, unknown>[] {
  return [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: TITLE,
      description: INTRO,
      url: absolute(siteUrl, "/recipes"),
      inLanguage: "en",
      isPartOf: { "@type": "WebSite", name: "Not Cooking Club", url: absolute(siteUrl, "/") },
      mainEntity: {
        "@type": "ItemList",
        itemListElement: recipes.map((recipe, index) => ({
          "@type": "ListItem",
          position: index + 1,
          url: absolute(siteUrl, recipePath(recipe)),
          name: recipe.title,
          image: recipe.hero ? absolute(siteUrl, recipe.hero.src) : undefined,
        })),
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Not Cooking Club", item: absolute(siteUrl, "/") },
        { "@type": "ListItem", position: 2, name: TITLE, item: absolute(siteUrl, "/recipes") },
      ],
    },
  ];
}

/** Up to `count` other recipes, same catalog group first, so every page links on to more recipes. */
export function relatedCards(recipe: Recipe, recipes: readonly Recipe[], count = 4): CatalogCard[] {
  const others = recipes.filter((item) => item !== recipe);
  const group = catalogGroup(recipe);
  const ordered = [...others.filter((item) => catalogGroup(item) === group && item.hero), ...others.filter((item) => catalogGroup(item) !== group && item.hero)];
  return toCatalogCards(ordered.slice(0, count));
}

/** The author line already names the cook, so cards drop the "Larisa's" prefix. */
function cardTitle(recipe: Recipe): string {
  const prefix = `${recipe.cook}'s `;
  if (!recipe.title.startsWith(prefix)) return recipe.title;
  const rest = recipe.title.slice(prefix.length);
  return rest.charAt(0).toUpperCase() + rest.slice(1);
}

const GROUP_BY_CATEGORY: Record<string, CatalogGroup> = {
  Breakfast: "Breakfast",
  Soup: "Soups",
  Salad: "Salads",
  Starter: "Starters",
  "Main course": "Mains",
  Sauce: "Sauces & preserves",
  Preserve: "Sauces & preserves",
  Dessert: "Baking & desserts",
  Baking: "Baking & desserts",
};

export function catalogGroup(recipe: Recipe): CatalogGroup {
  return GROUP_BY_CATEGORY[recipe.category] ?? "Mains";
}

/** Cards show the first sentence of the summary; the clamp keeps it to two lines. */
function cardSummary(summary: string): string {
  const end = summary.indexOf(". ");
  return end === -1 ? summary : summary.slice(0, end + 1);
}

export function toCatalogCards(recipes: readonly Recipe[]): CatalogCard[] {
  return recipes.map((recipe) => ({
    key: `${recipe.collection}/${recipe.slug}`,
    href: recipePath(recipe),
    title: cardTitle(recipe),
    author: recipe.authorLabel,
    summary: cardSummary(recipe.summary),
    group: catalogGroup(recipe),
    image: recipe.hero ? { src: recipe.hero.src, alt: recipe.hero.alt, width: recipe.hero.width, height: recipe.hero.height } : undefined,
  }));
}

export function RecipeCatalog({ recipes, jsonLd }: { recipes: readonly Recipe[]; jsonLd: Record<string, unknown>[] }) {
  return (
    <div lang="en" className="w-full py-4 sm:py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="mb-10 max-w-3xl sm:mb-12">
        <h1 className="text-5xl font-semibold tracking-tight sm:text-6xl">{TITLE}</h1>
        <p className="mt-6 max-w-2xl text-[15px] leading-7 text-muted-foreground sm:text-base sm:leading-8">{INTRO}</p>
      </header>
      <CatalogGrid cards={toCatalogCards(recipes)} />
    </div>
  );
}
