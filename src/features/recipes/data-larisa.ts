import type { Recipe, RecipeImage } from "./types";

/** Larisa's recipes as she gave them to Dasha on WhatsApp. Amounts are left empty where she cooks by eye. */

const base = { collection: "larisa", cook: "Larisa", writer: "Dasha", authorLabel: "Larisa, Dasha's mom", published: "2026-12-15" } as const;

/** Temporary Unsplash photos until Dasha shoots her own. */
function stock(slug: string, alt: string, name: string, photoId: string): RecipeImage {
  return { src: `/recipes/${slug}.jpg`, alt, width: 1200, height: 900, caption: `Photo by ${name} on Unsplash`, credit: { site: "Unsplash", name, url: `https://unsplash.com/photos/${photoId}` } };
}

/** Pexels photos: the page link is the credit; Pexels doesn't require a name. */
function pexels(slug: string, alt: string, pageUrl: string): RecipeImage {
  return { src: `/recipes/${slug}.jpg`, alt, width: 1200, height: 900, caption: "Photo on Pexels", credit: { site: "Pexels", url: pageUrl } };
}

const items = (...list: (string | [string, string])[]) => list.map((entry) => (typeof entry === "string" ? { item: entry } : { item: entry[0], amount: entry[1] }));

export const LARISA_RECIPES: Recipe[] = [
  {
    ...base,
    slug: "blini",
    title: "Larisa's blini",
    summary:
      "Larisa's blini are thin crêpes made with milk, eggs and a little vegetable oil in the batter. The batter should flow off the ladle like silk. Fill them with chicken and mushrooms in cream, or roll them up with cream cheese and salmon for a starter.",
    story: [
      "For a party at my place I rolled her blini up with cream cheese and salmon, and some with cream cheese and jamón. My mom and I came up with that combination together.",
    ],
    category: "Breakfast",
    cuisine: "Russian",
    keywords: ["blini", "Russian crêpes", "thin pancakes", "crêpes with milk"],
    hero: pexels("blini", "A stack of thin lacy blini on a wooden plate", "https://www.pexels.com/photo/brown-bread-on-brown-wooden-plate-4966606/"),
    ingredients: items(
      ["Eggs", "4"],
      ["Sugar (level; less for savoury fillings)", "2 tsp"],
      ["Salt", "½ tsp"],
      ["Bicarbonate of soda, slaked", "½ tsp"],
      ["Milk", "1 l"],
      ["Flour", "7–9 tbsp"],
      ["Vegetable oil", "100 g"],
    ),
    method: [
      "Beat the eggs. Add the sugar, salt, soda, half the milk and all the flour. You get a mix like thick sour cream.",
      "Add the rest of the milk gradually until the batter flows off the ladle like silk.",
      "Stir in the vegetable oil.",
      "Fry thin crêpes in a hot pan.",
    ],
    tips: ["For a chicken and mushroom filling, sauté onion with mushrooms, add chopped boiled chicken, pour in cream and let it simmer."],
    questions: [
      {
        question: "Why are my blini rubbery and full of bubbles?",
        answer: "The batter has too much flour. My mom adds a little more milk to thin it. Rubbery blini still work well for fillings.",
      },
      { question: "How do I make half a batch of blini?", answer: "Use 2 eggs and halve everything else." },
    ],
  },
  {
    ...base,
    slug: "syrniki",
    title: "Larisa's syrniki",
    summary:
      "Syrniki are small pancakes made from tvorog, a soft farmer's cheese, with egg, sour cream and a little flour. Larisa rolls each spoonful of the mix in flour and fries it in vegetable oil until golden on both sides. Her recipe uses about 200 g of tvorog.",
    category: "Breakfast",
    cuisine: "Russian",
    keywords: ["syrniki", "cottage cheese pancakes", "tvorog pancakes", "farmer's cheese pancakes"],
    hero: pexels("syrniki", "Three syrniki with sour cream and berries on a white plate", "https://www.pexels.com/photo/tasty-cottage-cheese-pancakes-with-strawberries-and-sour-cream-sauce-1321882/"),
    ingredients: items(
      ["Tvorog (farmer's cheese)", "About 200 g"],
      ["Egg", "1"],
      ["Sour cream", "1 tbsp"],
      ["Salt", "A pinch"],
      ["Sugar", "2 tsp"],
      ["Flour, plus more for coating", "2 heaped tbsp"],
      "Vegetable oil",
    ),
    method: [
      "Mix the tvorog, egg, sour cream, salt, sugar and flour.",
      "Heat a frying pan with vegetable oil.",
      "Scoop a tablespoon of the mix, roll it in flour and fry until golden on both sides.",
    ],
  },
  {
    ...base,
    slug: "vegetarian-borscht",
    title: "Larisa's vegetarian borscht",
    summary:
      "Larisa's vegetarian borscht is a beetroot soup with carrot, onion, potato and cabbage, cooked on water with no meat. She sautés the onion, carrot and grated beetroot first, then adds water, the potatoes and finally the cabbage. Juicing an extra beetroot into the pot gives a deeper red.",
    category: "Soup",
    cuisine: "Russian",
    keywords: ["vegetarian borscht", "borscht without meat", "beetroot soup", "meat-free borscht"],
    hero: pexels("vegetarian-borscht", "A bowl of red borscht with sour cream and dill", "https://www.pexels.com/photo/red-soup-in-white-ceramic-bowl-8599737/"),
    ingredients: items("Onion", "Carrot", "Beetroot, grated (cooked is fine)", "Potatoes", "Cabbage", "Water", "Bay leaf"),
    method: [
      "Sauté the onion, then the carrot.",
      "Add the grated beetroot and cook a little more, then add water.",
      "Add the potatoes, then the cabbage, and cook until done.",
    ],
    tips: ["Put the bay leaf in only 2 to 3 minutes before the end."],
    questions: [
      { question: "Can I use already cooked beetroot in borscht?", answer: "Yes. Grate the boiled beetroot and add it after the carrot." },
      {
        question: "How do I make borscht redder?",
        answer: "Buy a few extra beetroots. My mom sautés one with the vegetables and juices the others straight into the soup.",
      },
    ],
  },
  {
    ...base,
    slug: "sorrel-soup",
    title: "Larisa's sorrel soup",
    summary:
      "Sorrel soup is a sour green soup of potatoes and fresh sorrel. Larisa serves it with a sliced boiled egg and sour cream. Her main rule is patience: let the soup stand at least an hour before eating. Made in the evening, it tastes best the next day.",
    facts: [{ label: "Rest", value: "At least 1 hour before eating" }],
    category: "Soup",
    cuisine: "Russian",
    keywords: ["sorrel soup", "green borscht", "shchavel soup", "sour green soup"],
    hero: stock("sorrel-soup", "A bowl of light green soup with a parsley leaf", "Aneta Pawlik", "1TgT-NS31tY"),
    ingredients: items("Onion", "Vegetable oil", "Potatoes", "Fresh sorrel", "Salt", "Bay leaf", "Boiled eggs and sour cream, to serve"),
    method: [
      "Fry the onion in vegetable oil, cover with water and bring to the boil.",
      "Add peeled, cut potatoes and cook until almost done.",
      "Add the chopped sorrel and bring back to the boil. Add salt and a bay leaf, cook for about 3 minutes, then turn off the heat.",
      "Let the soup stand before serving, and put a sliced boiled egg and sour cream on each plate.",
    ],
    questions: [
      {
        question: "Why does my sorrel soup taste watery?",
        answer: "You ate it too soon. My mom waits at least an hour after cooking. When she makes it in the evening, it's best the next day.",
      },
    ],
  },
  {
    ...base,
    slug: "mung-bean-soup",
    title: "Larisa's mung bean soup",
    summary:
      "Larisa's mung bean soup is a vegetable soup of onion, carrot, bell pepper, garlic, tomato, mung beans and potatoes. She cooks the mung beans until they start to split, then adds the potatoes and finishes the soup with fresh herbs.",
    category: "Soup",
    keywords: ["mung bean soup", "mash soup", "vegetable soup with mung beans"],
    hero: stock("mung-bean-soup", "A white bowl of green vegetable soup", "Alimentos Fotogénicos", "opuWl484t8o"),
    ingredients: items("Onion", "Carrot", "Bell pepper", "Garlic", "Tomato", "Mung beans, rinsed", "Potatoes", "Fresh herbs"),
    method: [
      "Sauté the onion, carrot, bell pepper, garlic and tomato.",
      "Cover with water and bring to the boil.",
      "Add the rinsed mung beans and cook until they're half done and start to split.",
      "Add the potatoes and cook until tender, then add the herbs.",
    ],
  },
  {
    ...base,
    slug: "pumpkin-soup-coconut-milk",
    title: "Larisa's pumpkin soup with coconut milk",
    summary:
      "Larisa's pumpkin soup is a blended soup of pumpkin, carrot, onion and potato, finished with coconut milk. She adds celery when she has it and serves the soup with croutons, or with prawns or squid fried separately.",
    category: "Soup",
    keywords: ["pumpkin soup", "pumpkin soup with coconut milk", "blended pumpkin soup"],
    hero: stock("pumpkin-soup-coconut-milk", "A bowl of orange pumpkin soup on a blue cloth", "Elena Leya", "JELuDsF96tA"),
    ingredients: items("Onion", "Carrot", "Pumpkin, peeled", "Celery (if you have it)", "Potatoes", "Coconut milk", "Salt", "To serve: croutons, or fried prawns or squid"),
    method: [
      "Sauté the onion and carrot, then cover with water.",
      "Add the pumpkin, the celery if you have it, and the potatoes, and cook until soft.",
      "Blend, stir in coconut milk and season with salt.",
      "Serve with croutons, or with prawns or squid fried separately.",
    ],
  },
  {
    ...base,
    slug: "olivier-salad",
    title: "Larisa's olivier salad",
    summary:
      "Olivier is a salad of boiled potato, carrot and egg with sausage, onion, green peas and mayonnaise, a fixture of New Year tables in Russia. Larisa makes it by eye and keeps the potato in check, so you can still taste the sausage.",
    category: "Salad",
    cuisine: "Russian",
    keywords: ["olivier salad", "Russian salad", "salad olivier", "New Year salad"],
    hero: pexels("olivier-salad", "A bowl of olivier salad with peas, carrot and ham", "https://www.pexels.com/photo/fresh-homemade-russian-olivier-salad-in-a-bowl-35007322/"),
    ingredients: items(["Small potatoes", "2"], ["Carrots", "2"], ["Small onion", "1"], "Sausage (or meat)", "Eggs", "Green peas", "Mayonnaise"),
    method: ["Boil the potatoes, carrots and eggs.", "Dice everything with the onion and sausage and mix with green peas and mayonnaise."],
    questions: [
      {
        question: "How much of each ingredient goes into olivier?",
        answer: "My mom doesn't measure. She keeps the potato from taking over, so you can still taste the sausage.",
      },
    ],
  },
  {
    ...base,
    slug: "herring-under-a-fur-coat",
    title: "Larisa's herring under a fur coat",
    summary:
      "Herring under a fur coat is a layered salad of salted herring, boiled potato, carrot, egg and beetroot, with mayonnaise on every layer. Larisa builds it as potato, herring, potato, onion, carrot, egg and potato, then tops it with beetroot, mayonnaise and finely grated egg.",
    category: "Salad",
    cuisine: "Russian",
    keywords: ["herring under a fur coat", "shuba salad", "layered herring salad", "beetroot herring salad"],
    hero: pexels("herring-under-a-fur-coat", "A round layered herring salad with a beetroot top and grated egg", "https://www.pexels.com/photo/festive-russian-layered-salad-on-dining-table-35569906/"),
    ingredients: items("Boiled potatoes", "Salted herring", "Onion", "Boiled carrot", "Boiled eggs", "Boiled beetroot", "Mayonnaise"),
    method: [
      "Build the layers in this order, spreading mayonnaise on every layer: potato, herring, potato, onion, carrot, egg, potato.",
      "Finish with a layer of beetroot, then mayonnaise, then egg grated on a fine grater.",
    ],
  },
  {
    ...base,
    slug: "warm-crispy-eggplant-salad",
    title: "Warm crispy eggplant salad with sweet chilli",
    summary:
      "This warm salad puts crispy fried eggplant on sliced tomatoes, fresh herbs and cream cheese, with sweet chilli sauce on top. The eggplant gets a coat of cornflour before frying, and soy sauce goes on the eggplant only. Larisa got the recipe from her friend Katya.",
    category: "Salad",
    keywords: ["crispy eggplant salad", "fried aubergine salad", "eggplant with sweet chilli"],
    ingredients: items(
      "Ripe, juicy tomatoes",
      "Fresh herbs (coriander, mint and basil are ideal)",
      "Cream cheese",
      "Sweet chilli sauce",
      "Eggplants",
      ["Cornflour", "2 tbsp"],
      "Oil for frying",
      "Soy sauce",
      "Sesame seeds and sunflower seeds",
    ),
    method: [
      "Slice the tomatoes onto a plate and top with herbs.",
      "Dot with pieces of cream cheese and drizzle with sweet chilli sauce.",
      "Cut the eggplants, put them in a bag with the cornflour and shake until well coated.",
      "Deep-fry them in plenty of oil (a small pot or a deep fryer works), drain on paper towel and sprinkle with soy sauce.",
      "Put the eggplant on the salad, add more sweet chilli on top and sprinkle with sesame and sunflower seeds.",
    ],
    tips: ["Soy sauce goes only on the eggplant. Sweet chilli goes on at the end."],
  },
  {
    ...base,
    slug: "quick-salted-cucumbers",
    title: "Larisa's quick salted cucumbers",
    summary:
      "For quick salted cucumbers, Larisa cuts fresh cucumbers, puts them in a bag with salt, dill and garlic, and leaves them for about three hours. She shakes the bag every hour so they salt evenly. In summer she makes them right before friends come over.",
    facts: [{ label: "Ready in", value: "About 3 hours" }],
    totalTime: "PT3H",
    category: "Starter",
    cuisine: "Russian",
    keywords: ["quick salted cucumbers", "lightly salted cucumbers", "malosolnye ogurtsy", "quick pickles in a bag"],
    hero: pexels("quick-salted-cucumbers", "Sliced salted cucumbers in a wooden bowl", "https://www.pexels.com/photo/pickled-cucumber-in-brown-wooden-bowl-8522681/"),
    ingredients: items("Cucumbers", "Salt", "Dill", "Garlic"),
    method: [
      "Cut the cucumbers crosswise and put them in a bag.",
      "Add salt, dill and garlic crushed with a knife and chopped.",
      "Every hour, toss the bag from hand to hand to mix and salt them evenly.",
      "They're ready in about 3 hours.",
    ],
  },
  {
    ...base,
    slug: "tartar-sauce",
    title: "Larisa's tartar sauce for fish",
    summary: "Larisa's tartar sauce is finely chopped pickled cucumbers and dill mixed with mayonnaise, lemon juice and salt. She makes it to go with fish.",
    category: "Sauce",
    keywords: ["tartar sauce", "tartare sauce for fish", "homemade tartar sauce"],
    hero: stock("tartar-sauce", "A glass bowl of creamy white sauce with cucumber", "Karolina Kołodziejczak", "rhexgeqEBu8"),
    ingredients: items("Pickled cucumbers", "Dill", "Mayonnaise", "Lemon juice", "Salt"),
    method: ["Chop the pickles and dill finely and mix with mayonnaise, lemon juice and salt to taste."],
  },
  {
    ...base,
    slug: "raw-lemon-jam",
    title: "Larisa's raw lemon jam",
    summary:
      "Larisa's raw lemon jam is whole lemons put through a mincer and mixed with sugar, with no cooking. She takes the seeds out first and uses about a cup of sugar per kilo of lemons, always less than one to one, adding more only if the jam tastes too sour.",
    category: "Preserve",
    keywords: ["raw lemon jam", "lemons with sugar", "no-cook lemon jam", "lemon curd without eggs"],
    hero: stock("raw-lemon-jam", "Glass jars of pale lemon jam with whole lemons", "Tania Melnyczuk", "U5a_iziiAhg"),
    ingredients: items("Lemons", ["Sugar", "About 1 cup per kg of lemons"]),
    method: ["Remove all the seeds.", "Put the lemons through a mincer (a blender also works).", "Mix with sugar, taste and add more if it's too sour."],
    questions: [
      {
        question: "Is raw lemon jam the same as lemon curd?",
        answer:
          "No. Lemon curd is cooked with eggs and butter. My mom's version has only two ingredients, lemons and sugar, and she never cooks it.",
      },
      {
        question: "How much sugar do I need for raw lemon jam?",
        answer: "My mom uses about one cup of sugar per kilo of lemons, always less than one to one. Taste it and add more only if it's too sour.",
      },
    ],
  },
  {
    ...base,
    slug: "bigos",
    title: "Larisa's bigos",
    summary:
      "Bigos is sauerkraut braised with onion, a little tomato and sliced sausages. Larisa keeps hers fairly liquid by topping it up with broth or water, and serves it with sour cream. Leave out the sausages and the same method gives plain braised cabbage.",
    category: "Main course",
    cuisine: "Polish",
    keywords: ["bigos", "braised sauerkraut with sausages", "hunter's stew", "braised cabbage"],
    hero: stock("bigos", "Sausages with sauerkraut and mashed potatoes on a white plate", "Minyeong Jeong", "nZ0MB73Clxc"),
    ingredients: items("Onion", "Sauerkraut (or fresh cabbage)", "A little tomato", "Sausages", "Broth or water", "Sour cream, to serve"),
    method: [
      "Fry the onion until golden.",
      "Add the cabbage and a little water and braise it. Watch it so it doesn't dry out or burn.",
      "For bigos, use sauerkraut, add a little tomato and sliced sausages, and keep it more liquid by topping up with broth or water.",
      "Serve with sour cream.",
    ],
    questions: [
      { question: "Can I make bigos without sausages?", answer: "Yes. Without sausages, the same method gives plain braised cabbage." },
    ],
  },
  {
    ...base,
    slug: "chicken-legs-sour-cream-garlic",
    title: "Larisa's chicken legs in sour cream and garlic",
    summary:
      "Larisa fries chicken legs and thighs in vegetable oil, then braises them under a lid in a sauce of sour cream, garlic, salt and pepper, thinned with a little water.",
    category: "Main course",
    keywords: ["chicken in sour cream", "chicken legs with garlic", "braised chicken thighs", "smetana chicken"],
    hero: stock("chicken-legs-sour-cream-garlic", "Chicken in a creamy sauce in a cast-iron skillet", "SJ", "PrGHwtV9Tz0"),
    ingredients: items("Chicken legs and thighs", "Vegetable oil", "Sour cream", "Garlic", "Salt and black pepper", "Water"),
    method: [
      "Fry the legs and thighs on both sides in vegetable oil.",
      "Make a sauce from sour cream, garlic, salt and pepper to taste, and thin it with a little water.",
      "Pour the sauce over the chicken and braise it under a lid until done.",
    ],
  },
  {
    ...base,
    slug: "gravlax-dill-vodka",
    title: "Larisa's gravlax with dill and vodka",
    summary:
      "Larisa's gravlax is a kilo of skin-on fish fillet cured with salt, sugar, vodka and a bunch of dill. She leaves it out for about three hours, then keeps it in the fridge for three to four days, turning it over every day.",
    facts: [
      { label: "Out of the fridge", value: "About 3 hours" },
      { label: "Cure", value: "3 to 4 days in the fridge" },
    ],
    totalTime: "P3D",
    category: "Starter",
    keywords: ["gravlax", "cured salmon with dill", "cured fish with vodka", "homemade gravlax"],
    hero: stock("gravlax-dill-vodka", "Slices of cured salmon with fresh dill on a serving plate", "Supradoc", "0tcBufJZ-pE"),
    ingredients: items(["Fish fillet, skin on", "1 kg"], ["Salt", "1 heaped tbsp"], ["Sugar", "1 heaped tbsp"], ["Vodka", "100 g"], ["Dill", "1 bunch"]),
    method: [
      "Mix the salt, sugar and vodka into a paste and spread it over both sides of the fish.",
      "Crush the dill in your hands. Fold the fish in half, skin side out, with the dill inside.",
      "Lay it in a dish and pour any leftover paste over it.",
      "Cover with cheesecloth or thin cotton, then a plastic bag, and weigh it down if you can.",
      "Leave it out for about 3 hours, then move it to the fridge.",
      "Turn the fish over every day for 3 to 4 days while it cures.",
    ],
    questions: [
      { question: "How long does gravlax take to cure?", answer: "About 3 hours out of the fridge, then 3 to 4 days in the fridge. My mom turns the fish over every day." },
      { question: "How long can gravlax stay out of the fridge in summer?", answer: "In hot weather my mom keeps it out for 2 hours at most." },
    ],
  },
];
