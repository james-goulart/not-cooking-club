import type { Locale } from "@/domain/locale";

export const ANALYTICS_EVENT_NAMES = [
  "catalogue_viewed",
  "dish_viewed",
  "cook_profile_viewed",
  "dish_add_attempted",
  "cart_cook_replace_confirmed",
  "cart_cook_replace_cancelled",
  "cart_line_quantity_changed",
  "cart_line_removed",
  "cart_viewed",
  "checkout_started",
  "auth_google_started",
  "auth_completed",
  "auth_signed_out",
  "food_request_submitted",
  "whatsapp_handoff_opened",
] as const;

export type AnalyticsEventName = (typeof ANALYTICS_EVENT_NAMES)[number];

export type AnalyticsEvent =
  | {
      name: "catalogue_viewed";
      properties: { locale: Locale; dishCount: number };
    }
  | {
      name: "dish_viewed";
      properties: { locale: Locale; dishId: string; cookId: string };
    }
  | {
      name: "cook_profile_viewed";
      properties: { locale: Locale; cookId: string };
    }
  | {
      name: "dish_add_attempted";
      properties: {
        dishId: string;
        cookId: string;
        quantity: number;
        result: "added" | "unavailable" | "cart_full" | "confirmation_required";
      };
    }
  | {
      name: "cart_cook_replace_confirmed";
      properties: { previousCookId: string; nextCookId: string };
    }
  | {
      name: "cart_cook_replace_cancelled";
      properties: { currentCookId: string; incomingCookId: string };
    }
  | {
      name: "cart_line_quantity_changed";
      properties: { dishId: string; cookId: string; quantity: number };
    }
  | {
      name: "cart_line_removed";
      properties: { dishId: string; cookId: string; quantity: number };
    }
  | {
      name: "cart_viewed";
      properties: {
        locale: Locale;
        cookId: string | null;
        lineCount: number;
        totalCents: number;
      };
    }
  | {
      name: "checkout_started";
      properties: {
        locale: Locale;
        cookId: string;
        lineCount: number;
        totalCents: number;
      };
    }
  | {
      name: "auth_google_started";
      properties: { redirectPath: string };
    }
  | {
      name: "auth_completed";
      properties: Record<string, never>;
    }
  | {
      name: "auth_signed_out";
      properties: Record<string, never>;
    }
  | {
      name: "food_request_submitted";
      properties: {
        requestId: string;
        cookId: string;
        totalCents: number;
        lineCount: number;
        locale: Locale;
      };
    }
  | {
      name: "whatsapp_handoff_opened";
      properties: { requestId: string; cookId: string };
    };

export interface AnalyticsClient {
  capture(event: AnalyticsEvent): void;
}
