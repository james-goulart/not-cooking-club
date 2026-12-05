import { notFound } from "next/navigation";
import { CookProfile } from "@/features/cooks";
import { getCatalogueAdapter } from "@/services/catalogue";

export async function generateStaticParams() {
  const cooks = await getCatalogueAdapter().listCooks();
  return cooks.map((cook) => ({ cookId: cook.id }));
}

export default async function CookPage({ params }: { params: Promise<{ cookId: string }> }) {
  const { cookId } = await params;
  const catalogue = getCatalogueAdapter();
  const cook = await catalogue.getCook(cookId);
  if (!cook || !cook.active) notFound();
  const dishes = await catalogue.listDishes({ cookId });
  return <CookProfile cook={cook} dishes={dishes} />;
}
