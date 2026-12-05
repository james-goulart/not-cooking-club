import type { Metadata } from "next";
import { CatalogueBoundary, CatalogueError, CatalogueHome } from "@/features/catalogue";
import { homeMetadata, isUsingMockCatalogue } from "@/features/catalogue/indexing";
import { catalogueMessages } from "@/features/catalogue/i18n";
import { getSiteUrl } from "@/lib/env.public";
import { getCatalogueAdapter, mockCatalogueAdapter } from "@/services/catalogue";

export async function generateMetadata(): Promise<Metadata> {
  const copy = catalogueMessages.pt;
  return homeMetadata({
    siteUrl: getSiteUrl(),
    appEnv: process.env.APP_ENV,
    usingMockCatalogue: isUsingMockCatalogue(getCatalogueAdapter(), mockCatalogueAdapter),
    title: `${copy.headline} · Nothing to Eat Club`,
    description: copy.intro,
  });
}

export default async function HomePage() {
  const loaded = await loadHome();
  if (!loaded) return <CatalogueError />;
  return (
    <CatalogueBoundary>
      <CatalogueHome cooks={loaded.cooks} dishes={loaded.dishes} />
    </CatalogueBoundary>
  );
}

async function loadHome() {
  try {
    const catalogue = getCatalogueAdapter();
    const [cooks, dishes] = await Promise.all([catalogue.listCooks(), catalogue.listDishes()]);
    const activeIds = new Set(cooks.map((cook) => cook.id));
    return { cooks, dishes: dishes.filter((dish) => activeIds.has(dish.cookId)) };
  } catch {
    return null;
  }
}
