import type { Locale } from "@/domain";

export const authMessages: Record<Locale, Record<string, string>> = {
  pt: {
    signIn: "Continuar com Google",
    signOut: "Sair",
    notConfigured: "O início de sessão Google ainda não está configurado neste ambiente.",
  },
  en: {
    signIn: "Continue with Google",
    signOut: "Sign out",
    notConfigured: "Google sign-in is not configured in this environment.",
  },
};
