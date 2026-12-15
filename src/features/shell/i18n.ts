import type { Locale } from "@/domain";

export interface ShellCopy {
  [key: string]: string;
  productName: string;
  food: string;
  cooks: string;
  how: string;
  recipes: string;
  announcement: string;
  footerResponsibility: string;
  cart: string;
  cartWithCount: string;
  language: string;
  languageSwitch: string;
  menu: string;
  signIn: string;
  signOut: string;
  accountLoading: string;
  signInUnavailable: string;
  tagline: string;
  skip: string;
  primaryNav: string;
  accountNav: string;
  analyticsTitle: string;
  analyticsLead: string;
  analyticsAccept: string;
  analyticsDecline: string;
}

export const shellMessages: Record<Locale, ShellCopy> = {
  pt: {
    productName: "Not Cooking Club",
    food: "Catálogo",
    cooks: "Cozinheiros",
    how: "Como funciona",
    recipes: "Receitas",
    announcement: "Encomendas de Natal abertas até 27 de dezembro · Pagas diretamente ao cozinheiro",
    footerResponsibility: "Cada cozinheiro é responsável pela sua comida, ingredientes e informação de alergénios.",
    cart: "Carrinho",
    cartWithCount: "Carrinho, {count}",
    language: "Idioma",
    languageSwitch: "Mudar para inglês",
    menu: "Menu",
    signIn: "Entrar",
    signOut: "Sair",
    accountLoading: "A verificar a conta",
    signInUnavailable: "O início de sessão Google não está configurado neste ambiente.",
    tagline: "hello@notcookingclub.com",
    skip: "Saltar para o conteúdo",
    primaryNav: "Principal",
    accountNav: "Conta",
    analyticsTitle: "Podemos medir a utilização?",
    analyticsLead: "A medição só começa se aceitares. Não inclui o pedido nem a mensagem.",
    analyticsAccept: "Aceitar medição",
    analyticsDecline: "Recusar medição",
  },
  en: {
    productName: "Not Cooking Club",
    food: "Catalog",
    cooks: "Cooks",
    how: "How it works",
    recipes: "Recipes",
    announcement: "Holiday orders open until 27 December · You pay the cook directly",
    footerResponsibility: "Each cook is responsible for their own food, ingredients and allergen information.",
    cart: "Cart",
    cartWithCount: "Cart, {count}",
    language: "Language",
    languageSwitch: "Switch to Portuguese",
    menu: "Menu",
    signIn: "Sign in",
    signOut: "Sign out",
    accountLoading: "Checking account",
    signInUnavailable: "Google sign-in is not configured in this environment.",
    tagline: "hello@notcookingclub.com",
    skip: "Skip to content",
    primaryNav: "Primary",
    accountNav: "Account",
    analyticsTitle: "May we measure usage?",
    analyticsLead: "Measurement starts only if you accept. It does not include the request or the message.",
    analyticsAccept: "Accept measurement",
    analyticsDecline: "Decline measurement",
  },
};
