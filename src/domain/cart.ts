import type { LocalizedText } from "@/domain/locale";

export interface CartLine {
  dishId: string;
  cookId: string;
  quantity: number;
  name: LocalizedText;
  unitPriceCents: number;
}

export interface Cart {
  cookId: string | null;
  lines: CartLine[];
  updatedAt: string;
}

export type AddDishResult =
  | { status: "added" }
  | { status: "unavailable"; dishId: string }
  | { status: "cart_full"; maxLines: number }
  | {
      status: "confirmation_required";
      currentCookId: string;
      incomingCookId: string;
    };

export interface PendingCookReplacement {
  dishId: string;
  cookId: string;
  quantity: number;
}
