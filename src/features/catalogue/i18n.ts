import type { Locale } from "@/domain";

export const catalogueMessages: Record<Locale, Record<string, string>> = {
  pt: {
    intro: "Comida caseira de cozinheiros independentes em Lisboa. O pagamento e a entrega combinam-se diretamente.",
    add: "Adicionar",
    unavailable: "Esgotado",
    back: "Voltar à comida",
    allergens: "Alergénios",
    servings: "Porções",
  },
  en: {
    intro: "Homemade food from independent cooks in Lisbon. Payment and delivery are arranged directly.",
    add: "Add",
    unavailable: "Unavailable",
    back: "Back to food",
    allergens: "Allergens",
    servings: "Servings",
  },
};
