import type { SupabaseClient } from "@supabase/supabase-js";
import { ALLERGENS, type Allergen, type CatalogueAdapter, type CatalogueQuery, type CookPublic, type Dish } from "@/domain";

export const COOK_PUBLIC_COLUMNS =
  "id, slug, display_name, bio_pt, bio_en, neighborhood, city, image_path, active";

export const DISH_COLUMNS =
  "id, slug, cook_id, name_pt, name_en, description_pt, description_en, price_cents, currency, servings, allergens, available, image_path";

const ALLERGEN_CODES = new Set<string>(ALLERGENS);

interface CookRow {
  id: string;
  slug: string;
  display_name: string;
  bio_pt: string;
  bio_en: string;
  neighborhood: string;
  city: string;
  image_path: string | null;
  active: boolean;
}

interface DishRow {
  id: string;
  slug: string;
  cook_id: string;
  name_pt: string;
  name_en: string;
  description_pt: string;
  description_en: string;
  price_cents: number;
  currency: string;
  servings: number;
  allergens: string[] | null;
  available: boolean;
  image_path: string | null;
}

function failed(context: string): Error {
  return new Error(`Catalogue read failed (${context}).`);
}

export function projectCook(row: CookRow): CookPublic | null {
  if (!row.id || !row.slug || !row.display_name || !row.bio_pt || !row.bio_en || !row.neighborhood || !row.city) {
    return null;
  }
  if (typeof row.active !== "boolean") return null;
  return {
    id: row.id,
    slug: row.slug,
    displayName: row.display_name,
    bio: { pt: row.bio_pt, en: row.bio_en },
    neighborhood: row.neighborhood,
    city: row.city,
    active: row.active,
    imagePath: row.image_path,
  };
}

export function projectDish(row: DishRow): Dish | null {
  if (!row.id || !row.slug || !row.cook_id || !row.name_pt || !row.name_en) return null;
  if (!row.description_pt || !row.description_en) return null;
  if (row.currency !== "EUR" || !Number.isSafeInteger(row.price_cents) || row.price_cents <= 0) return null;
  if (!Number.isSafeInteger(row.servings) || row.servings <= 0 || typeof row.available !== "boolean") return null;
  const allergens = (row.allergens ?? []).filter((code): code is Allergen => ALLERGEN_CODES.has(code));
  return {
    id: row.id,
    slug: row.slug,
    cookId: row.cook_id,
    name: { pt: row.name_pt, en: row.name_en },
    description: { pt: row.description_pt, en: row.description_en },
    priceCents: row.price_cents,
    currency: "EUR",
    servings: row.servings,
    allergens,
    available: row.available,
    imagePath: row.image_path,
  };
}

function isCookRow(value: unknown): value is CookRow {
  if (!value || typeof value !== "object") return false;
  const row = value as Partial<CookRow>;
  return typeof row.id === "string" && typeof row.active === "boolean";
}

function isDishRow(value: unknown): value is DishRow {
  if (!value || typeof value !== "object") return false;
  const row = value as Partial<DishRow>;
  return typeof row.id === "string" && typeof row.cook_id === "string";
}

export function createSupabaseCatalogueAdapter(clients: {
  anon: SupabaseClient;
  service: SupabaseClient | null;
}): CatalogueAdapter {
  async function listActiveCooks(): Promise<CookPublic[]> {
    const { data, error } = await clients.anon
      .from("cooks_public")
      .select(COOK_PUBLIC_COLUMNS)
      .eq("active", true)
      .order("id")
      .limit(100);
    if (error) throw failed("cooks");
    return (data ?? []).flatMap((row) => {
      if (!isCookRow(row)) return [];
      const cook = projectCook(row);
      return cook?.active ? [cook] : [];
    });
  }

  async function getCook(cookId: string): Promise<CookPublic | null> {
    if (clients.service) {
      const { data, error } = await clients.service.rpc("read_cook_public", { target_cook_id: cookId });
      if (!error) {
        const rows = Array.isArray(data) ? data : data ? [data] : [];
        const row = rows.find(isCookRow);
        return row ? projectCook(row) : null;
      }
    }

    const { data, error } = await clients.anon
      .from("cooks_public")
      .select(COOK_PUBLIC_COLUMNS)
      .eq("id", cookId)
      .maybeSingle();
    if (error) throw failed("cook");
    if (!isCookRow(data)) return null;
    return projectCook(data);
  }

  async function listDishes(query?: CatalogueQuery): Promise<Dish[]> {
    const activeCooks = await listActiveCooks();
    const activeIds = new Set(activeCooks.map((cook) => cook.id));
    let request = clients.anon.from("dishes").select(DISH_COLUMNS).order("id").limit(1000);
    if (query?.cookId) request = request.eq("cook_id", query.cookId);
    if (query?.availableOnly) request = request.eq("available", true);
    const { data, error } = await request;
    if (error) throw failed("dishes");
    return (data ?? []).flatMap((row) => {
      if (!isDishRow(row)) return [];
      const dish = projectDish(row);
      if (!dish || !activeIds.has(dish.cookId)) return [];
      if (query?.availableOnly && !dish.available) return [];
      return [dish];
    });
  }

  async function getDish(dishId: string): Promise<Dish | null> {
    const { data, error } = await clients.anon
      .from("dishes")
      .select(DISH_COLUMNS)
      .eq("id", dishId)
      .maybeSingle();
    if (error) throw failed("dish");
    if (!isDishRow(data)) return null;
    const dish = projectDish(data);
    if (!dish) return null;
    const cook = await getCook(dish.cookId);
    if (!cook?.active) return null;
    return dish;
  }

  return { listCooks: listActiveCooks, getCook, listDishes, getDish };
}
