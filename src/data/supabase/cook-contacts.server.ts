import "server-only";
import type { CookContact, CookContactLookup } from "@/domain";
import { toCookContact, type CookContactRow } from "@/data/supabase/cook-contact";
import { createSupabaseServiceClient } from "@/lib/supabase/service";

function mockContact(cookId: string): CookContact | null {
  const number = process.env.MOCK_NUMBER?.trim();
  if (!number) return null;
  return toCookContact({ id: cookId, whatsapp_e164: number, active: true });
}

function isContactRow(value: unknown): value is CookContactRow {
  if (!value || typeof value !== "object") return false;
  const row = value as Partial<CookContactRow>;
  return typeof row.id === "string" && typeof row.active === "boolean";
}

export function getCookContactLookup(): CookContactLookup {
  return {
    async getContact(cookId) {
      const mock = mockContact(cookId);
      if (mock) return mock;

      const service = createSupabaseServiceClient();
      if (!service) return null;

      const { data, error } = await service
        .from("cooks")
        .select("id, whatsapp_e164, active")
        .eq("id", cookId)
        .maybeSingle();
      if (error) throw new Error("Cook contact lookup failed.");
      if (!isContactRow(data)) return null;
      return toCookContact(data);
    },
  };
}
