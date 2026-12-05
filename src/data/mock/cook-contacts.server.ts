import "server-only";
import type { CookContactLookup } from "@/domain";

const PHONES: Record<string, string> = {
  cook_marta: "+351910000001",
  cook_kenji: "+351910000002",
  cook_aisha: "+351910000003",
  cook_rui: "+351910000004",
  cook_ines: "+351910000005",
};

export const mockCookContacts: CookContactLookup = {
  async getContact(cookId) {
    const whatsappE164 = PHONES[cookId];
    if (!whatsappE164) return null;
    return { cookId, whatsappE164 };
  },
};
