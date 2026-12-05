import { CatalogueHome } from "@/features/catalogue";
import { getCatalogueAdapter } from "@/services/catalogue";

export default async function HomePage() {
  const catalogue = getCatalogueAdapter();
  const [cooks, dishes] = await Promise.all([catalogue.listCooks(), catalogue.listDishes()]);
  return <CatalogueHome cooks={cooks} dishes={dishes} />;
}
