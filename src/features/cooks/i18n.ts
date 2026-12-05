import type { Locale } from "@/domain";

export interface CookCopy extends Record<string, string> {
  dishes: string;
  back: string;
  serviceArea: string;
  fulfilment: string;
  fulfilmentMissing: string;
  minimum: string;
  minimumMissing: string;
  menuEmpty: string;
  fixture: string;
  loading: string;
  notFoundTitle: string;
  notFoundBody: string;
  errorTitle: string;
  errorBody: string;
  retry: string;
}

export const cookMessages: Record<Locale, CookCopy> = {
  pt: {
    dishes: "O que cozinha",
    back: "Voltar à comida",
    serviceArea: "Zona",
    fulfilment: "Entrega e recolha",
    fulfilmentMissing: "Não indicado. O catálogo não lista métodos de entrega nem de recolha.",
    minimum: "Pedido mínimo",
    minimumMissing: "Não indicado.",
    menuEmpty: "Esta cozinha não tem pratos listados.",
    fixture: "Sem fotografia. Marca de desenvolvimento, não é um retrato.",
    loading: "A carregar a cozinha",
    notFoundTitle: "Cozinheiro não encontrado",
    notFoundBody: "Esta cozinha não está no catálogo.",
    errorTitle: "Não foi possível abrir esta cozinha.",
    errorBody: "Tenta outra vez dentro de momentos.",
    retry: "Tentar outra vez",
  },
  en: {
    dishes: "What they cook",
    back: "Back to food",
    serviceArea: "Area",
    fulfilment: "Drop-off and pickup",
    fulfilmentMissing: "Not listed. The catalogue does not include drop-off or pickup methods.",
    minimum: "Minimum request",
    minimumMissing: "Not listed.",
    menuEmpty: "This kitchen has no dishes listed.",
    fixture: "No photograph. Development fixture, not a portrait.",
    loading: "Loading the kitchen",
    notFoundTitle: "Cook not found",
    notFoundBody: "This kitchen is not in the catalogue.",
    errorTitle: "This kitchen could not be opened.",
    errorBody: "Try again in a moment.",
    retry: "Try again",
  },
};
