import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cookMetadata, isUsingMockCatalogue } from "@/features/catalogue/indexing";
import { CookProfile } from "@/features/cooks";
import { getSiteUrl } from "@/lib/env.public";
import { getCatalogueAdapter, mockCatalogueAdapter } from "@/services/catalogue";

async function loadCook(cookId: string) {
  const catalogue = getCatalogueAdapter();
  const cook = await catalogue.getCook(cookId);
  if (!cook?.active) return null;
  const dishes = await catalogue.listDishes({ cookId });
  return { cook, dishes };
}

export async function generateStaticParams() {
  const cooks = await getCatalogueAdapter().listCooks();
  return cooks.map((cook) => ({ cookId: cook.id }));
}

export async function generateMetadata({ params }: PageProps<"/cooks/[cookId]">): Promise<Metadata> {
  const { cookId } = await params;
  const loaded = await loadCook(cookId);
  if (!loaded) notFound();
  return cookMetadata({
    cook: loaded.cook,
    siteUrl: getSiteUrl(),
    appEnv: process.env.APP_ENV,
    usingMockCatalogue: isUsingMockCatalogue(getCatalogueAdapter(), mockCatalogueAdapter),
  });
}

export default async function CookPage({ params }: PageProps<"/cooks/[cookId]">) {
  const { cookId } = await params;
  const loaded = await loadCook(cookId);
  if (!loaded) notFound();
  return <CookProfile cook={loaded.cook} dishes={loaded.dishes} />;
}
