import { LARISA_RECIPES } from "./data-larisa";
import type { Recipe } from "./types";

const christmasHoneybread: Recipe = {
  slug: "christmas-honeybread",
  collection: "larisa",
  title: "Larisa's Christmas honeybread",
  summary:
    "Larisa's honeybread is a spiced honey gingerbread with ground almonds, cocoa and a lemon glaze. She bakes it every December, then keeps it wrapped for two to three weeks so the glaze soaks in and the biscuits turn soft.",
  cook: "Larisa",
  writer: "Dasha",
  authorLabel: "Larisa, Dasha's mom",
  published: "2026-12-15",
  story: [
    "My mom bakes these every year before Christmas. This year she baked them on 10 December, and they'll stay wrapped in her kitchen in St Petersburg until the 26th. I got that waiting part wrong.",
    "I tried her recipe once, in Brazil. I started at night, and my cardamom came in pods, so my friend Rapha and I sat at the table splitting them and grinding the seeds by hand. The last tray came out of the oven three hours later. I'm fairly sure we didn't wrap them tightly enough, and I doubt we waited long enough either. They turned out hard and dry. Since then I've bought my Christmas honeybread, even though hers is the best I've eaten in my life.",
    "Her version takes about an hour of work spread over two days. She mixes the dough in the evening, leaves it in the fridge overnight, then bakes and glazes the next day.",
  ],
  facts: [
    { label: "Makes", value: "About 6 baking trays" },
    { label: "Work", value: "About 1 hour, plus a night in the fridge" },
    { label: "Bake", value: "18 minutes per tray at 180°C" },
    { label: "Rest", value: "2 to 3 weeks before eating" },
  ],
  yield: "About 6 baking trays",
  prepTime: "PT1H",
  cookTime: "PT18M",
  category: "Dessert",
  cuisine: "Russian",
  keywords: ["honeybread", "honey gingerbread", "pryaniki", "Christmas biscuits", "glazed gingerbread"],
  hero: {
    src: "/recipes/christmas-honeybread-packed.jpg",
    alt: "Bags of Larisa's glazed honeybread tied with red and green ribbons around a lit Christmas candle",
    width: 1553,
    height: 1600,
    caption: "This year's batch, packed, tied and resting until the 26th.",
  },
  ingredients: [
    { item: "Honey", amount: "500 g" },
    { item: "Butter", amount: "300 g" },
    { item: "Dark brown sugar", amount: "250 g" },
    { item: "Plain flour", amount: "1 kg" },
    { item: "Ground almonds", amount: "200 g" },
    { item: "Eggs (or 80 g water)", amount: "2" },
    { item: "Cocoa powder", amount: "2 tbsp" },
    { item: "Ground cinnamon", amount: "2 tsp" },
    { item: "Baking powder", amount: "2 tsp" },
    { item: "Grated lemon zest", amount: "4 tsp" },
    { item: "Ground cardamom", amount: "½ tsp" },
    { item: "Ground allspice", amount: "½ tsp" },
    { item: "Ground cloves", amount: "½ tsp" },
    { item: "Nutmeg", amount: "A little" },
  ],
  glaze:
    "11 packs of icing sugar (80 g each) and lemon juice. For the first coat, mix 7 packs with a cup of lemon juice. For the second, denser coat, mix 4 packs with half a cup.",
  method: [
    "Warm the honey, sugar and butter in a pan, stirring, until the sugar dissolves. Let it cool.",
    "Mix in the almonds, flour, spices, lemon zest, cocoa and eggs, then the baking powder.",
    "Knead until the dough feels like plasticine. Add a little flour if it sticks.",
    "Cover the dough and leave it in the fridge overnight, or for at least 4 hours.",
    "Heat the oven to 180°C. Roll the dough out up to 1 cm thick on a floured surface and cut out shapes.",
    "Bake on a lined tray for 18 minutes, then cool on a rack.",
    "Brush on the first coat of glaze and let it dry. When it no longer sticks to your finger, brush on the second, denser coat.",
    "Pack the biscuits in bags, wrap them in cling film, tie them tightly and leave them for 2 to 3 weeks.",
  ],
  quote: {
    text: "Leave them for two to three weeks. I put them in bags and tie them tightly so no air gets in. You must never leave them open, they dry out straight away. The lemon juice from the glaze soaks into them over that time.",
    source: "Larisa, voice memo, December 2026",
  },
  questions: [
    {
      question: "Why did my honeybread turn out hard?",
      answer:
        "It most likely dried out before the glaze had time to soften it. My mom wraps every batch airtight in bags and cling film and leaves it for two to three weeks. In that time the lemon juice in the glaze soaks in and the biscuits turn soft.",
    },
    {
      question: "Can I use cardamom pods instead of ground cardamom?",
      answer:
        "Yes. Split the pods, take out the black seeds and grind them finely. For half a teaspoon of ground cardamom you need the seeds from roughly 6 to 8 pods. It's slow work, as my friend Rapha and I found out at midnight, so buy it ground if you can.",
    },
    {
      question: "How far ahead should I bake honeybread for Christmas?",
      answer: "Two to three weeks ahead. My mom bakes hers around 10 December and opens them on the 26th.",
    },
    {
      question: "How thick should honeybread dough be?",
      answer:
        "My mom rolls it up to 1 cm thick, twice the 5 mm her printed recipe gives.",
    },
  ],
};

export const RECIPES: readonly Recipe[] = [christmasHoneybread, ...LARISA_RECIPES];

export function getRecipe(collection: string, slug: string): Recipe | null {
  return RECIPES.find((recipe) => recipe.collection === collection && recipe.slug === slug) ?? null;
}
