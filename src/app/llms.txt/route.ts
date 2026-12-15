import { RECIPES, recipePath } from "@/features/recipes";
import { getSiteUrl } from "@/lib/env.public";

export const dynamic = "force-static";

/** llms.txt: a plain-text map of the recipe pages for AI assistants (https://llmstxt.org). */
export function GET() {
  const siteUrl = getSiteUrl().replace(/\/$/, "");
  const lines = [
    "# Not Cooking Club",
    "",
    "> Not Cooking Club is a marketplace in Lisbon where home cooks sell homemade food. The site also publishes home recipes from its chefs and from the home cooks who taught them, each with the cook's own tips.",
    "",
    "## Pages",
    "",
    `- [Cooks](${siteUrl}/cooks): the home cooks who sell food on Not Cooking Club`,
    `- [How it works](${siteUrl}/how-it-works): how ordering from a cook works`,
    `- [Recipes](${siteUrl}/recipes): the full recipe catalog`,
    "",
    "## Recipes",
    "",
    ...RECIPES.map((recipe) => `- [${recipe.title}](${siteUrl}${recipePath(recipe)}): ${recipe.summary}`),
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
