import type { LocalizedText } from "@/domain/locale";

export interface CookPublic {
  id: string;
  slug: string;
  displayName: string;
  bio: LocalizedText;
  neighborhood: string;
  city: string;
  active: boolean;
  imagePath: string | null;
}

export interface CookContact {
  cookId: string;
  whatsappE164: string;
}

export interface CookContactLookup {
  getContact(cookId: string): Promise<CookContact | null>;
}
