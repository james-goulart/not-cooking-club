import { safeInternalPath } from "@/lib/paths";

const BASE_ORIGIN = "https://ntec.invalid";
const CONTROL = /[\u0000-\u001F\u007F]/;
const UNICODE_SLASH = /[\u2044\u2215\u29F8\uFF0F\uFF3C]/;

/**
 * Same-site return path for OAuth. Passes through `safeInternalPath`, then
 * rejects protocol-relative URLs, backslashes, control characters, and
 * encodings that decode into those forms.
 */
export function safeReturnPath(value: string | null | undefined, fallback = "/checkout"): string {
  const base = normalizeInternalPath(fallback) ?? "/checkout";
  if (typeof value !== "string") return base;
  const contracted = safeInternalPath(value, base);
  return normalizeInternalPath(contracted) ?? base;
}

function normalizeInternalPath(value: string): string | null {
  if (value.length === 0 || value.length > 512) return null;
  if (!isStructurallySafe(value)) return null;
  if (!decodedPathStaysInternal(pathnameOf(value))) return null;

  let url: URL;
  try {
    url = new URL(value, BASE_ORIGIN);
  } catch {
    return null;
  }
  if (url.origin !== BASE_ORIGIN || url.username || url.password) return null;

  url.searchParams.delete("auth");
  const path = `${url.pathname}${url.search}${url.hash}`;
  if (!path.startsWith("/") || path.startsWith("//")) return null;
  if (path.includes("\\") || path.includes("://")) return null;
  return path;
}

function pathnameOf(value: string): string {
  return value.split(/[?#]/, 1)[0] ?? value;
}

function decodedPathStaysInternal(path: string): boolean {
  let current = path;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    if (!isStructurallySafe(current)) return false;
    let decoded: string;
    try {
      decoded = decodeURIComponent(current);
    } catch {
      return false;
    }
    if (decoded === current) return true;
    current = decoded;
  }
  return isStructurallySafe(current);
}

function isStructurallySafe(value: string): boolean {
  if (CONTROL.test(value) || /\s/.test(value) || value.includes("\\")) return false;
  if (UNICODE_SLASH.test(value)) return false;
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("://")) return false;
  return true;
}
