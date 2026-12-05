import type { CookPublic } from "@/domain";

export const MOCK_COOKS: readonly CookPublic[] = [
  {
    id: "cook_marta",
    slug: "marta-alves",
    displayName: "Marta Alves",
    bio: {
      pt: "Cozinha de panela ao domingo, no Campo de Ourique. Caldos, assados e o que sobra da mesa de casa.",
      en: "Sunday-pot cooking in Campo de Ourique. Soups, roasts, and whatever is left from the family table.",
    },
    neighborhood: "Campo de Ourique",
    city: "Lisboa",
    active: true,
    imagePath: null,
  },
  {
    id: "cook_kenji",
    slug: "kenji-okada",
    displayName: "Kenji Okada",
    bio: {
      pt: "Refeições japonesas de casa, feitas de manhã na Mouraria para levar ao almoço.",
      en: "Home-style Japanese meals, cooked in the morning in Mouraria and packed for lunch.",
    },
    neighborhood: "Mouraria",
    city: "Lisboa",
    active: true,
    imagePath: null,
  },
  {
    id: "cook_aisha",
    slug: "aisha-benali",
    displayName: "Aisha Benali",
    bio: {
      pt: "Tajines, harira e pratos de forno. Cozinha de família em Arroios, sempre com pão à parte.",
      en: "Tagines, harira, and oven dishes. Family cooking in Arroios, bread always on the side.",
    },
    neighborhood: "Arroios",
    city: "Lisboa",
    active: true,
    imagePath: null,
  },
  {
    id: "cook_rui",
    slug: "rui-costa",
    displayName: "Rui Costa",
    bio: {
      pt: "Marmitas da semana em Alvalade. Taças simples, porções medidas, sem menu de restaurante.",
      en: "Weekday meal prep in Alvalade. Plain bowls, measured portions, nothing like a restaurant menu.",
    },
    neighborhood: "Alvalade",
    city: "Lisboa",
    active: true,
    imagePath: null,
  },
  {
    id: "cook_ines",
    slug: "ines-ferreira",
    displayName: "Inês Ferreira",
    bio: {
      pt: "Comida de tacho e forno em Alcântara. Mais legumes, massa e doce de casa do que carne.",
      en: "Pot and oven food in Alcântara. More vegetables, pasta, and home pudding than meat.",
    },
    neighborhood: "Alcântara",
    city: "Lisboa",
    active: true,
    imagePath: null,
  },
];
