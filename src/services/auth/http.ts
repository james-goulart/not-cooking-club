export const PRIVATE_CACHE_CONTROL = "private, no-store, max-age=0";

export function applyPrivateNoStore(headers: Headers): void {
  headers.set("Cache-Control", PRIVATE_CACHE_CONTROL);
  headers.set("CDN-Cache-Control", "no-store");
  headers.set("Pragma", "no-cache");
  headers.set("Vary", "Cookie");
  headers.set("Referrer-Policy", "no-referrer");
  headers.set("X-Content-Type-Options", "nosniff");
}
