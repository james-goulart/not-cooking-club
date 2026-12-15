import type { Allergen, Locale } from "@/domain";

export interface CatalogueCopy extends Record<string, string> {
  eyebrow: string;
  headline: string;
  intro: string;
  meetCooks: string;
  trustCooks: string;
  trustReply: string;
  trustPickup: string;
  cooksHeading: string;
  cooksLead: string;
  foodHeading: string;
  searchLabel: string;
  searchPlaceholder: string;
  cookFilter: string;
  allCooks: string;
  availability: string;
  availabilityAll: string;
  availabilityOnly: string;
  portion: string;
  portionAll: string;
  portionIndividual: string;
  portionShared: string;
  reset: string;
  resultCount: string;
  resultCountOne: string;
  menuCount: string;
  menuCountOne: string;
  noResults: string;
  empty: string;
  errorTitle: string;
  errorBody: string;
  retry: string;
  added: string;
  cartFull: string;
  unavailable: string;
  available: string;
  add: string;
  orderOn: string;
  orderOffsite: string;
  back: string;
  allergens: string;
  allergensMissing: string;
  ingredients: string;
  ingredientsMissing: string;
  servings: string;
  portionIndividualDetail: string;
  portionSharedDetail: string;
  portionNote: string;
  availabilityLabel: string;
  fixture: string;
  loading: string;
  notFoundTitle: string;
  notFoundBody: string;
  allergen_gluten: string;
  allergen_crustaceans: string;
  allergen_eggs: string;
  allergen_fish: string;
  allergen_peanuts: string;
  allergen_soy: string;
  allergen_milk: string;
  allergen_nuts: string;
  allergen_celery: string;
  allergen_mustard: string;
  allergen_sesame: string;
  allergen_sulphites: string;
  allergen_lupin: string;
  allergen_molluscs: string;
}

