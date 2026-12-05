import { parseWhatsAppHandoff } from "@/features/checkout/whatsapp-link";

const STORAGE_KEY = "ntec.handoff.v1";

export interface StoredHandoff {
  requestId: string;
  cookId: string;
  whatsappUrl: string;
  message: string;
  userId: string;
}

interface StoredShape {
  requestId: string;
  cookId: string;
  whatsappUrl: string;
  userId: string;
}

function isShape(value: unknown): value is StoredShape {
  if (!value || typeof value !== "object") return false;
  const record = value as Partial<StoredShape>;
  return (
    typeof record.requestId === "string" &&
    record.requestId.length > 0 &&
    typeof record.cookId === "string" &&
    record.cookId.length > 0 &&
    typeof record.whatsappUrl === "string" &&
    typeof record.userId === "string" &&
    record.userId.length > 0
  );
}

export function readStoredHandoff(): StoredHandoff | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isShape(parsed)) {
      window.sessionStorage.removeItem(STORAGE_KEY);
      return null;
    }
    const link = parseWhatsAppHandoff(parsed.whatsappUrl);
    if (!link) {
      window.sessionStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return {
      requestId: parsed.requestId,
      cookId: parsed.cookId,
      whatsappUrl: link.url,
      message: link.message,
      userId: parsed.userId,
    };
  } catch {
    return null;
  }
}

export function writeStoredHandoff(handoff: StoredHandoff): void {
  if (typeof window === "undefined") return;
  const link = parseWhatsAppHandoff(handoff.whatsappUrl);
  if (!link) return;
  try {
    const stored: StoredShape = {
      requestId: handoff.requestId,
      cookId: handoff.cookId,
      whatsappUrl: link.url,
      userId: handoff.userId,
    };
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
  } catch {
    // The on-screen handoff still works for this render.
  }
}

export function clearStoredHandoff(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing else to clear.
  }
}
