import type { CookPublic, Dish } from "@/domain";

export type MenuCategory = "holiday" | "bread" | "mains" | "desserts" | "preserves" | "frozen";

export interface DishMenuMeta {
  category: MenuCategory;
  dietary: string[];
  unit: string;
  priced: boolean;
  sizeLabel: string | null;
  badge: "holiday" | "new" | null;
  group: string;
  photoFit?: "contain";
  photoPosition?: string;
}

const both = (value: string) => ({ pt: value, en: value });
const photo = (file: string) => `/catalogue/${file}.webp`;

function dish(input: {
  id: string;
  slug: string;
  cookId: string;
  name: string;
  description: string;
  priceEur: number | null;
  servings: number;
  allergens?: Dish["allergens"];
  image: string;
  category: MenuCategory;
  dietary?: string[];
  unit: string;
  sizeLabel?: string | null;
  badge?: "holiday" | "new" | null;
  group?: string;
  photoFit?: "contain";
  photoPosition?: string;
}): Dish {
  return {
    id: input.id,
    slug: input.slug,
    cookId: input.cookId,
    name: both(input.name),
    description: both(input.description),
    priceCents: input.priceEur === null ? 100 : Math.round(input.priceEur * 100),
    currency: "EUR",
    servings: input.servings,
    allergens: input.allergens ?? [],
    available: input.priceEur !== null,
    imagePath: photo(input.image),
  };
}

type Spec = Parameters<typeof dish>[0];

function sizes(
  group: string,
  shared: Omit<Spec, "id" | "slug" | "priceEur" | "servings" | "sizeLabel" | "group">,
  options: Array<[string, number, number, string]>,
): Spec[] {
  return options.map(([suffix, priceEur, servings, sizeLabel], index) => {
    const slug = shared.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    return {
    ...shared,
    id: index === 0 ? group : `${group}_${suffix}`,
    slug: index === 0 ? slug : `${slug}-${suffix}`,
    priceEur,
    servings,
    sizeLabel,
    group,
  };
  });
}

