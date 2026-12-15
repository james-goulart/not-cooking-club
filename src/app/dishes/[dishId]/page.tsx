import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DishDetail } from "@/features/catalogue";
import { MENU_META, sizesFor } from "@/data/mock/holiday-menu";
import { dishMetadata } from "@/features/catalogue/indexing";
import { getSiteUrl } from "@/lib/env.public";
import { getCatalogueAdapter, isLiveCatalogueConfigured } from "@/services/catalogue";

async function loadDish(dishId: string) {
  const catalogue = getCatalogueAdapter();
  const dish = await catalogue.getDish(dishId);
  if (!dish?.imagePath) return null;
  const cook = await catalogue.getCook(dish.cookId);
  if (!cook?.active) return null;
  return { dish, cook };
}

export async function generateStaticParams() {
  const catalogue = getCatalogueAdapter();
  const [dishes, cooks] = await Promise.all([catalogue.listDishes(), catalogue.listCooks()]);
  const activeIds = new Set(cooks.map((cook) => cook.id));
  return dishes.filter((dish) => dish.imagePath && activeIds.has(dish.cookId)).map((dish) => ({ dishId: dish.id }));
}

export async function generateMetadata({ params }: PageProps<"/dishes/[dishId]">): Promise<Metadata> {
  const { dishId } = await params;
  const loaded = await loadDish(dishId);
  if (!loaded) notFound();
  return dishMetadata({
    dish: loaded.dish,
    cook: loaded.cook,
    canonicalDishId: MENU_META[loaded.dish.id]?.group ?? loaded.dish.id,
    siteUrl: getSiteUrl(),
    appEnv: process.env.APP_ENV,
    usingMockCatalogue: !isLiveCatalogueConfigured(),
  });
}

export default async function DishPage({ params }: PageProps<"/dishes/[dishId]">) {
  const { dishId } = await params;
  const loaded = await loadDish(dishId);
  if (!loaded) notFound();
  const dishes = await getCatalogueAdapter().listDishes({
    cookId: loaded.cook.id,
  });
  const sizes = sizesFor(loaded.dish.id, dishes);
  return <DishDetail dish={loaded.dish} cook={loaded.cook} sizes={sizes.length ? sizes : [loaded.dish]} dishes={dishes} />;
}
