const MIN_PHONE_DIGITS = 8;
const MAX_PHONE_DIGITS = 15;

export interface WhatsAppHandoffLink {
  url: string;
  message: string;
}

export function parseWhatsAppHandoff(value: string): WhatsAppHandoffLink | null {
  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:") return null;
  if (parsed.username || parsed.password || parsed.port) return null;
  if (parsed.hostname !== "wa.me") return null;
  const digits = parsed.pathname.replace(/\D/g, "");
  if (digits.length < MIN_PHONE_DIGITS || digits.length > MAX_PHONE_DIGITS) return null;
  return { url: parsed.toString(), message: parsed.searchParams.get("text") ?? "" };
}
