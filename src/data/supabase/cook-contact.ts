import type { CookContact } from "@/domain";

const WHATSAPP_E164 = /^\+[1-9][0-9]{7,14}$/;

export interface CookContactRow {
  id: string;
  whatsapp_e164: string | null;
  active: boolean;
}

export function toCookContact(row: CookContactRow | null): CookContact | null {
  if (!row?.active || !row.whatsapp_e164 || !WHATSAPP_E164.test(row.whatsapp_e164)) return null;
  return { cookId: row.id, whatsappE164: row.whatsapp_e164 };
}

export function mockNumberOverride(
  cookId: string,
  env: { MOCK_NUMBER?: string; APP_ENV?: string; NODE_ENV?: string } = process.env,
): CookContact | null {
  if (env.APP_ENV === "production" || env.APP_ENV === "staging" || env.NODE_ENV === "production") {
    return null;
  }
  const number = env.MOCK_NUMBER?.trim();
  if (!number) return null;
  return toCookContact({ id: cookId, whatsapp_e164: number, active: true });
}