const specs: Spec[] = [
  ...sizes(
    "dish_lasagna_bolognese",
    {
      cookId: "cook_nonno",
      name: "Lasagna Bolognese",
      description: "Beef and pork ragù layered with béchamel.",
      image: "lasagna-bolognese-wide",
      category: "mains",
      unit: "box",
    },
    [
      ["2", 18, 2, "800 g, serves 2"],
      ["4", 27, 4, "1.1 kg, serves 4"],
      ["6", 39, 6, "2 kg, serves 6"],
      ["8", 55, 8, "2 kg ceramic dish, serves 8"],
    ],
  ),
  ...sizes(
    "dish_lasagna_zucca",
    {
      cookId: "cook_nonno",
      name: "Lasagna Zucca",
      description: "Pumpkin, leeks, Taleggio and Grana Padano.",
      image: "lasagna-zucca",
      category: "mains",
      dietary: ["vegetarian"],
      unit: "box",
    },
    [
      ["2", 25, 2, "1.2 kg, serves 2–4"],
      ["6", 39, 6, "2 kg, serves 6–8"],
    ],
  ),
  ...sizes(
    "dish_lasagna_pesto",
    {
      cookId: "cook_nonno",
      name: "Lasagna Pesto",
      description: "Lasagna layered with basil pesto.",
      image: "lasagna-pesto-wide",
      category: "mains",
      dietary: ["vegetarian"],
      unit: "box",
    },
    [
      ["2", 27, 2, "1.1 kg, serves 2–4"],
      ["6", 37, 6, "2 kg, serves 6–8"],
    ],
  ),
  ...sizes(
    "dish_parmigiana",
    {
      cookId: "cook_nonno",
      name: "Parmigiana di Melanzane",
      description: "Fried aubergine baked with tomato and mozzarella.",
      image: "parmigiana-wide",
      category: "mains",
      dietary: ["vegetarian"],
      unit: "box",
    },
    [
      ["2", 16, 2, "800 g, serves 2"],
      ["4", 29, 4, "1.2 kg, serves 4"],
      ["6", 38, 6, "2 kg, serves 6"],
      ["8", 49, 8, "2.5 kg, serves 8"],
    ],
  ),
  ...sizes(
    "dish_polpette",
    {
      cookId: "cook_nonno",
      name: "Polpette al sugo",
      description: "Beef and pork meatballs in tomato sauce.",
      image: "polpette-wide",
      category: "mains",
      unit: "box",
    },
    [
      ["2", 20, 2, "600 g, serves 2"],
      ["4", 35, 4, "1.2 kg, serves 4"],
      ["6", 49, 6, "1.8 kg, serves 6"],
      ["8", 66, 8, "2.2 kg, serves 8"],
    ],
  ),
  {
    id: "dish_involtini",
    slug: "involtini-di-pollo",
    cookId: "cook_nonno",
    name: "Involtini di Pollo",
    description: "Chicken rolls with pancetta and scamorza.",
    priceEur: 45,
    servings: 4,
    image: "involtini-pollo-flat",
    category: "mains",
    unit: "box",
    sizeLabel: "1.5 kg, serves 4–6",
    group: "dish_involtini",
  },
  ...sizes(
    "dish_cannelloni_ricotta",
    {
      cookId: "cook_nonno",
      name: "Cannelloni Ricotta & Spinaci",
      description: "Pasta rolls filled with ricotta and spinach, baked with béchamel and Grana Padano.",
      image: "cannelloni-ricotta",
      category: "mains",
      dietary: ["vegetarian"],
      unit: "box",
    },
    [
      ["2", 26, 2, "850 g, serves 2–4"],
      ["6", 39, 6, "1.8 kg, serves 6–8"],
    ],
  ),
  {
    id: "dish_tagliatelle_ragu",
    slug: "tagliatelle-al-ragu",
    cookId: "cook_nonno",
    name: "Tagliatelle al Ragù",
    description: "Fresh tagliatelle with beef and pork ragù.",
    priceEur: 34,
    servings: 4,
    image: "tagliatelle-ragu",
    category: "mains",
    unit: "box",
    sizeLabel: "480 g, serves 4",
    group: "dish_tagliatelle_ragu",
  },
  {
    id: "dish_tagliatelle_pomodoro",
    slug: "tagliatelle-al-pomodoro",
    cookId: "cook_nonno",
    name: "Tagliatelle al Pomodoro",
    description: "Fresh tagliatelle with tomato sauce, olive oil, onion and basil.",
    priceEur: 30,
    servings: 4,
    image: "tagliatelle-pomodoro",
    category: "mains",
    dietary: ["vegetarian"],
    unit: "box",
    sizeLabel: "480 g, serves 4",
    group: "dish_tagliatelle_pomodoro",
  },
  {
    id: "dish_ravioli_ricotta",
    slug: "ricotta-spinach-ravioli",
    cookId: "cook_nonno",
    name: "Ricotta & Spinach Ravioli",
    description: "Fresh ravioli filled with ricotta and spinach.",
    priceEur: 34,
    servings: 4,
    image: "ravioli-ricotta",
    category: "mains",
    dietary: ["vegetarian"],
    unit: "box",
    sizeLabel: "480 g, serves 4",
    group: "dish_ravioli_ricotta",
  },
  {
    id: "dish_pizza_kit",
    slug: "pizza-kit",
    cookId: "cook_nonno",
    name: "Pizza Kit",
    description: "Hand-made base with tomato sauce and mozzarella. You bake it at home.",
    priceEur: 20,
    servings: 2,
    image: "pizza-kit",
    category: "frozen",
    dietary: ["vegetarian"],
    unit: "box",
    sizeLabel: "450 g, serves 2–3",
    group: "dish_pizza_kit",
  },
  {
    id: "dish_vellutata",
    slug: "vellutata-ceci-e-porcini",
    cookId: "cook_nonno",
    name: "Vellutata Ceci e Porcini",
    description: "Chickpea and porcini soup.",
    priceEur: 22,
    servings: 2,
    image: "vellutata",
    category: "mains",
    dietary: ["vegetarian"],
    unit: "box",
    sizeLabel: "800 g, serves 2–3",
    group: "dish_vellutata",
  },
  {
    id: "dish_tiramisu",
    slug: "tiramisu",
    cookId: "cook_nonno",
    name: "Tiramisù",
    description: "Espresso and Marsala with mascarpone and savoiardi.",
    priceEur: 21,
    servings: 2,
    image: "tiramisu-wide",
    category: "desserts",
    dietary: ["vegetarian"],
    unit: "box",
    sizeLabel: "Serves 2–4",
    group: "dish_tiramisu",
  },
  {
    id: "dish_tiramisu_no_alcohol",
    slug: "tiramisu-without-alcohol",
    cookId: "cook_nonno",
    name: "Tiramisù without alcohol",
    description: "Mascarpone, decaffeinated coffee and savoiardi.",
    priceEur: 52,
    servings: 6,
    image: "tiramisu-no-alcohol-wide",
    category: "desserts",
    dietary: ["vegetarian"],
    unit: "box",
    sizeLabel: "1.5 kg, serves 6–8",
    group: "dish_tiramisu_no_alcohol",
  },
  {
    id: "dish_buckwheat",
    slug: "buckwheat-bread",
    cookId: "vita",
    name: "Buckwheat bread",
    description:
      "Green buckwheat loaf with flaxseed, pumpkin and sunflower seeds, psyllium husk and nutritional yeast. High in fibre and plant protein, with no added sugar.",
    priceEur: null,
    servings: 1,
    image: "vita-buckwheat-bread-wide",
    category: "bread",
    dietary: ["gluten-free", "dairy-free", "vegetarian"],
    unit: "loaf",
    group: "dish_buckwheat",
  },
  {
    id: "dish_sauerkraut",
    slug: "georgian-sauerkraut",
    cookId: "keer",
    name: "Georgian sauerkraut",
    description:
      "Red cabbage fermented the Georgian way in Kirill's kitchen. The price includes a €2 jar deposit, and you get the €2 back when you return the empty jar.",
    priceEur: 15,
    servings: 4,
    image: "kirill-sauerkraut-wide",
    category: "preserves",
    dietary: ["vegetarian"],
    unit: "jar",
    sizeLabel: "900 g jar",
    group: "dish_sauerkraut",
  },
  {
    id: "dish_lecho",
    slug: "lecho",
    cookId: "keer",
    name: "Lecho",
    description:
      "Sweet peppers, tomatoes and onions, slowly cooked together. Eat it cold or warm, with eggs, potatoes or meat. The price includes a €2 jar deposit, and you get the €2 back when you return the empty jar.",
    priceEur: 15,
    servings: 4,
    image: "kirill-lecho-wide",
    category: "preserves",
    dietary: ["vegetarian"],
    unit: "jar",
    sizeLabel: "900 g jar",
    group: "dish_lecho",
  },
  {
    id: "dish_caviar",
    slug: "red-caviar",
    cookId: "keer",
    name: "Red caviar from Disas, Finland",
    description: "Red caviar from the Finnish producer Disas, shipped to Lisbon for the holidays.",
    priceEur: 65,
    servings: 4,
    image: "kirill-caviar-jar",
    category: "holiday",
    unit: "jar",
    sizeLabel: "400 g jar",
    badge: "holiday",
    group: "dish_caviar",
  },
  {
    id: "dish_blackcurrant_jam",
    slug: "blackcurrant-jam",
    cookId: "keer",
    name: "Blackcurrant jam",
    description: "Thick blackcurrant jam with juniper, rosemary and port wine. Good with blini, syrniki or bread and butter.",
    priceEur: 10,
    servings: 2,
    image: "kirill-blackcurrant-jam-wide",
    category: "preserves",
    dietary: ["vegetarian"],
    unit: "jar",
    sizeLabel: "300 g jar",
    badge: "new",
    group: "dish_blackcurrant_jam",
  },
  {
    id: "dish_sea_buckthorn_jam",
    slug: "sea-buckthorn-jam",
    cookId: "keer",
    name: "Sea buckthorn jam",
    description: "Thick sea buckthorn jam with cardamom and bourbon. Good with blini, syrniki or bread and butter.",
    priceEur: 10,
    servings: 2,
    image: "kirill-sea-buckthorn-jam-wide",
    category: "preserves",
    dietary: ["vegetarian"],
    unit: "jar",
    sizeLabel: "300 g jar",
    badge: "new",
    group: "dish_sea_buckthorn_jam",
  },
  {
    id: "dish_tkemali",
    slug: "tkemali",
    cookId: "keer",
    name: "Tkemali",
    description: "Georgian sour plum sauce with herbs. Kirill calls it the Georgian chimichurri. Good with grilled meat, potatoes and fish.",
    priceEur: 12,
    servings: 2,
    image: "kirill-tkemali-wide",
    category: "preserves",
    unit: "jar",
    sizeLabel: "300 g jar",
    badge: "new",
    group: "dish_tkemali",
  },
  ...sizes(
    "dish_kimchi",
    {
      cookId: "anna",
      name: "Classic kimchi",
      description:
        "Mildly spicy, around 1 to 1.5 out of 5. Anna's most popular kimchi: balanced, tangy and full of umami. Fermented in small batches in Lisbon.",
      image: "anna-kimchi-classic-plate",
      category: "preserves",
      unit: "box",
      allergens: ["fish"],
    },
    [
      ["500", 15, 1, "0.5 kg"],
      ["1kg", 30, 2, "1 kg"],
      ["3kg", 75, 6, "3 kg"],
    ],
  ),
  ...sizes(
    "dish_kimchi_spicy",
    {
      cookId: "anna",
      name: "Spicy kimchi",
      description: "Around 3 to 3.5 out of 5 on the spice scale. For people who already love spicy Asian food.",
      image: "anna-kimchi-jars",
      category: "preserves",
      unit: "box",
      allergens: ["fish"],
      photoPosition: "center bottom",
    },
    [
      ["500", 15, 1, "0.5 kg"],
      ["1kg", 30, 2, "1 kg"],
      ["3kg", 75, 6, "3 kg"],
    ],
  ),
  ...sizes(
    "dish_kimchi_carrots",
    {
      cookId: "anna",
      name: "Korean-style carrots",
      description: "A spicy carrot salad. Keep it in the fridge and eat it within a week.",
      image: "anna-korean-carrots",
      category: "preserves",
      dietary: ["dairy-free"],
      unit: "box",
    },
    [
      ["500", 15, 1, "0.5 kg"],
      ["1kg", 30, 2, "1 kg"],
    ],
  ),
  {
    id: "dish_oksana_oreshki",
    slug: "walnut-cookies-oreshki",
    cookId: "oksana",
    name: "Walnut cookies (oreshki)",
    description:
      "Small shortbread shells baked in the shape of walnuts and sandwiched with dulce de leche. Oksana packs them in a gift box of at least 700 g.",
    priceEur: 50,
    servings: 8,
    allergens: ["gluten", "eggs", "milk", "nuts"],
    image: "oksana-oreshki",
    category: "desserts",
    dietary: ["vegetarian"],
    unit: "box",
    sizeLabel: "700 g box",
    badge: "new",
    group: "dish_oksana_oreshki",
  },
  ...sizes(
    "dish_oksana_macarons",
    {
      cookId: "oksana",
      name: "Assorted macarons",
      description:
        "Almond macarons in mixed flavours, €3.80 each, from 12 pieces. Oksana usually has an assortment ready, so ask her which flavours are in the box this week.",
      allergens: ["gluten", "eggs", "milk", "nuts", "soy"],
      image: "oksana-macarons",
      category: "desserts",
      dietary: ["vegetarian"],
      unit: "box",
      badge: "new",
    },
    [
      ["12", 45.6, 4, "Box of 12"],
      ["24", 91.2, 8, "Box of 24"],
    ],
  ),
  {
    id: "dish_fth_christmas_hamper",
    slug: "sustainable-christmas-hamper",
    cookId: "farm_to_home",
    name: "Sustainable Christmas Hamper",
    description:
      "A gift from the farm with two seasonal soups, roast kid goat, pike-perch à Brás, rabanadas, farm bread, 250 g bone broth, cinnamon Christmas biscuits and a card with your message. Farm to Home ships straight to the person you're gifting, and the delivery note shows no prices. The price includes delivery on Wednesday 23 December. Order by Sunday 20 December.",
    priceEur: 95,
    servings: 2,
    image: "farmtohome-natal-cabaz",
    category: "holiday",
    unit: "hamper",
    sizeLabel: "Gift hamper",
    badge: "holiday",
  },
  ...sizes(
    "dish_fth_christmas_new_year_box",
    {
      cookId: "farm_to_home",
      name: "Christmas & New Year Box",
      description:
        "Christmas Eve dinner and Christmas Day lunch, ready to heat. For each person you get a seasonal soup, pike-perch à Brás for Christmas Eve, roast kid goat with baby potatoes and garden vegetables for Christmas Day, rabanadas with quince in syrup, farm bread and cinnamon Christmas biscuits. The price includes delivery. Choose Wednesday 23 December (order by Sunday 20 December) or Wednesday 30 December (order by Sunday 27 December).",
      image: "farmtohome-natal-caixa",
      category: "holiday",
      unit: "box",
      badge: "holiday",
    },
    [
      ["2", 99, 2, "Serves 2"],
      ["4", 169, 4, "Serves 4"],
    ],
  ),
];

