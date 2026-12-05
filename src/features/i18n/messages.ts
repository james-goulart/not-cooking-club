import type { Locale } from "@/domain";
import { catalogueMessages } from "@/features/catalogue/i18n";
import { cartMessages } from "@/features/cart/i18n";
import { authMessages } from "@/features/auth/i18n";
import { checkoutMessages } from "@/features/checkout/i18n";
import { cookMessages } from "@/features/cooks/i18n";
import { shellMessages } from "@/features/shell/i18n";

function prefix(feature: string, messages: Record<string, string>): Record<string, string> {
  return Object.fromEntries(Object.entries(messages).map(([key, value]) => [`${feature}.${key}`, value]));
}

export function allMessages(locale: Locale): Record<string, string> {
  return {
    ...prefix("shell", shellMessages[locale]),
    ...prefix("catalogue", catalogueMessages[locale]),
    ...prefix("cooks", cookMessages[locale]),
    ...prefix("cart", cartMessages[locale]),
    ...prefix("auth", authMessages[locale]),
    ...prefix("checkout", checkoutMessages[locale]),
  };
}

export function t(messages: Record<string, string>, key: string): string {
  return messages[key] ?? key;
}
