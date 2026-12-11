import { oauthOrigin } from "@/services/auth/google-oauth";
import { safeReturnPath } from "@/services/auth/return-path";

const PUBLIC_SITE = "https://notcookingclub.com";

const CART_TOKEN = /^[-A-Za-z0-9_]+$/;

export function publicRedirectOrigin(requestUrl: string, headers: Headers): string {
  return (
    oauthOrigin(requestUrl, headers.get("x-forwarded-host") ?? headers.get("host"), headers.get("x-forwarded-proto")) ??
    PUBLIC_SITE
  );
}

export function magicLinkDestination(next: string | null, cart: string | null, auth: string | null = null): string {
  const path = safeReturnPath(next);
  const params = new URLSearchParams();
  if (cart && cart.length <= 1500 && CART_TOKEN.test(cart)) params.set("cart", cart);
  if (auth) params.set("auth", auth);
  const query = params.toString();
  if (!query) return path;
  return path.includes("?") ? `${path}&${query}` : `${path}?${query}`;
}