/**
 * Cooks who take orders and payment in their own shop. Their dishes never
 * enter the cart: cards and pages link out instead. The partner tracks the
 * orders through the UTM tags for the commission.
 */
export interface ExternalOrder {
  url: string;
  site: string;
}

export const EXTERNAL_ORDER: Record<string, ExternalOrder> = {
  farm_to_home: {
    url: "https://farmtohome.pt/en/natal?utm_source=notcookingclub&utm_medium=partner&utm_campaign=fth-natal-26",
    site: "farmtohome.pt",
  },
};

export function externalOrderFor(cookId: string): ExternalOrder | null {
  return EXTERNAL_ORDER[cookId] ?? null;
}

export const MENU_META: Record<string, DishMenuMeta> = Object.fromEntries(
  specs.map((item) => [
    item.id,
    {
      category: item.category,
      dietary: item.dietary ?? [],
      unit: item.unit,
      priced: item.priceEur !== null,
      sizeLabel: item.sizeLabel ?? null,
      badge: item.badge ?? null,
      group: item.group ?? item.id,
      photoFit: item.photoFit,
      photoPosition: item.photoPosition,
    },
  ]),
);

export interface MenuCard {
  dish: Dish;
  sizes: Dish[];
}

export function menuCards(dishes: readonly Dish[]): MenuCard[] {
  const groups = new Map<string, Dish[]>();
  for (const dish of dishes) {
    const key = MENU_META[dish.id]?.group ?? dish.id;
    const list = groups.get(key) ?? [];
    list.push(dish);
    groups.set(key, list);
  }
  const cards = [...groups.values()].map((group) => {
    const ordered = [...group].sort((left, right) => left.priceCents - right.priceCents);
    return { dish: ordered.find((item) => item.available) ?? ordered[0], sizes: ordered };
  });
  // Dishes without a price yet go to the end of the list.
  const unpriced = (card: MenuCard) => card.sizes.every((item) => MENU_META[item.id]?.priced === false);
  return [...cards.filter((card) => !unpriced(card)), ...cards.filter(unpriced)];
}

