import type { Locale } from "@/domain";

export const cartMessages: Record<Locale, Record<string, string>> = {
  pt: {
    title: "O teu pedido",
    empty: "O carrinho está vazio.",
    replaceTitle: "Trocar de cozinheiro?",
    replaceBody: "O carrinho só pode ter comida de uma pessoa. Substituir o pedido atual?",
    confirm: "Substituir",
    cancel: "Cancelar",
    remove: "Remover",
    total: "Total",
    checkout: "Continuar",
    decrease: "Diminuir",
    increase: "Aumentar",
  },
  en: {
    title: "Your request",
    empty: "Your cart is empty.",
    replaceTitle: "Switch cook?",
    replaceBody: "A cart can only hold food from one cook. Replace the current request?",
    confirm: "Replace",
    cancel: "Cancel",
    remove: "Remove",
    total: "Total",
    checkout: "Continue",
    decrease: "Decrease",
    increase: "Increase",
  },
};
