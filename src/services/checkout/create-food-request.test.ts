import { beforeEach, describe, expect, it } from "vitest";
import { DEV_AUTH_USER } from "@/domain";
import { MOCK_DISHES } from "@/data/mock/dishes";
import { mockCatalogueAdapter } from "@/services/catalogue/mock-catalogue-adapter";
import { CheckoutCommitError } from "@/services/checkout/commit-error";
import { createFoodRequest } from "@/services/checkout/create-food-request";
import {
  clearMemoryFoodRequests,
  memoryFoodRequestStore,
  readMemoryFoodRequest,
} from "@/services/checkout/memory-food-request-store";

const contacts = {
  async getContact(cookId: string) {
    const phones: Record<string, string> = {
      cook_nonno: "+351910000001",
      anna: "+351910000004",
      keer: "+351910000002",
      vita: "+351910000003",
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
    expect(result.body.whatsappUrl).not.toContain("req_test");
    expect(decodeURIComponent(result.body.whatsappUrl)).toContain("Olá Mr. Nonno");
    expect(readMemoryFoodRequest("req_test")?.status).toBe("submitted");
  });

  it("greets the cook on the dishes even when every contact shares one number", async () => {
    const sameNumber = {
      async getContact(cookId: string) {
        return { cookId, whatsappE164: "+351935720153" };
      },
    };
    const lasagna = MOCK_DISHES.find((dish) => dish.id === "dish_lasagna_bolognese");
    const jam = MOCK_DISHES.find((dish) => dish.id === "dish_blackcurrant_jam");
    if (!lasagna || !jam) throw new Error("missing fixture");

    const nonno = await createFoodRequest(
      {
        customer: DEV_AUTH_USER,
        body: {
          locale: "en",
          lines: [{ dishId: lasagna.id, quantity: 1, expectedUnitPriceCents: lasagna.priceCents }],
        },
      },
      { ...deps, contacts: sameNumber, createId: () => "req_nonno" },
    );
    const kirill = await createFoodRequest(
      {
        customer: DEV_AUTH_USER,
        body: {
          locale: "en",
          lines: [{ dishId: jam.id, quantity: 1, expectedUnitPriceCents: jam.priceCents }],
        },
      },
      { ...deps, contacts: sameNumber, createId: () => "req_kirill" },
    );

    expect(nonno.ok && kirill.ok).toBe(true);
    if (!nonno.ok || !kirill.ok) return;
    expect(nonno.body.whatsappUrl).toContain("https://wa.me/351935720153?text=");
    expect(kirill.body.whatsappUrl).toContain("https://wa.me/351935720153?text=");
    expect(decodeURIComponent(nonno.body.whatsappUrl)).toContain("Hello Mr. Nonno");
    expect(decodeURIComponent(kirill.body.whatsappUrl)).toContain("Hello Kirill, I'm");
    expect(decodeURIComponent(nonno.body.whatsappUrl)).not.toContain("Kirill");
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

  it("rejects requests while orders are closed and does not save a snapshot", async () => {
    const lasagna = MOCK_DISHES.find((dish) => dish.id === "dish_lasagna_bolognese");
    if (!lasagna) throw new Error("missing fixture");
    const result = await createFoodRequest(
      {
        customer: DEV_AUTH_USER,
        body: {
          locale: "pt",
          lines: [{ dishId: lasagna.id, quantity: 1, expectedUnitPriceCents: lasagna.priceCents }],
        },
      },
      { ...deps, now: () => "2026-12-28T12:00:00.000Z" },
    );
    expect(result).toMatchObject({ ok: false, status: 409, body: { error: { code: "orders_closed" } } });
    expect(readMemoryFoodRequest("req_test")).toBeNull();
  });

  it("rejects mixed cooks, price changes, and unavailable dishes", async () => {
    const caldo = MOCK_DISHES.find((dish) => dish.id === "dish_lasagna_bolognese");
    const karaage = MOCK_DISHES.find((dish) => dish.id === "dish_kimchi");
    const pudding = MOCK_DISHES.find((dish) => dish.id === "dish_buckwheat");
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

  it("ignores browser totals and customer ids", async () => {
    const caldo = MOCK_DISHES[0];
    if (!caldo) throw new Error("missing fixture");
    const result = await createFoodRequest(
      {
        customer: DEV_AUTH_USER,
        body: {
          locale: "pt",
          customerId: "usr_attacker",
          totalCents: 1,
          status: "confirmed",
          lines: [{ dishId: caldo.id, quantity: 1, expectedUnitPriceCents: caldo.priceCents }],
        },
      },
      deps,
    );
    expect(result.ok).toBe(true);
    expect(readMemoryFoodRequest("req_test")).toMatchObject({
      customerId: DEV_AUTH_USER.id,
      totalCents: caldo.priceCents,
      status: "submitted",
    });
  });

  it("rejects quantities outside 1–20 and duplicate dishes", async () => {
    const caldo = MOCK_DISHES[0];
    if (!caldo) throw new Error("missing fixture");
    const quantity = await createFoodRequest(
      {
        customer: DEV_AUTH_USER,
        body: {
          locale: "en",
          lines: [{ dishId: caldo.id, quantity: 21, expectedUnitPriceCents: caldo.priceCents }],
        },
      },
      deps,
    );
    const duplicate = await createFoodRequest(
      {
        customer: DEV_AUTH_USER,
        body: {
          locale: "en",
          lines: [
            { dishId: caldo.id, quantity: 1, expectedUnitPriceCents: caldo.priceCents },
            { dishId: caldo.id, quantity: 1, expectedUnitPriceCents: caldo.priceCents },
          ],
        },
      },
      deps,
    );
    expect(quantity).toMatchObject({ ok: false, status: 400, body: { error: { code: "validation" } } });
    expect(duplicate).toMatchObject({ ok: false, status: 400, body: { error: { code: "validation" } } });
    expect(readMemoryFoodRequest("req_test")).toBeNull();
  });

  it("returns the database price change and does not keep a failed snapshot", async () => {
    const caldo = MOCK_DISHES[0];
    if (!caldo) throw new Error("missing fixture");
    const result = await createFoodRequest(
      {
        customer: DEV_AUTH_USER,
        body: {
          locale: "pt",
          lines: [{ dishId: caldo.id, quantity: 1, expectedUnitPriceCents: caldo.priceCents }],
        },
      },
      {
        ...deps,
        store: {
          async save() {
            throw new CheckoutCommitError("price_changed", "Some prices changed. Review the cart and try again.", {
              priceChanges: [
                {
                  dishId: caldo.id,
                  expectedUnitPriceCents: caldo.priceCents,
                  currentUnitPriceCents: caldo.priceCents + 50,
                },
              ],
            });
          },
        },
      },
    );
    expect(result).toMatchObject({
      ok: false,
      status: 409,
      body: {
        error: {
          code: "price_changed",
          priceChanges: [{ dishId: caldo.id, currentUnitPriceCents: caldo.priceCents + 50 }],
        },
      },
    });
  });

  it("replays an identical id and rejects the same id with a different note", async () => {
    const caldo = MOCK_DISHES[0];
    if (!caldo) throw new Error("missing fixture");
    const body = {
      locale: "pt" as const,
      note: "sem cebola",
      lines: [{ dishId: caldo.id, quantity: 1, expectedUnitPriceCents: caldo.priceCents }],
    };
    const first = await createFoodRequest({ customer: DEV_AUTH_USER, body }, deps);
    const replay = await createFoodRequest({ customer: DEV_AUTH_USER, body }, deps);
    const conflict = await createFoodRequest(
      { customer: DEV_AUTH_USER, body: { ...body, note: "com cebola" } },
      deps,
    );
    expect(first.ok && replay.ok).toBe(true);
    if (first.ok && replay.ok) expect(replay.body.requestId).toBe(first.body.requestId);
    expect(conflict).toMatchObject({ ok: false, status: 400, body: { error: { code: "validation" } } });
  });
});
