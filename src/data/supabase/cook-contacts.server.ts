import "server-only";
import type { CookContactLookup } from "@/domain";
import { mockCookContacts } from "@/data/mock/cook-contacts.server";
import { toCookContact, type CookContactRow } from "@/data/supabase/cook-contact";
import { createSupabaseServiceClient } from "@/lib/supabase/service";

function isContactRow(value: unknown): value is CookContactRow {
  if (!value || typeof value !== "object") return false;
  const row = value as Partial<CookContactRow>;
  return typeof row.id === "string" && typeof row.active === "boolean";
}

export function getCookContactLookup(): CookContactLookup {
  return {
    async getContact(cookId) {
      const service = createSupabaseServiceClient();
      if (!service) return mockCookContacts.getContact(cookId);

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
