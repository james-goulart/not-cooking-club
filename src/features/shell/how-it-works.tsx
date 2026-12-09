"use client";

import { useLocale } from "@/features/i18n";

const steps = {
  pt: [
    ["Escolhe a comida", "O catálogo é público. Podes ver pratos e cozinheiros sem conta."],
    ["Um cozinheiro por pedido", "O carrinho fica com um cozinheiro. Trocar pede confirmação, para o pedido não se misturar."],
    ["Entras com o Google", "A conta só é pedida quando envias o pedido."],
    ["O pedido segue por WhatsApp", "Guardamos o pedido e abrimos a conversa com o cozinheiro. Isso ainda não é uma encomenda confirmada."],
    ["Pagas ao cozinheiro", "O pagamento combina-se com a pessoa que cozinha. A app não cobra."],
    ["Levantas ou marcas um estafeta", "Cada cozinheiro indica a zona de levantamento. Um estafeta, se existir, é à parte."],
  ],
  en: [
    ["Pick the food", "The catalogue is public. You can browse dishes and cooks without an account."],
    ["One cook per request", "The cart holds one cook. Switching asks you to confirm, so the request stays with one kitchen."],
    ["Sign in with Google", "An account is only required when you send the request."],
    ["The request goes out on WhatsApp", "We save the request and open the cook's chat. That is not a confirmed order."],
    ["You pay the cook", "Payment is arranged with the person who cooks. The app does not charge you."],
    ["Pick up or book a courier", "Each cook lists a pickup area. A courier, if you book one, is separate."],
  ],
} as const;

export function HowItWorks() {
  const { locale } = useLocale();
  const items = steps[locale];
  return (
    <div className="flex max-w-2xl flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-4xl font-semibold tracking-tight">{locale === "pt" ? "Como funciona" : "How it works"}</h1>
        <p className="text-muted-foreground">
          {locale === "pt"
            ? "Encomendas até 27 de dezembro de 2026, 23:59. Cada cozinheiro responde pela sua comida e pelos alergénios."
            : "Orders until 27 December 2026, 23:59. Each cook is responsible for their own food and allergens."}
        </p>
      </header>
      <ol className="flex flex-col gap-6">
        {items.map(([title, body], index) => (
          <li key={title} className="flex gap-4">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground">
              {index + 1}
            </span>
            <div className="flex flex-col gap-1">
              <h2 className="text-lg font-medium">{title}</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">{body}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