export function sizesFor(dishId: string, dishes: readonly Dish[]): Dish[] {
  const group = MENU_META[dishId]?.group ?? dishId;
  return dishes
    .filter((item) => (MENU_META[item.id]?.group ?? item.id) === group)
    .sort((left, right) => left.priceCents - right.priceCents);
}

export function cardSummary(
  sizes: readonly Dish[],
  locale: "pt" | "en" = "en",
): { priceLabel?: string; sizeLabel: string | null } {
  const priced = sizes.filter((item) => MENU_META[item.id]?.priced !== false);
  if (priced.length === 0) {
    return { priceLabel: locale === "pt" ? "Preço em breve" : "Price coming soon", sizeLabel: MENU_META[sizes[0]?.id]?.sizeLabel ?? null };
  }
  if (priced.length === 1) {
    return { sizeLabel: MENU_META[priced[0].id]?.sizeLabel ?? null };
  }
  const lowest = Math.min(...priced.map((item) => item.priceCents)) / 100;
  const price = `€${Number.isInteger(lowest) ? lowest.toFixed(0) : lowest.toFixed(2)}`;
  return {
    priceLabel: locale === "pt" ? `Desde ${price}` : `From ${price}`,
    sizeLabel: locale === "pt" ? `${priced.length} tamanhos` : `${priced.length} sizes`,
  };
}

