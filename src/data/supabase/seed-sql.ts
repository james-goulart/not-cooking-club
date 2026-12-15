import { MOCK_COOKS } from "@/data/mock/cooks";
import { MOCK_DISHES } from "@/data/mock/dishes";

export const FIXTURE_WHATSAPP: Record<string, string> = {
  vita: "+351910000001",
  keer: "+351910000002",
  cook_nonno: "+351966524280",
  anna: "+351910000004",
  // Farm to Home takes orders in its own shop; this fixture number is never used.
  farm_to_home: "+351910000005",
  oksana: "+351910000006",
};

function quote(value: string): string {
  if (value.includes("$q$")) throw new Error("Seed text cannot include the quote tag.");
  return `$q$${value}$q$`;
}

function textArray(values: readonly string[]): string {
  if (values.length === 0) return "'{}'::text[]";
  return `array[${values.map((value) => quote(value)).join(", ")}]::text[]`;
}

function sqlText(value: string | null): string {
  return value ? quote(value) : "null";
}

export function buildSeedSql(): string {
  const cooks = [...MOCK_COOKS].sort((left, right) => left.id.localeCompare(right.id));
  const dishes = [...MOCK_DISHES].sort((left, right) => left.id.localeCompare(right.id));
  const cookRows = cooks.map((cook) => {
    const phone = FIXTURE_WHATSAPP[cook.id];
    if (!phone) throw new Error(`Missing fixture phone for ${cook.id}.`);
    return `  (${quote(cook.id)}, ${quote(cook.slug)}, ${quote(cook.displayName)}, ${quote(cook.bio.pt)}, ${quote(cook.bio.en)}, ${quote(cook.neighborhood)}, ${quote(cook.city)}, ${sqlText(cook.imagePath)}, ${quote(phone)}, ${cook.active ? "true" : "false"})`;
  });
  const dishRows = dishes.map((dish) => {
    return `  (${quote(dish.id)}, ${quote(dish.slug)}, ${quote(dish.cookId)}, ${quote(dish.name.pt)}, ${quote(dish.name.en)}, ${quote(dish.description.pt)}, ${quote(dish.description.en)}, ${dish.priceCents}, 'EUR', ${dish.servings}, ${textArray(dish.allergens)}, ${dish.available ? "true" : "false"}, ${sqlText(dish.imagePath)})`;
  });

  return `-- LOCAL FIXTURE SEED. Fictional cooks and phone numbers.
-- Do not run this against the shared production database.
-- The seed stops unless this session opts in. In a disposable database, uncomment the set_config line.
begin;

-- Uncomment the next line only on a disposable local database, then run this file.
-- select set_config('ntec.allow_fixture_seed', 'on', true);

do $$
begin
  if current_setting('ntec.allow_fixture_seed', true) is distinct from 'on' then
    raise exception 'Fixture seed blocked. For a local database only: select set_config(''ntec.allow_fixture_seed'', ''on'', true);';
  end if;
end $$;

insert into public.cooks (
  id, slug, display_name, bio_pt, bio_en, neighborhood, city, image_path, whatsapp_e164, active
) values
${cookRows.join(",\n")}
on conflict (id) do update set
  slug = excluded.slug,
  display_name = excluded.display_name,
  bio_pt = excluded.bio_pt,
  bio_en = excluded.bio_en,
  neighborhood = excluded.neighborhood,
  city = excluded.city,
  image_path = excluded.image_path,
  whatsapp_e164 = excluded.whatsapp_e164,
  active = excluded.active;

insert into public.dishes (
  id, slug, cook_id, name_pt, name_en, description_pt, description_en,
  price_cents, currency, servings, allergens, available, image_path
) values
${dishRows.join(",\n")}
on conflict (id) do update set
  slug = excluded.slug,
  cook_id = excluded.cook_id,
  name_pt = excluded.name_pt,
  name_en = excluded.name_en,
  description_pt = excluded.description_pt,
  description_en = excluded.description_en,
  price_cents = excluded.price_cents,
  currency = excluded.currency,
  servings = excluded.servings,
  allergens = excluded.allergens,
  available = excluded.available,
  image_path = excluded.image_path;

commit;
`;
}
