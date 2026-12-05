import type { Locale } from "@/domain";

export interface ShellCopy {
  [key: string]: string;
  productName: string;
  food: string;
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
  analyticsLead: string;
  analyticsAccept: string;
  analyticsDecline: string;
}

export const shellMessages: Record<Locale, ShellCopy> = {
  pt: {
    productName: "Nothing to Eat Club",
    food: "Comida",
    cart: "Carrinho",
    cartWithCount: "Carrinho, {count}",
    language: "Idioma",
    languageSwitch: "Mudar para inglês",
    menu: "Menu",
    signIn: "Entrar",
    signOut: "Sair",
    accountLoading: "A verificar a conta",
    signInUnavailable: "O início de sessão Google não está configurado neste ambiente.",
    tagline: "Comida caseira, por encomenda.",
    skip: "Saltar para o conteúdo",
    primaryNav: "Principal",
    accountNav: "Conta",
    analyticsLead: "A medição só começa se aceitares. Não inclui o pedido nem a mensagem.",
    analyticsAccept: "Aceitar medição",
    analyticsDecline: "Recusar medição",
  },
  en: {
    productName: "Nothing to Eat Club",
    food: "Food",
    cart: "Cart",
    cartWithCount: "Cart, {count}",
    language: "Language",
    languageSwitch: "Switch to Portuguese",
    menu: "Menu",
    signIn: "Sign in",
    signOut: "Sign out",
    accountLoading: "Checking account",
    signInUnavailable: "Google sign-in is not configured in this environment.",
    tagline: "Homemade food, by request.",
    skip: "Skip to content",
    primaryNav: "Primary",
    accountNav: "Account",
    analyticsLead: "Measurement starts only if you accept. It does not include the request or the message.",
    analyticsAccept: "Accept measurement",
    analyticsDecline: "Decline measurement",
  },
};