export const HOLIDAY_COOKS: CookPublic[] = [
  {
    id: "vita",
    slug: "vita-gnevko",
    displayName: "Vita Gnevko",
    bio: both(
      "Private chef cooking gluten-free and dairy-free food from whole ingredients. Vita left a career as an IT project manager to cook full time, and she now works as a private and retreat chef in Cascais. Everything she cooks is gluten-free and dairy-free. For the holidays she is making a lighter take on the Slavic festive table, starting with buckwheat bread.",
    ),
    neighborhood: "Cascais",
    city: "Cascais",
    imagePath: photo("vita-portrait"),
    active: true,
  },
  {
    id: "keer",
    slug: "kirill-keer-club",
    displayName: "Kirill · Keer Club",
    bio: both(
      "Georgian dishes, holiday classics and a pantry of ferments and preserves. Kirill grew up in the Caucasus in a family of restaurateurs and has lived in Lisbon for four years. His pantry line covers sauerkraut, lecho and jams, and his Georgian dishes go back to the food he grew up on.",
    ),
    neighborhood: "Lisbon",
    city: "Lisbon",
    imagePath: photo("kirill-portrait"),
    active: true,
  },
  {
    id: "cook_nonno",
    slug: "mr-nonno",
    displayName: "Mr. Nonno",
    bio: both(
      "Italian family recipes cooked in small batches every morning. The kitchen just west of Lisbon cooks lasagna, parmigiana, meatballs and tiramisù, with many ingredients brought over from Italy. The food arrives chilled, and it needs 10 to 35 minutes in your oven.",
    ),
    neighborhood: "Agualva-Cacém",
    city: "Lisbon",
    imagePath: photo("mr-nonno-portrait"),
    active: true,
  },
  {
    id: "anna",
    slug: "anna-homemade-kimchi",
    displayName: "Anna · Homemade Kimchi Lisbon",
    bio: both(
      "Small-batch kimchi, fermented at home in central Lisbon. Anna makes kimchi in weekly batches and hands orders over on Fridays (pickup) and Saturdays (delivery). The last handover before the holidays is Saturday 26 December, so order by 21 December. Your kimchi comes packed in food-safe plastic pouches.",
    ),
    neighborhood: "Baixa",
    city: "Lisbon",
    imagePath: photo("anna-portrait"),
    active: true,
  },
  {
    id: "oksana",
    slug: "oksana-vysotskaia",
    displayName: "Oksana Vysotskaia",
    bio: both(
      "Macarons and walnut cookies from a pastry chef in Benfica, Lisbon. Oksana has always baked for her family and friends, and during the pandemic she started learning to make macarons. For 15 years she worked as a family photographer, and now she photographs food, her own desserts included. The move to Lisbon changed a lot in her life and led her to the work she does today. She loves colour and small details, and she wants her desserts to please the eye as much as the taste. Pick up your order in Benfica, or Oksana delivers across Lisbon.",
    ),
    neighborhood: "Benfica",
    city: "Lisbon",
    imagePath: photo("oksana-portrait"),
    active: true,
  },
  {
    id: "farm_to_home",
    slug: "farm-to-home",
    displayName: "Farm to Home · Quinta Terramay",
    bio: both(
      "Portuguese farm cooking from a regenerative farm in the Alentejo. The chefs at Quinta Terramay cook with what the farm grows and raises and add no preservatives. Each dish arrives ready to heat, and Farm to Home delivers to your door anywhere in mainland Portugal. You order and pay in Farm to Home's own shop.",
    ),
    neighborhood: "Alentejo",
    city: "Portugal",
    imagePath: photo("farmtohome-team"),
    active: true,
  },
];

export const HOLIDAY_DISHES: Dish[] = specs.map((item) => dish(item));
