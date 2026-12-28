"use client";

import { useLocale } from "@/features/i18n";

const steps = {
  pt: [
    ["Escolhe a comida", "O catálogo é público. Podes ver pratos e chefs sem conta."],
    ["Um chef por pedido", "O carrinho fica com pratos de um chef. Trocar pede confirmação, para o pedido não se misturar."],
    ["Entras com o Google", "A conta só é pedida quando envias o pedido."],
    ["O pedido segue por WhatsApp", "Guardamos o pedido e abrimos a conversa com o chef. Isso ainda não é uma encomenda confirmada."],
    ["Pagas ao chef", "O pagamento combina-se com a pessoa que cozinha. A app não cobra."],
    ["Levantas ou marcas um estafeta", "Cada chef indica a zona de levantamento. Um estafeta, se existir, é à parte."],
  ],
  en: [
    ["Pick the food", "The catalogue is public. You can browse dishes and chefs without an account."],
    ["One chef per request", "The cart holds dishes from one chef. Switching asks you to confirm, so the request stays with one kitchen."],
    ["Sign in with Google", "An account is only required when you send the request."],
    ["The request goes out on WhatsApp", "We save the request and open the chef's chat. That is not a confirmed order."],
    ["You pay the chef", "Payment is arranged with the person who cooks. The app does not charge you."],
    ["Pick up or book a courier", "Each chef lists a pickup area. A courier, if you book one, is separate."],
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
            ? "Encomendas fechadas até 5 de janeiro. Podes montar um carrinho; os pedidos por WhatsApp reabrem a 6 de janeiro. Cada chef responde pela sua comida e pelos alergénios."
            : "Orders are closed until 5 January. You can build a cart; WhatsApp requests reopen on 6 January. Each chef is responsible for their own food and allergens."}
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
