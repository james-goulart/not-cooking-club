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
  const lines = snapshot.lines
    .map((line) => {
      const name = text(line.name, locale);
      const total = formatCents(line.lineTotalCents, locale);
      return `${line.quantity}× ${name} — ${total}`;
    })
    .join("\n");
  const total = formatCents(snapshot.totalCents, locale);
  const note = snapshot.note?.trim() ? snapshot.note.trim() : null;

  if (locale === "pt") {
    return [
      `Olá ${snapshot.cookName}, sou ${snapshot.customerName}. Quero pedir:`,
      "",
      lines,
      "",
      `Total: ${total}`,
      note ? `\nNota: ${note}` : "",
      "",
      `Referência ${snapshot.id}. Este pedido ainda não está confirmado.`,
      "Podes confirmar a disponibilidade e como queres combinar o pagamento e a entrega?",
    ]
      .filter((part) => part !== "")
      .join("\n");
  }

  return [
    `Hello ${snapshot.cookName}, I'm ${snapshot.customerName}. I'd like to request:`,
    "",
    lines,
    "",
    `Total: ${total}`,
    note ? `\nNote: ${note}` : "",
    "",
    `Reference ${snapshot.id}. This request is not confirmed yet.`,
    "Can you confirm availability and how we should arrange payment and fulfilment?",
  ]
    .filter((part) => part !== "")
    .join("\n");
}
