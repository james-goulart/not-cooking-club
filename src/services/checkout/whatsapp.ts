import { formatCents, text, type FoodRequestSnapshot, type Locale } from "@/domain";

export function buildWhatsAppUrl(whatsappE164: string, message: string): string {
  const digits = whatsappE164.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildWhatsAppMessage(snapshot: Pick<
  FoodRequestSnapshot,
  "id" | "locale" | "note" | "totalCents" | "lines"
> & {
  cookName: string;
  customerName: string;
}): string {
  const locale: Locale = snapshot.locale;
  // Greet the cook by name, not by the listing title ("Anna · Homemade Kimchi Lisbon" -> "Anna").
  const cookName = snapshot.cookName.split(" · ")[0].trim() || snapshot.cookName;
  const lines = snapshot.lines
    .map((line) => {
      const name = text(line.name, locale);
      const total = formatCents(line.lineTotalCents, locale);
      return `${line.quantity}× ${name} · ${total}`;
    })
    .join("\n");
  const total = formatCents(snapshot.totalCents, locale);
  const note = snapshot.note?.trim() ? snapshot.note.trim() : null;
  // The request id stays out of the message. It is saved in food_requests with the
  // cook, lines and total, which is where invoices are built from.

  if (locale === "pt") {
    return [
      `Olá ${cookName}, sou ${snapshot.customerName} e encontrei-te no Not Cooking Club. Quero pedir:`,
      "",
      lines,
      "",
      `Total: ${total}`,
      note ? `\nNota: ${note}` : "",
      "",
      "Podes confirmar se tens disponibilidade e como combinamos o pagamento e a entrega?",
    ]
      .filter((part) => part !== "")
      .join("\n");
  }

  return [
    `Hello ${cookName}, I'm ${snapshot.customerName} and I found you on Not Cooking Club. I'd like to order:`,
    "",
    lines,
    "",
    `Total: ${total}`,
    note ? `\nNote: ${note}` : "",
    "",
    "Can you let me know if this is available and how we arrange payment and delivery or pickup?",
  ]
    .filter((part) => part !== "")
    .join("\n");
}
