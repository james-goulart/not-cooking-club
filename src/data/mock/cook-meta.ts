/**
 * Presentation details for cook cards and cook pages, ported from the approved
 * Lovable layout ("Lisbon Homegrown Table"). Keyed by cook id. The database keeps
 * the core cook row; these fields are not in the schema yet.
 */
export interface CookMeta {
  /** Short line under the name, e.g. "Korean ferments". */
  cuisine: string;
  /** One-sentence summary for cards and the page header. */
  summary: string;
  instagramUrl: string | null;
  pickupArea: string | null;
  /** customer: you book a courier or pick up; cook: the cook delivers; agree: you agree delivery or pickup with the cook; none: pickup only. */
  courier: "customer" | "cook" | "agree" | "none";
  noticeDays: number | null;
  /** ISO date, e.g. "2026-12-26". */
  lastDeliveryDate: string | null;
  orderingNote: string | null;
  /** Paragraphs separated by a blank line. */
  story: string | null;
  storyPhotos: string[];
}

// Production does not ship public/catalogue (see .dockerignore); photos live in the Supabase "catalogue" bucket.
const STORAGE = process.env.NEXT_PUBLIC_SUPABASE_URL ? `${process.env.NEXT_PUBLIC_SUPABASE_URL.replace(/\/$/, "")}/storage/v1/object/public` : "";
const photo = (file: string) => `${STORAGE}/catalogue/${file}.webp`;

