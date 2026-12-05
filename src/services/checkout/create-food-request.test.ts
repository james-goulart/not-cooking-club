import { beforeEach, describe, expect, it } from "vitest";
import { DEV_AUTH_USER } from "@/domain";
import { MOCK_DISHES } from "@/data/mock/dishes";
import { mockCatalogueAdapter } from "@/services/catalogue";
import { createFoodRequest } from "@/services/checkout/create-food-request";
import {
  clearMemoryFoodRequests,
  memoryFoodRequestStore,
  readMemoryFoodRequest,
} from "@/services/checkout/memory-food-request-store";

const contacts = {
  async getContact(cookId: string) {
    const phones: Record<string, string> = {
      cook_marta: "+351910000001",
      cook_kenji: "+351910000002",
    };
    const whatsappE164 = phones[cookId];
    return whatsappE164 ? { cookId, whatsappE164 } : null;
  },
};

const deps = {
  catalogue: mockCatalogueAdapter,
  contacts,
  store: memoryFoodRequestStore,
  now: () => "2026-01-01T00:00:00.000Z",
  createId: () => "req_test",
};

describe("createFoodRequest", () => {
  beforeEach(() => {
    clearMemoryFoodRequests();
  });

  it("stores a snapshot and returns a WhatsApp handoff", async () => {
    const caldo = MOCK_DISHES[0];
    const bacalhau = MOCK_DISHES[1];
    if (!caldo || !bacalhau) throw new Error("missing fixture");
    const result = await createFoodRequest(
      {
        customer: DEV_AUTH_USER,
        body: {
          locale: "pt",
          note: "sem cebola",
          lines: [
            { dishId: caldo.id, quantity: 1, expectedUnitPriceCents: caldo.priceCents },
            { dishId: bacalhau.id, quantity: 2, expectedUnitPriceCents: bacalhau.priceCents },
          ],
        },
      },
      deps,
    );

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.body.status).toBe("submitted");
    expect(result.body.totalCents).toBe(caldo.priceCents + bacalhau.priceCents * 2);
    expect(result.body.whatsappUrl).toContain("https://wa.me/351910000001?text=");
    expect(result.body.whatsappUrl).toContain("req_test");
    expect(readMemoryFoodRequest("req_test")?.status).toBe("submitted");
  });

  it("rejects an anonymous customer", async () => {
    const caldo = MOCK_DISHES[0];
    if (!caldo) throw new Error("missing fixture");
    const result = await createFoodRequest(
      {
        customer: null,
        body: {
          locale: "en",
          lines: [{ dishId: caldo.id, quantity: 1, expectedUnitPriceCents: caldo.priceCents }],
        },
      },
      deps,
    );
    expect(result).toMatchObject({ ok: false, status: 401, body: { error: { code: "unauthenticated" } } });
  });

  it("rejects mixed cooks, price changes, and unavailable dishes", async () => {
    const caldo = MOCK_DISHES[0];
    const karaage = MOCK_DISHES[10];
    const pudding = MOCK_DISHES[9];
    if (!caldo || !karaage || !pudding) throw new Error("missing fixture");

    const mixed = await createFoodRequest(
      {
        customer: DEV_AUTH_USER,
        body: {
          locale: "en",
          lines: [
            { dishId: caldo.id, quantity: 1, expectedUnitPriceCents: caldo.priceCents },
            { dishId: karaage.id, quantity: 1, expectedUnitPriceCents: karaage.priceCents },
          ],
        },
      },
      deps,
    );
    expect(mixed).toMatchObject({ ok: false, body: { error: { code: "mixed_cooks" } } });

    const priced = await createFoodRequest(
      {
        customer: DEV_AUTH_USER,
        body: {
          locale: "en",
          lines: [{ dishId: caldo.id, quantity: 1, expectedUnitPriceCents: caldo.priceCents + 1 }],
        },
      },
      deps,
    );
    expect(priced).toMatchObject({
      ok: false,
      body: { error: { code: "price_changed", priceChanges: [{ dishId: caldo.id }] } },
    });

    const unavailable = await createFoodRequest(
      {
        customer: DEV_AUTH_USER,
        body: {
          locale: "en",
          lines: [{ dishId: pudding.id, quantity: 1, expectedUnitPriceCents: pudding.priceCents }],
        },
      },
      deps,
    );
    expect(unavailable).toMatchObject({
      ok: false,
      body: { error: { code: "unavailable", dishIds: [pudding.id] } },
    });
    expect(readMemoryFoodRequest("req_test")).toBeNull();
  });
});
