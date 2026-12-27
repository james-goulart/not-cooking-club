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
  meetTitle: string;
  seeDishes: string;
  seeTheDishes: string;
  story: string;
  dishesBy: string;
  pickupIn: string;
  courierCustomer: string;
  courierCook: string;
  courierAgree: string;
  courierNone: string;
  noticeOne: string;
  noticeMany: string;
  lastDelivery: string;
  storyPhotoAlt: string;
  previousPhoto: string;
  nextPhoto: string;
  photoOf: string;
}

export const cookMessages: Record<Locale, CookCopy> = {
  pt: {
    dishes: "O que cozinha",
    back: "Voltar ao catálogo",
    serviceArea: "Zona",
    fulfilment: "Entrega e recolha",
    fulfilmentMissing: "Não indicado. O catálogo não lista métodos de entrega nem de recolha.",
    minimum: "Pedido mínimo",
    minimumMissing: "Não indicado.",
    menuEmpty: "Esta cozinha não tem pratos listados.",
    fixture: "Sem fotografia. Marca de desenvolvimento, não é um retrato.",
    loading: "A carregar a cozinha",
    notFoundTitle: "Chef não encontrado",
    notFoundBody: "Esta cozinha não está no catálogo.",
    errorTitle: "Não foi possível abrir esta cozinha.",
    errorBody: "Tenta outra vez dentro de momentos.",
    retry: "Tentar outra vez",
    meetTitle: "Conheça os chefs",
    seeDishes: "Ver os pratos de {name}",
    seeTheDishes: "Ver os pratos",
    story: "A história",
    dishesBy: "Pratos de {name}",
    pickupIn: "Recolha em {area}",
    courierCustomer: "Marca um estafeta ou recolhe",
    courierCook: "O chef trata da entrega",
    courierAgree: "Combinas a entrega ou a recolha com o chef",
    courierNone: "Só recolha",
    noticeOne: "Encomende com pelo menos 1 dia de antecedência",
    noticeMany: "Encomende com pelo menos {days} dias de antecedência",
    lastDelivery: "Última entrega: {date}",
    storyPhotoAlt: "Fotografia de {name}",
    previousPhoto: "Foto anterior",
    nextPhoto: "Foto seguinte",
    photoOf: "Foto {n} de {total}",
  },
  en: {
    dishes: "What they cook",
    back: "Back to the catalog",
    serviceArea: "Area",
    fulfilment: "Drop-off and pickup",
    fulfilmentMissing: "Not listed. The catalogue does not include drop-off or pickup methods.",
    minimum: "Minimum request",
    minimumMissing: "Not listed.",
    menuEmpty: "This kitchen has no dishes listed.",
    fixture: "No photograph. Development fixture, not a portrait.",
    loading: "Loading the kitchen",
    notFoundTitle: "Chef not found",
    notFoundBody: "This kitchen is not in the catalogue.",
    errorTitle: "This kitchen could not be opened.",
    errorBody: "Try again in a moment.",
    retry: "Try again",
    meetTitle: "Meet the chefs",
    seeDishes: "See {name}'s dishes",
    seeTheDishes: "See the dishes",
    story: "The story",
    dishesBy: "Dishes by {name}",
    pickupIn: "Pickup in {area}",
    courierCustomer: "You book a courier, or pick up",
    courierCook: "The chef arranges delivery",
    courierAgree: "You agree on delivery or pickup with the chef",
    courierNone: "Pickup only",
    noticeOne: "Order at least 1 day ahead",
    noticeMany: "Order at least {days} days ahead",
    lastDelivery: "Last delivery: {date}",
    storyPhotoAlt: "Photo from {name}",
    previousPhoto: "Previous photo",
    nextPhoto: "Next photo",
    photoOf: "Photo {n} of {total}",
  },
};
