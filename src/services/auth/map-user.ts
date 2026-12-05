import type { User } from "@supabase/supabase-js";
import type { AuthUser } from "@/domain";

const CONTROL = /[\u0000-\u001F\u007F]/;
const USER_ID = /^[A-Za-z0-9_-]{1,128}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function toAuthUser(user: Pick<User, "id" | "email" | "user_metadata">): AuthUser | null {
  const metadata = user.user_metadata ?? {};
  return parseAuthUser({
    id: user.id,
    email: user.email,
    displayName: metadata.full_name ?? metadata.name,
    avatarUrl: metadata.avatar_url ?? metadata.picture,
  });
}

export function parseAuthUser(value: unknown): AuthUser | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  if (typeof record.id !== "string" || !USER_ID.test(record.id)) return null;
  const email = normalizeEmail(record.email);
  if (!email) return null;
  return {
    id: record.id,
    email,
    displayName: normalizeDisplayName(record.displayName),
    avatarUrl: httpsUrl(record.avatarUrl),
  };
}

function normalizeEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim();
  if (email.length > 320 || CONTROL.test(email) || /\s/.test(email) || !EMAIL.test(email)) return null;
  return email;
}

function normalizeDisplayName(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const name = value.replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim();
  if (!name) return null;
  return name.slice(0, 80);
}

function httpsUrl(value: unknown): string | null {
  if (typeof value !== "string" || value.length === 0 || value.length > 2048) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password) return null;
    return url.href;
  } catch {
    return null;
  }
}
