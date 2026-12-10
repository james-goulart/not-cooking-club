import { describe, expect, it } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { DEV_AUTH_USER, type FoodRequestSnapshot } from "@/domain";
import { mockNumberOverride, toCookContact } from "@/data/supabase/cook-contact";
import { CheckoutCommitError } from "@/services/checkout/commit-error";
import { createSupabaseFoodRequestStore } from "@/services/checkout/food-request-rpc";
import { assertFoodRequestPersisted } from "@/services/checkout/persistence-result";
import { createRequestId, isIdempotentRequestId, isValidIdempotencyKey } from "@/services/checkout/request-id";
import { buildWhatsAppMessage, buildWhatsAppUrl } from "@/services/checkout/whatsapp";

const customerId = "11111111-1111-4111-8111-111111111111";

function snapshot(note: string | null = "sem cebola"): FoodRequestSnapshot {
  return {
    id: createRequestId(customerId, "same-key-1"),
    customerId,
    cookId: "cook_marta",
    locale: "pt",
    note,
    currency: "EUR",
    totalCents: 750,
    status: "submitted",
    createdAt: "2026-01-01T00:00:00.000Z",
    whatsappUrl: "https://wa.me/351910000001?text=ola",
    lines: [
      {
        dishId: "dish_01",
        quantity: 1,
        unitPriceCents: 750,
        lineTotalCents: 750,
        name: { pt: "Caldo verde", en: "Kale soup" },
      },
    ],
  };
}

describe("checkout persistence", () => {
  it("scopes an idempotency key to the customer and rejects a malformed key", () => {
    expect(isValidIdempotencyKey("short")).toBe(false);
    expect(isValidIdempotencyKey("550e8400-e29b-41d4-a716-446655440000")).toBe(true);
    const first = createRequestId(customerId, "550e8400-e29b-41d4-a716-446655440000");
    const retry = createRequestId(customerId, "550e8400-e29b-41d4-a716-446655440000");
    const otherCustomer = createRequestId("22222222-2222-4222-8222-222222222222", "550e8400-e29b-41d4-a716-446655440000");
    expect(first).toBe(retry);
    expect(otherCustomer).not.toBe(first);
    expect(isIdempotentRequestId(first)).toBe(true);
    expect(isIdempotentRequestId(`req_${crypto.randomUUID()}`)).toBe(false);
  });

  it("maps price, availability, and conflicting replays without echoing the note", () => {
    expect(() =>
      assertFoodRequestPersisted(
        {
          ok: false,
          code: "price_changed",
          priceChanges: [{ dishId: "dish_01", expectedUnitPriceCents: 750, currentUnitPriceCents: 800 }],
        },
        "req_abc",
      ),
    ).toThrow(CheckoutCommitError);

    try {
      assertFoodRequestPersisted({ ok: false, code: "idempotency_conflict", note: "sem cebola" }, "req_abc");
    } catch (error) {
      expect(error).toBeInstanceOf(CheckoutCommitError);
      expect((error as Error).message).not.toContain("sem cebola");
      expect((error as CheckoutCommitError).code).toBe("validation");
    }

    expect(() => assertFoodRequestPersisted({ ok: true, id: "req_other" }, "req_abc")).toThrow(
      /could not be saved/,
    );
    expect(() => assertFoodRequestPersisted({ ok: true, id: "req_abc" }, "req_abc")).not.toThrow();
  });

  it("sends server prices and the session customer to the rpc", async () => {
    const calls: unknown[] = [];
    const client = {
      rpc(_name: string, args: unknown) {
        calls.push(args);
        return Promise.resolve({ data: { ok: true, id: snapshot().id }, error: null });
      },
    } as unknown as SupabaseClient;
    const store = createSupabaseFoodRequestStore(client);
    await store.save(snapshot("segredo"));
    const args = calls[0] as { p_customer_id: string; p_lines: Array<{ name?: string }>; p_note: string };
    expect(args.p_customer_id).toBe(customerId);
    expect(args.p_note).toBe("segredo");
    expect(args.p_lines[0]).toEqual({ dishId: "dish_01", quantity: 1, unitPriceCents: 750 });
    await expect(store.save({ ...snapshot(), customerId: DEV_AUTH_USER.id })).rejects.toThrow(/not a valid account/);
    expect(calls).toHaveLength(1);
  });

  it("encodes the cook number and the confirmation request", () => {
    const message = buildWhatsAppMessage({
      id: "req_test",
      locale: "pt",
      note: "sem cebola & limão",
      totalCents: 750,
      lines: snapshot().lines,
      cookName: "Marta",
      customerName: "Ana",
    });
    expect(message).toContain("req_test");
    expect(message).toContain("não está confirmado");
    expect(message).toContain("confirmar a disponibilidade");
    const url = buildWhatsAppUrl("+351 910 000 001", message);
    const parsed = new URL(url);
    expect(parsed.origin).toBe("https://wa.me");
    expect(parsed.pathname).toBe("/351910000001");
    expect(parsed.searchParams.get("text")).toBe(message);
    expect(url).not.toContain("\n");
    expect(url).not.toContain(" ");
    const english = buildWhatsAppMessage({
      id: "req_test",
      locale: "en",
      note: null,
      totalCents: 750,
      lines: snapshot().lines,
      cookName: "Marta",
      customerName: "Ana",
    });
    expect(english).toContain("not confirmed yet");
    expect(english).toContain("confirm availability");
  });

  it("drops inactive cooks and invalid numbers from contact rows", () => {
    expect(toCookContact({ id: "cook_marta", whatsapp_e164: "+351910000001", active: true })).toEqual({
      cookId: "cook_marta",
      whatsappE164: "+351910000001",
    });
    expect(toCookContact({ id: "cook_marta", whatsapp_e164: "+351910000001", active: false })).toBeNull();
    expect(toCookContact({ id: "cook_marta", whatsapp_e164: "351910000001", active: true })).toBeNull();
  });

  it("does not route every cook to MOCK_NUMBER in production", () => {
    const local = mockNumberOverride("cook_nonno", {
      MOCK_NUMBER: "+351935720153",
      APP_ENV: "development",
      NODE_ENV: "development",
    });
    expect(local?.whatsappE164).toBe("+351935720153");
    expect(
      mockNumberOverride("cook_nonno", {
        MOCK_NUMBER: "+351935720153",
        APP_ENV: "production",
        NODE_ENV: "production",
      }),
    ).toBeNull();
  });
});
