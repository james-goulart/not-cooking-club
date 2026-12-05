import { describe, expect, it } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  COOK_PUBLIC_COLUMNS,
  DISH_COLUMNS,
  createSupabaseCatalogueAdapter,
  projectDish,
} from "@/services/catalogue/supabase-catalogue-adapter";

const marta = {
  id: "cook_marta",
  slug: "marta-alves",
  display_name: "Marta Alves",
  bio_pt: "Bio",
  bio_en: "Bio",
  neighborhood: "Campo de Ourique",
  city: "Lisboa",
  image_path: null,
  active: true,
};

const paused = { ...marta, id: "cook_paused", slug: "paused", display_name: "Paused", active: false };

function dishRow(id: string, cookId: string, available = true) {
  return {
    id,
    slug: id,
    cook_id: cookId,
    name_pt: "Nome",
    name_en: "Name",
    description_pt: "Descrição",
    description_en: "Description",
    price_cents: 750,
    currency: "EUR",
    servings: 2,
    allergens: ["fish", "invented"],
    available,
    image_path: null,
  };
}

function query(list: unknown, single: unknown) {
  const builder = {
    eq() {
      return builder;
    },
    order() {
      return builder;
    },
    limit() {
      return builder;
    },
    maybeSingle() {
      return Promise.resolve({ data: single, error: null });
    },
    then(onFulfilled: (value: { data: unknown; error: null }) => unknown, onRejected?: (reason: unknown) => unknown) {
      return Promise.resolve({ data: list, error: null }).then(onFulfilled, onRejected);
    },
  };
  return {
    select(columns: string) {
      selected.push(columns);
      return builder;
    },
  };
}

const selected: string[] = [];

function client(tables: Record<string, { list: unknown; single: unknown }>, rpc?: (name: string) => unknown) {
  return {
    from(table: string) {
      const data = tables[table] ?? { list: [], single: null };
      return query(data.list, data.single);
    },
    rpc(name: string) {
      if (!rpc) return Promise.resolve({ data: null, error: { message: "missing" } });
      return Promise.resolve({ data: rpc(name), error: null });
    },
  } as unknown as SupabaseClient;
}

describe("supabase catalogue adapter", () => {
  it("keeps phone numbers out of the public column lists", () => {
    expect(COOK_PUBLIC_COLUMNS).not.toMatch(/whatsapp|phone/i);
    expect(DISH_COLUMNS).not.toMatch(/whatsapp|phone/i);
    expect(projectDish(dishRow("dish_01", "cook_marta"))?.allergens).toEqual(["fish"]);
    expect(projectDish({ ...dishRow("dish_01", "cook_marta"), currency: "USD" })).toBeNull();
  });

  it("lists active cooks and visible sold-out dishes, and hides inactive cooks", async () => {
    selected.length = 0;
    const catalogue = createSupabaseCatalogueAdapter({
      anon: client({
        cooks_public: { list: [marta, paused], single: marta },
        dishes: {
          list: [dishRow("dish_10", "cook_marta", false), dishRow("dish_hidden", "cook_paused", true)],
          single: null,
        },
      }),
      service: null,
    });

    const cooks = await catalogue.listCooks();
    expect(cooks.map((cook) => cook.id)).toEqual(["cook_marta"]);
    const dishes = await catalogue.listDishes();
    expect(dishes.map((dish) => dish.id)).toEqual(["dish_10"]);
    expect(dishes[0]?.available).toBe(false);
    const available = await catalogue.listDishes({ availableOnly: true });
    expect(available).toEqual([]);
    expect(selected.every((columns) => !/whatsapp|phone/i.test(columns))).toBe(true);
  });

  it("returns a sold-out dish and hides a dish whose cook is inactive", async () => {
    const soldOut = createSupabaseCatalogueAdapter({
      anon: client({
        cooks_public: { list: [marta], single: marta },
        dishes: { list: [], single: dishRow("dish_10", "cook_marta", false) },
      }),
      service: null,
    });
    expect((await soldOut.getDish("dish_10"))?.available).toBe(false);

    const hidden = createSupabaseCatalogueAdapter({
      anon: client({
        cooks_public: { list: [], single: null },
        dishes: { list: [], single: dishRow("dish_hidden", "cook_paused", true) },
      }),
      service: client({}, () => [paused]),
    });
    expect(await hidden.getDish("dish_hidden")).toBeNull();
    expect(await hidden.getCook("cook_paused")).toMatchObject({ id: "cook_paused", active: false });
    expect(await hidden.listCooks()).toEqual([]);
  });
});
