import type { Metadata } from "next";
import { CookDirectory } from "@/features/cooks/cook-directory";
import { getCatalogueAdapter } from "@/services/catalogue";

export const metadata: Metadata = {
  title: "Meet the cooks · Not Cooking Club",
  description: "Chefs and home cooks around Lisbon: Italian family dishes, kimchi, Georgian food, gluten-free baking, macarons and Portuguese farm cooking.",
  alternates: { canonical: "/cooks" },
};

export default async function CooksPage() {
  const catalogue = getCatalogueAdapter();
  const [cooks, dishes] = await Promise.all([catalogue.listCooks(), catalogue.listDishes()]);
  return <CookDirectory cooks={cooks.filter((cook) => cook.active)} dishes={dishes} />;
}
