import { describe, expect, it } from "vitest";
import { parseWhatsAppHandoff } from "@/features/checkout/whatsapp-link";
import { buildFoodRequestBody, foodSubtotalCents, parseCheckoutFailure, parseFoodRequestBody, priceCartLines } from "@/features/checkout/request";
import { handoffMatchesCart, handoffVisibleTo, shouldForgetCustomerDraft } from "@/features/checkout/customer-draft";
import type { CartLine } from "@/domain";

describe("WhatsApp handoff links", () => {
  it("accepts an https wa.me link and reads the server message", () => {
    const message = "Reference req_1. This request is not confirmed yet.";
    const parsed = parseWhatsAppHandoff(`https://wa.me/351910000001?text=${encodeURIComponent(message)}`);
    expect(parsed?.message).toBe(message);
    expect(parsed?.url.startsWith("https://wa.me/351910000001")).toBe(true);
  });

  it("rejects other schemes and hosts", () => {
    expect(parseWhatsAppHandoff("javascript:alert(1)")).toBeNull();
    expect(parseWhatsAppHandoff("http://wa.me/351910000001")).toBeNull();
    expect(parseWhatsAppHandoff("https://example.com/351910000001")).toBeNull();
    expect(parseWhatsAppHandoff("https://api.whatsapp.com/send?phone=351910000001")).toBeNull();
    expect(parseWhatsAppHandoff("https://wa.me/123?text=hi")).toBeNull();
  });
});

describe("checkout request body", () => {
  const line: CartLine = {
    dishId: "dish_01",
    cookId: "cook_marta",
    quantity: 2,
    name: { pt: "Caldo", en: "Soup" },
    unitPriceCents: 750,
  };

  it("sends expected prices in integer cents and omits a blank note", () => {
    const priced = priceCartLines([line], { dish_01: 800 });
    expect(foodSubtotalCents(priced)).toBe(1600);
    const body = buildFoodRequestBody({ locale: "pt", note: "   ", priced });
    expect(body.note).toBeUndefined();
    expect(parseFoodRequestBody(body)?.lines[0]?.expectedUnitPriceCents).toBe(800);
  });

  it("rejects duplicate dish ids", () => {
    const priced = priceCartLines([line, { ...line, dishId: "dish_01" }], {});
    const body = buildFoodRequestBody({ locale: "en", note: "", priced });
    expect(parseFoodRequestBody(body)).toBeNull();
  });

  it("reads price and availability failures", () => {
    expect(
      parseCheckoutFailure({
        error: {
          code: "price_changed",
          message: "changed",
          priceChanges: [{ dishId: "dish_01", expectedUnitPriceCents: 750, currentUnitPriceCents: 800 }],
        },
      })?.priceChanges,
    ).toEqual([{ dishId: "dish_01", expectedUnitPriceCents: 750, currentUnitPriceCents: 800 }]);
    expect(parseCheckoutFailure({ error: { code: "unavailable", message: "gone", dishIds: ["dish_01"] } })?.dishIds).toEqual([
      "dish_01",
    ]);
    expect(parseCheckoutFailure({ error: { code: "title", message: "no" } })).toBeNull();
    expect(parseCheckoutFailure({ error: { code: "orders_closed", message: "paused" } })?.code).toBe("orders_closed");
  });
});

describe("customer draft", () => {
  it("forgets notes on sign-out and account switch, and keeps a guest cart note through first login", () => {
    expect(shouldForgetCustomerDraft(null, "usr_a")).toBe(false);
    expect(shouldForgetCustomerDraft("usr_a", null)).toBe(true);
    expect(shouldForgetCustomerDraft("usr_a", "usr_b")).toBe(true);
    expect(shouldForgetCustomerDraft("usr_a", "usr_a")).toBe(false);
    expect(handoffVisibleTo("usr_a", "usr_a")).toBe(true);
    expect(handoffVisibleTo("usr_a", "usr_b")).toBe(false);
    expect(handoffVisibleTo("usr_a", null)).toBe(false);
  });

  it("hides a previous cook's WhatsApp link once the cart is for someone else", () => {
    expect(handoffMatchesCart("keer", null)).toBe(true);
    expect(handoffMatchesCart("cook_nonno", "cook_nonno")).toBe(true);
    expect(handoffMatchesCart("keer", "cook_nonno")).toBe(false);
  });
});
