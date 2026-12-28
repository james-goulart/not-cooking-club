import { type APIRequestContext } from "@playwright/test";
import { expect, test } from "./test";
import { DEV_AUTH_USER, SEED_WHATSAPP_E164, stubHeaders } from "./fixtures/seed";
import { areOrdersClosed } from "../src/lib/orders-closed";

const ordersClosed = areOrdersClosed();

test.describe("checkout API without a customer", () => {
  test("rejects an anonymous valid body", async ({ request }) => {
    const response = await request.post("/api/requests", {
      data: {
        locale: "pt",
        lines: [{ dishId: "dish_lasagna_bolognese", quantity: 1, expectedUnitPriceCents: 1800 }],
      },
    });
    expect(response.status()).toBe(401);
    await expect(response.json()).resolves.toMatchObject({ error: { code: "unauthenticated" } });
  });
});

test.describe("checkout API against the mock store", () => {
  test.use({ extraHTTPHeaders: stubHeaders });

  test.beforeEach(async ({ request }) => {
    const session = await request.get("/api/auth/session");
    await expect(session.json(), "The dev server must be started with E2E_AUTH_STUB=1.").resolves.toMatchObject({
      status: "authenticated",
      user: { id: DEV_AUTH_USER.id },
    });
  });

  async function post(request: APIRequestContext, body: unknown) {
    return request.post("/api/requests", { data: body });
  }

  test("rejects a valid body while orders are closed", async ({ request }) => {
    test.skip(!ordersClosed, "Orders are open.");
    const response = await post(request, {
      locale: "pt",
      lines: [{ dishId: "dish_lasagna_bolognese", quantity: 1, expectedUnitPriceCents: 1800 }],
    });
    expect(response.status()).toBe(409);
    await expect(response.json()).resolves.toMatchObject({ error: { code: "orders_closed" } });
  });

  test("stores the server total and the cook recipient", async ({ request }) => {
    test.skip(ordersClosed, "Orders are closed until 5 January.");
    const response = await post(request, {
      locale: "pt",
      note: "  Sem cebola  ",
      lines: [
        { dishId: "dish_lasagna_bolognese", quantity: 2, expectedUnitPriceCents: 1800 },
        { dishId: "dish_lasagna_pesto", quantity: 1, expectedUnitPriceCents: 2700 },
      ],
    });
    expect(response.status()).toBe(201);
    const body = await response.json();
    expect(body).toMatchObject({
      status: "submitted",
      cookId: "cook_nonno",
      locale: "pt",
      currency: "EUR",
      totalCents: 6300,
    });
    expect(body.requestId).toMatch(/^req_/);
    expect(body.lines).toEqual([
      expect.objectContaining({ dishId: "dish_lasagna_bolognese", quantity: 2, unitPriceCents: 1800, lineTotalCents: 3600 }),
      expect.objectContaining({ dishId: "dish_lasagna_pesto", quantity: 1, unitPriceCents: 2700, lineTotalCents: 2700 }),
    ]);
    const url = new URL(body.whatsappUrl);
    expect(url.origin).toBe("https://wa.me");
    expect(url.pathname).toBe(`/${SEED_WHATSAPP_E164.cook_nonno.replace(/\D/g, "")}`);
    const text = url.searchParams.get("text") ?? "";
    expect(text).toContain("Lasagna Bolognese");
    expect(text).toContain("Lasagna Pesto");
    expect(text).toContain("63,00");
    expect(text).toContain(`Referência ${body.requestId}`);
    expect(text).toContain("Este pedido ainda não está confirmado.");
    expect(text).toContain("Sem cebola");
    expect(text).not.toContain(DEV_AUTH_USER.email!);
  });

  test("rejects tampered prices, mixed cooks, unavailable dishes, and bad quantities", async ({ request }) => {
    test.skip(ordersClosed, "Orders are closed until 5 January.");
    const price = await post(request, {
      locale: "pt",
      lines: [{ dishId: "dish_lasagna_bolognese", quantity: 1, expectedUnitPriceCents: 1 }],
    });
    expect(price.status()).toBe(409);
    await expect(price.json()).resolves.toMatchObject({
      error: {
        code: "price_changed",
        priceChanges: [{ dishId: "dish_lasagna_bolognese", expectedUnitPriceCents: 1, currentUnitPriceCents: 1800 }],
      },
    });

    const mixed = await post(request, {
      locale: "en",
      lines: [
        { dishId: "dish_lasagna_bolognese", quantity: 1, expectedUnitPriceCents: 1800 },
        { dishId: "dish_kimchi", quantity: 1, expectedUnitPriceCents: 900 },
      ],
    });
    expect(mixed.status()).toBe(409);
    await expect(mixed.json()).resolves.toMatchObject({ error: { code: "mixed_cooks" } });

    const unavailable = await post(request, {
      locale: "pt",
      lines: [{ dishId: "dish_buckwheat", quantity: 1, expectedUnitPriceCents: 100 }],
    });
    expect(unavailable.status()).toBe(409);
    const unavailableBody = await unavailable.json();
    expect(unavailableBody.error.code).toBe("unavailable");
    expect(unavailableBody.error.dishIds).toContain("dish_buckwheat");

    const missing = await post(request, {
      locale: "pt",
      lines: [{ dishId: "dish_missing", quantity: 1, expectedUnitPriceCents: 100 }],
    });
    expect(missing.status()).toBe(409);
    await expect(missing.json()).resolves.toMatchObject({ error: { code: "unavailable" } });

    for (const body of [
      { locale: "pt", lines: [{ dishId: "dish_lasagna_bolognese", quantity: 0, expectedUnitPriceCents: 1800 }] },
      { locale: "pt", lines: [{ dishId: "dish_lasagna_bolognese", quantity: 21, expectedUnitPriceCents: 1800 }] },
      { locale: "pt", lines: [] },
      {
        locale: "pt",
        lines: [
          { dishId: "dish_lasagna_bolognese", quantity: 1, expectedUnitPriceCents: 1800 },
          { dishId: "dish_lasagna_bolognese", quantity: 1, expectedUnitPriceCents: 1800 },
        ],
      },
      { locale: "fr", lines: [{ dishId: "dish_lasagna_bolognese", quantity: 1, expectedUnitPriceCents: 1800 }] },
      { locale: "pt", note: "x".repeat(501), lines: [{ dishId: "dish_lasagna_bolognese", quantity: 1, expectedUnitPriceCents: 1800 }] },
      "not-json",
    ]) {
      const response =
        body === "not-json"
          ? await request.post("/api/requests", {
              headers: { "content-type": "application/json" },
              data: "not-json",
            })
          : await post(request, body);
      expect(response.status(), JSON.stringify(body)).toBe(400);
      await expect(response.json()).resolves.toMatchObject({ error: { code: "validation" } });
    }
  });

  test("repeating an idempotency key returns the same submitted request", async ({ request }) => {
    test.skip(ordersClosed, "Orders are closed until 5 January.");
    const body = {
      locale: "pt" as const,
      lines: [{ dishId: "dish_sauerkraut", quantity: 1, expectedUnitPriceCents: 600 }],
    };
    const headers = { "idempotency-key": "idem_e2e_dish_04" };
    const first = await request.post("/api/requests", { data: body, headers });
    const second = await request.post("/api/requests", { data: body, headers });
    expect(first.status()).toBe(201);
    expect(second.status()).toBe(201);
    const a = await first.json();
    const b = await second.json();
    expect(b.requestId).toBe(a.requestId);
    expect(b.totalCents).toBe(600);
    expect(a.status).toBe("submitted");
  });
});