export const catalogueMessages: Record<Locale, CatalogueCopy> = {
  pt: {
    eyebrow: "Orders until 27 December",
    headline: "Let local chefs help with your holiday table",
    intro:
      "Order salads, mains and desserts until 27 December. Each cook confirms your order on WhatsApp, and you pay them directly.",
    meetCooks: "Meet the {count} cooks",
    trustCooks: "{count} cooks in Lisbon",
    trustReply: "Cooks reply within 24h",
    trustPickup: "You pick up or book a courier",
    cooksHeading: "Os cozinheiros",
    cooksLead: "Quatro cozinhas à volta de Lisboa. Abre uma para ver só o que ela faz.",
    foodHeading: "O catálogo",
    searchLabel: "Procurar pratos ou cozinheiros",
    searchPlaceholder: "Nome do prato, descrição ou cozinheiro",
    cookFilter: "Cozinheiro",
    allCooks: "Todos",
    availability: "Disponibilidade",
    availabilityAll: "Todos os pratos",
    availabilityOnly: "Só disponíveis",
    portion: "Porção",
    portionAll: "Todas as porções",
    portionIndividual: "Porção individual",
    portionShared: "Para partilhar",
    reset: "Limpar filtros",
    resultCount: "{count} pratos",
    resultCountOne: "1 prato",
    menuCount: "{count} pratos",
    menuCountOne: "1 prato",
    noResults: "Nada corresponde a esta procura. Limpa os filtros ou experimenta o nome do cozinheiro.",
    empty: "Ainda não há pratos neste catálogo.",
    errorTitle: "Não foi possível abrir o catálogo.",
    errorBody: "Tenta outra vez dentro de momentos.",
    retry: "Tentar outra vez",
    added: "Adicionado ao pedido.",
    cartFull: "O pedido já tem {max} pratos.",
    unavailable: "Esgotado",
    available: "Disponível",
    add: "Adicionar",
    orderOn: "Encomendar em {site}",
    orderOffsite: "Encomenda e paga no site de {cook}.",
    back: "Voltar ao catálogo",
    allergens: "Alergénios",
    allergensMissing: "Não indicados. A ausência de lista não declara o prato seguro.",
    ingredients: "Ingredientes",
    ingredientsMissing: "Não há uma lista de ingredientes. A descrição é a única nota de quem cozinha.",
    servings: "Porções",
    portionIndividualDetail: "Refeição individual, 1 porção",
    portionSharedDetail: "Prato para partilhar, {count} porções",
    portionNote:
      "Uma porção é uma refeição individual. Várias porções são um prato para partilhar. O catálogo não marca marmitas como um tipo à parte.",
    availabilityLabel: "Disponibilidade",
    fixture: "Sem fotografia. Marca de desenvolvimento, não é uma foto do prato.",
    loading: "A carregar a comida",
    notFoundTitle: "Prato não encontrado",
    notFoundBody: "Este prato não está no catálogo.",
    allergen_gluten: "glúten",
    allergen_crustaceans: "crustáceos",
    allergen_eggs: "ovos",
    allergen_fish: "peixe",
    allergen_peanuts: "amendoins",
    allergen_soy: "soja",
    allergen_milk: "leite",
    allergen_nuts: "frutos de casca rija",
    allergen_celery: "aipo",
    allergen_mustard: "mostarda",
    allergen_sesame: "sésamo",
    allergen_sulphites: "sulfitos",
    allergen_lupin: "tremoço",
    allergen_molluscs: "moluscos",
  },
  en: {
    eyebrow: "Orders until 27 December",
    headline: "Let local chefs help with your holiday table",
    intro:
      "Order salads, mains and desserts until 27 December. Each cook confirms your order on WhatsApp, and you pay them directly.",
    meetCooks: "Meet the {count} cooks",
    trustCooks: "{count} cooks in Lisbon",
    trustReply: "Cooks reply within 24h",
    trustPickup: "You pick up or book a courier",
    cooksHeading: "The cooks",
    cooksLead: "Four kitchens around Lisbon. Open one to see only what they cook.",
    foodHeading: "The catalogue",
    searchLabel: "Search dishes or cooks",
    searchPlaceholder: "Dish name, description, or cook",
    cookFilter: "Cook",
    allCooks: "All",
    availability: "Availability",
    availabilityAll: "All dishes",
    availabilityOnly: "Available only",
    portion: "Portion",
    portionAll: "All portions",
    portionIndividual: "Individual portion",
    portionShared: "To share",
    reset: "Clear filters",
    resultCount: "{count} dishes",
    resultCountOne: "1 dish",
    menuCount: "{count} dishes",
    menuCountOne: "1 dish",
    noResults: "Nothing matches this search. Clear the filters or try the cook’s name.",
    empty: "There are no dishes in this catalogue yet.",
    errorTitle: "The catalogue could not be opened.",
    errorBody: "Try again in a moment.",
    retry: "Try again",
    added: "Added to the request.",
    cartFull: "The request already has {max} dishes.",
    unavailable: "Unavailable",
    available: "Available",
    add: "Add",
    orderOn: "Order on {site}",
    orderOffsite: "You order and pay on {cook}'s own site.",
    back: "Back to the catalog",
    allergens: "Allergens",
    allergensMissing: "Not supplied. A missing list does not declare this dish safe.",
    ingredients: "Ingredients",
    ingredientsMissing: "No ingredient list is supplied. The description is the only note from the cook.",
    servings: "Portions",
    portionIndividualDetail: "Individual meal, 1 portion",
    portionSharedDetail: "Dish to share, {count} portions",
    portionNote:
      "One portion is an individual meal. Several portions are a dish to share. The catalogue does not mark meal-prep packs as a separate type.",
    availabilityLabel: "Availability",
    fixture: "No photograph. Development fixture, not a photo of the dish.",
    loading: "Loading the food",
    notFoundTitle: "Dish not found",
    notFoundBody: "This dish is not in the catalogue.",
    allergen_gluten: "gluten",
    allergen_crustaceans: "crustaceans",
    allergen_eggs: "eggs",
    allergen_fish: "fish",
    allergen_peanuts: "peanuts",
    allergen_soy: "soy",
    allergen_milk: "milk",
    allergen_nuts: "tree nuts",
    allergen_celery: "celery",
    allergen_mustard: "mustard",
    allergen_sesame: "sesame",
    allergen_sulphites: "sulphites",
    allergen_lupin: "lupin",
    allergen_molluscs: "molluscs",
  },
};

export function allergenLabels(copy: CatalogueCopy): Record<Allergen, string> {
  return {
    gluten: copy.allergen_gluten,
    crustaceans: copy.allergen_crustaceans,
    eggs: copy.allergen_eggs,
    fish: copy.allergen_fish,
    peanuts: copy.allergen_peanuts,
    soy: copy.allergen_soy,
    milk: copy.allergen_milk,
    nuts: copy.allergen_nuts,
    celery: copy.allergen_celery,
    mustard: copy.allergen_mustard,
    sesame: copy.allergen_sesame,
    sulphites: copy.allergen_sulphites,
    lupin: copy.allergen_lupin,
    molluscs: copy.allergen_molluscs,
  };
}