export const COOK_META: Record<string, CookMeta> = {
  vita: {
    cuisine: "Gluten-free and dairy-free",
    summary: "Private chef cooking gluten-free and dairy-free food from whole ingredients",
    instagramUrl: "https://www.instagram.com/vitagnevko/",
    pickupArea: "Cascais",
    courier: "customer",
    noticeDays: 2,
    lastDeliveryDate: "2026-12-31",
    orderingNote: null,
    storyPhotos: [photo("vita-buckwheat-bread")],
    story: `Vita left a career as an IT project manager to cook full time, and she now works as a private and retreat chef in Cascais.

She changed her lifestyle and the way she eats. That change shapes how she cooks for other people. Everything she cooks is gluten-free and dairy-free, made from whole ingredients.

She cooks every week for two families, caters small retreats and is training as a health coach. For the holidays she is making a lighter take on the Slavic festive table, starting with buckwheat bread.`,
  },
  keer: {
    cuisine: "Georgian and Slavic home cooking",
    summary: "Georgian dishes, holiday classics and a pantry of ferments and preserves",
    instagramUrl: "https://www.instagram.com/keer.club/",
    pickupArea: "Lisbon",
    courier: "agree",
    noticeDays: 2,
    lastDeliveryDate: "2026-12-31",
    orderingNote:
      "New Year menu: send your request by 27 December. Kirill's delivery days are 24 December (morning), 30 December (evening) and 31 December (morning). You agree on delivery or pickup with him on WhatsApp.",
    storyPhotos: [],
    story: `Kirill grew up in the Caucasus in a family of restaurateurs. His father and grandfather taught him to cook over an open fire and to look after every guest at the table.

He worked his first professional kitchen shifts in Maine, ran bars and opened a Belgian waffle bakery in St. Petersburg, and then spent twelve years building a restaurant supply business. He has lived in Lisbon for four years.

Through Keer Club he cooks weekly meal plans that some clients have kept for half a year. His pantry line covers sauerkraut, lecho and jams, and his Georgian dishes go back to the food he grew up on. In his words: "I cook what I love to eat myself."`,
  },
  cook_nonno: {
    cuisine: "Italian family cooking",
    summary: "Italian family recipes cooked in small batches every morning",
    instagramUrl: "https://www.instagram.com/_mrnonno_/",
    pickupArea: "Agualva-Cacém",
    courier: "customer",
    noticeDays: 1,
    lastDeliveryDate: "2026-12-31",
    orderingNote: null,
    storyPhotos: [photo("lasagna-bolognese")],
    story: `Mr. Nonno moved from Italy to Portugal with his family's recipes. It started with a homemade lasagna for his nephew Oliver. Oliver's school friends wanted some too, and soon Mr. Nonno was cooking for the whole school community.

Today his family kitchen just west of Lisbon cooks lasagna, parmigiana, meatballs and tiramisù in small batches every morning, with many ingredients he brings over from Italy. The food arrives chilled, and it needs 10 to 35 minutes in your oven.`,
  },
  anna: {
    cuisine: "Korean ferments",
    summary: "Small-batch kimchi, fermented at home in central Lisbon",
    instagramUrl: "https://www.instagram.com/kimchi.lisbon/",
    pickupArea: "Baixa, Lisbon",
    courier: "customer",
    noticeDays: 5,
    lastDeliveryDate: "2026-12-26",
    orderingNote:
      "Anna makes kimchi in weekly batches and hands orders over on Fridays (pickup) and Saturdays (delivery). The last handover before the holidays is Saturday 26 December, so order by 21 December. Your kimchi comes packed in food-safe plastic pouches.",
    storyPhotos: [photo("anna-kimchi-classic-plate")],
    story: `Anna first made kimchi in St. Petersburg, while she was learning Korean because she loved Korean culture.

Then she moved to Hungary, which has a large Korean community. There kimchi became part of her everyday food.

When she moved from Hungary to Lisbon, she couldn't find kimchi she liked, so she started making her own. At first she made jars for friends. Then their friends started ordering too. Today she makes about 15 kg a week in Lisbon for around a hundred regular customers, many of whom once lived in Asia.`,
  },
  oksana: {
    cuisine: "Macarons and cookies",
    summary: "Macarons and walnut cookies from a pastry chef in Benfica",
    instagramUrl: "https://www.instagram.com/vysotskaiadessert/",
    pickupArea: "Benfica, Lisbon",
    courier: "cook",
    noticeDays: null,
    lastDeliveryDate: null,
    orderingNote: "Oksana delivers across Lisbon and usually has assorted macarons ready.",
    storyPhotos: [photo("oksana-macarons-blackcurrant"), photo("oksana-gift-boxes")],
    story: `Oksana has always baked for her family and friends. During the pandemic she took baking seriously and started learning to make macarons.

For 15 years she worked as a family photographer, and now she photographs food, her own desserts included. The move to Lisbon changed a lot in her life and led her to the work she does today.

She loves colour and small details, and she wants her desserts to please the eye as much as the taste.`,
  },
  farm_to_home: {
    cuisine: "Portuguese farm cooking",
    summary: "Chefs at a regenerative farm in the Alentejo cook with what the farm grows and raises",
    instagramUrl: "https://www.instagram.com/terramayportugal/",
    pickupArea: "Alentejo · delivers across mainland Portugal",
    courier: "cook",
    noticeDays: 3,
    lastDeliveryDate: "2026-12-30",
    orderingNote: "Farm to Home takes orders and payment in its own shop and ships by courier. The Order button takes you there.",
    storyPhotos: [photo("farmtohome-natal-cabaz"), photo("farmtohome-natal-caixa")],
    story:
      "Quinta Terramay is a regenerative farm in the Alentejo. Its chefs cook with what the farm grows and raises and add no preservatives. Each dish arrives ready to heat, and Farm to Home delivers to your door anywhere in mainland Portugal.",
  },
};

export function cookMetaFor(cookId: string): CookMeta | null {
  return COOK_META[cookId] ?? null;
}

/** "Vita Gnevko" → "Vita", "Anna · Homemade Kimchi Lisbon" → "Anna", "Mr. Nonno" stays whole. */
export function shortCookName(name: string): string {
  if (name.includes(" · ")) return name.split(" · ")[0] ?? name;
  const first = name.split(" ")[0] ?? name;
  return first.endsWith(".") ? name : first;
}

export function instagramHandle(url: string): string {
  return "@" + url.replace(/\/+$/, "").split("/").pop();
}

/** "2026-12-31" → "31 December" (or "31 de dezembro" in Portuguese). */
export function dateInWords(date: string, locale: "pt" | "en"): string {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y ?? 2026, (m ?? 1) - 1, d ?? 1)).toLocaleDateString(locale === "pt" ? "pt-PT" : "en-GB", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });
}

export function storyParagraphs(story: string | null): string[] {
  return (story ?? "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}
