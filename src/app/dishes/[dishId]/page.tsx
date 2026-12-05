import { notFound } from "next/navigation";
import { DishDetail } from "@/features/catalogue";
import { getCatalogueAdapter } from "@/services/catalogue";

export async function generateStaticParams() {
  const dishes = await getCatalogueAdapter().listDishes();
  return dishes.map((dish) => ({ dishId: dish.id }));
}

export default async function DishPage({ params }: { params: Promise<{ dishId: string }> }) {
  const { dishId } = await params;
  const catalogue = getCatalogueAdapter();
  const dish = await catalogue.getDish(dishId);
  if (!dish) notFound();
  const cook = await catalogue.getCook(dish.cookId);
  if (!cook) notFound();
  return <DishDetail dish={dish} cook={cook} />;
}
