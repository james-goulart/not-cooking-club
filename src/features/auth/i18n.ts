import type { Locale } from "@/domain";

export type AuthCopy = {
  signIn: string;
  signOut: string;
  signedInAs: string;
  notConfigured: string;
  cancelled: string;
  failed: string;
  missing_code: string;
  emailLabel: string;
  sameEmail: string;
  sendLink: string;
  sendingLink: string;
  linkSent: string;
  emailInvalid: string;
  emailNotAuthorized: string;
  emailRateLimited: string;
  emailFailed: string;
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
    emailLabel: "Email",
    sameEmail: "Se já entraste com Google, usa esse mesmo email. Fica a mesma conta.",
    sendLink: "Enviar ligação de acesso",
    sendingLink: "A enviar…",
    linkSent: "Enviámos a ligação para o teu email. O carrinho segue nessa ligação.",
    emailInvalid: "Esse email não parece válido.",
    emailNotAuthorized: "Este projeto ainda só envia emails de teste para a equipa. Configura um SMTP próprio no Supabase.",
    emailRateLimited: "Espera um minuto antes de pedir outra ligação.",
    emailFailed: "Não foi possível enviar a ligação. Tenta novamente.",
  },
  en: {
    signIn: "Continue with Google",
    signOut: "Sign out",
    signedInAs: "Signed in as",
    notConfigured: "Google sign-in is not configured in this environment.",
    cancelled: "Sign-in was cancelled. Your cart is unchanged.",
    failed: "Google sign-in did not finish. Try again.",
    missing_code: "Google did not return a valid sign-in code.",
    emailLabel: "Email",
    sameEmail: "If you already used Google, use that same email. It stays one account.",
    sendLink: "Email me a sign-in link",
    sendingLink: "Sending…",
    linkSent: "We sent a link to your email. It brings this cart with it.",
    emailInvalid: "That email does not look valid.",
    emailNotAuthorized: "This project can only email the team until custom SMTP is configured in Supabase.",
    emailRateLimited: "Wait a minute before asking for another link.",
    emailFailed: "The sign-in link could not be sent. Try again.",
  },
};
