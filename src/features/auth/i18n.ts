import type { Locale } from "@/domain";

export type AuthCopy = {
  signIn: string;
  signOut: string;
  signedInAs: string;
  notConfigured: string;
  cancelled: string;
  failed: string;
  missing_code: string;
} & Record<string, string>;

export const authMessages: Record<Locale, AuthCopy> = {
  pt: {
    signIn: "Continuar com Google",
    signOut: "Sair",
    signedInAs: "Sessão iniciada como",
    notConfigured: "O início de sessão Google ainda não está configurado neste ambiente.",
    cancelled: "O início de sessão foi cancelado. O carrinho mantém-se.",
    failed: "Não foi possível iniciar sessão. Tenta novamente.",
    missing_code: "O Google não devolveu um código de sessão válido.",
  },
  en: {
    signIn: "Continue with Google",
    signOut: "Sign out",
    signedInAs: "Signed in as",
    notConfigured: "Google sign-in is not configured in this environment.",
    cancelled: "Sign-in was cancelled. Your cart is unchanged.",
    failed: "Google sign-in did not finish. Try again.",
    missing_code: "Google did not return a valid sign-in code.",
  },
};
