import type { Metadata } from "next";
import { CookDirectory } from "@/features/cooks/cook-directory";
import { getCatalogueAdapter } from "@/services/catalogue";

export const metadata: Metadata = {
  title: "Cooks · Not Cooking Club",
  description: "Vita Gnevko, Kirill · Keer Club, Mr. Nonno, and Anna · Homemade Kimchi Lisbon.",
  robots: { index: false, follow: false },
};

export default async function CooksPage() {
  const catalogue = getCatalogueAdapter();
  const [cooks, dishes] = await Promise.all([catalogue.listCooks(), catalogue.listDishes()]);
  return <CookDirectory cooks={cooks.filter((cook) => cook.active)} dishes={dishes} />;
}
