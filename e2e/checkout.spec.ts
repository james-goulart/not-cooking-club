import { expect, test, type Page, type Route } from "@playwright/test";
import type { Cart } from "../src/domain/cart";
import { DEV_AUTH_USER, SEED_WHATSAPP_E164, dishById, stubHeaders } from "./fixtures/seed";
import { cartLink, decodedLinkText, installCart, useDesktop } from "./helpers/page";

test.use({ extraHTTPHeaders: stubHeaders });

function soupCart(quantity = 2): Cart {
  const dish = dishById("dish_01");
  return {
    cookId: dish.cookId,
    lines: [
      {
        dishId: dish.id,
        cookId: dish.cookId,
        quantity,
        name: dish.name,
        unitPriceCents: dish.priceCents,
      },
    ],
    updatedAt: "2026-01-01T00:00:00.000Z",
  };
}

async function blockWhatsApp(page: Page) {
  const hits: string[] = [];
  const record = (url: string) => {
    if (url.includes("wa.me") || url.includes("whatsapp.com") || url.includes("api.whatsapp")) hits.push(url);
  };
  page.context().on("request", (request) => record(request.url()));
  await page.route(/wa\.me|whatsapp\.com/, async (route) => {
    record(route.request().url());
    await route.abort();
  });
  return hits;
}

test.describe("checkout handoff", () => {
  test.beforeEach(async ({ page, request }) => {
    await useDesktop(page);
    const session = await request.get("/api/auth/session");
    expect(session.ok()).toBeTruthy();
    await expect(session.json(), "The dev server must be started with E2E_AUTH_STUB=1.").resolves.toMatchObject({
      status: "authenticated",
      user: { id: DEV_AUTH_USER.id, displayName: "E2E Customer" },
    });
  });

  test("prepares a portuguese request without opening WhatsApp before the customer asks", async ({ page }) => {
    const hits = await blockWhatsApp(page);
    await installCart(page, soupCart());
    await page.goto("/checkout");
    await expect(page.getByRole("heading", { name: "Preparar pedido" })).toBeVisible();
    await expect(page.getByText("Um pedido preparado não está confirmado, enviado nem pago. O cozinheiro confirma contigo no WhatsApp.")).toBeVisible();
    await expect(page.getByText("15,00 €").first()).toBeVisible();
    await page.getByLabel("Nota para o cozinheiro").fill("Sem cebola");

    const response = page.waitForResponse(
      (item) => item.url().includes("/api/requests") && item.request().method() === "POST",
    );
    await page.getByRole("button", { name: "Preparar pedido para WhatsApp" }).click();
    const posted = await response;
    expect(posted.status()).toBe(201);
    expect(hits).toEqual([]);

    await expect(cartLink(page, 0)).toBeVisible();
    await expect(page.getByRole("link", { name: "Abrir WhatsApp" })).toBeVisible();
    await expect(page.getByRole("heading", { name: /confirmad/i })).toHaveCount(0);

    const { url, text } = await decodedLinkText(page, "Abrir WhatsApp");
    expect(url.origin).toBe("https://wa.me");
    expect(url.pathname).toBe(`/${SEED_WHATSAPP_E164.cook_marta.replace(/\D/g, "")}`);
    expect(text).toContain("Olá Marta Alves, sou E2E Customer.");
    expect(text).toContain("2× Caldo verde");
    expect(text).toContain("15,00");
    expect(text).toContain("€");
    expect(text).toContain("Nota: Sem cebola");
    expect(text).toMatch(/Referência req_/);
    expect(text).toContain("Este pedido ainda não está confirmado.");
    expect(text).not.toContain(DEV_AUTH_USER.email);

    const popupPromise = page.waitForEvent("popup", { timeout: 3000 }).catch(() => null);
    await page.getByRole("link", { name: "Abrir WhatsApp" }).click();
    const popup = await popupPromise;
    await popup?.close().catch(() => undefined);
    expect(hits.some((hit) => hit.includes("wa.me/351910000001"))).toBeTruthy();
    await expect(page).toHaveURL(/\/checkout$/);
    await expect(page.getByRole("link", { name: "Abrir WhatsApp" })).toBeVisible();
  });

  test("an english session encodes an english message", async ({ page }) => {
    await blockWhatsApp(page);
    await installCart(page, soupCart(1));
    await page.goto("/checkout");
    await page.getByRole("button", { name: "Mudar para inglês" }).click();
    await page.getByRole("button", { name: "Prepare WhatsApp request" }).click();
    await expect(page.getByRole("link", { name: "Open WhatsApp" })).toBeVisible();
    const { text } = await decodedLinkText(page, "Open WhatsApp");
    expect(text).toContain("Hello Marta Alves, I'm E2E Customer.");
    expect(text).toContain("1× Kale soup");
    expect(text).toContain("This request is not confirmed yet.");
  });

  test("a rejected submit keeps the cart and a retry can prepare the request", async ({ page }) => {
    await blockWhatsApp(page);
    await installCart(page, soupCart(1));
    let attempts = 0;
    await page.route("**/api/requests", async (route: Route) => {
      if (route.request().method() !== "POST") return route.fallback();
      attempts += 1;
      if (attempts === 1) {
        await route.fulfill({
          status: 503,
          contentType: "application/json",
          body: JSON.stringify({ error: { code: "persistence_unavailable", message: "down" } }),
        });
        return;
      }
      await route.continue();
    });

    await page.goto("/checkout");
    await page.getByRole("button", { name: "Preparar pedido para WhatsApp" }).click();
    await expect(page.getByText("Não foi possível guardar o pedido.")).toBeVisible();
    await expect(page.getByRole("link", { name: "Abrir WhatsApp" })).toHaveCount(0);
    await expect(cartLink(page, 1)).toBeVisible();

    await page.getByRole("button", { name: "Preparar pedido para WhatsApp" }).click();
    await expect(page.getByRole("link", { name: "Abrir WhatsApp" })).toBeVisible();
    expect(attempts).toBe(2);
    await expect(cartLink(page, 0)).toBeVisible();
  });

  test("a price change asks for review and does not open WhatsApp", async ({ page }) => {
    const hits = await blockWhatsApp(page);
    await installCart(page, soupCart(1));
    await page.route("**/api/requests", async (route) => {
      if (route.request().method() !== "POST") return route.fallback();
      await route.fulfill({
        status: 409,
        contentType: "application/json",
        body: JSON.stringify({
          error: {
            code: "price_changed",
            message: "Some prices changed.",
            priceChanges: [{ dishId: "dish_01", expectedUnitPriceCents: 750, currentUnitPriceCents: 800 }],
          },
        }),
      });
    });
    await page.goto("/checkout");
    await page.getByRole("button", { name: "Preparar pedido para WhatsApp" }).click();
    await expect(page.getByText("O preço mudou. Revê os valores antes de continuar.")).toBeVisible();
    await expect(page.getByRole("link", { name: "Abrir WhatsApp" })).toHaveCount(0);
    await expect(cartLink(page, 1)).toBeVisible();
    expect(hits).toEqual([]);
  });

  test("one preparation sends a single request while the button is busy", async ({ page }) => {
    await installCart(page, soupCart(1));
    let calls = 0;
    let release: (() => void) | undefined;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    await page.route("**/api/requests", async (route) => {
      if (route.request().method() !== "POST") return route.fallback();
      calls += 1;
      if (calls === 1) await gate;
      await route.continue();
    });

    await page.goto("/checkout");
    await page.getByRole("button", { name: "Preparar pedido para WhatsApp" }).click();
    const busy = page.getByRole("button", { name: "A preparar…" });
    await expect(busy).toBeDisabled();
    await busy.click({ timeout: 500 }).catch(() => undefined);
    expect(calls).toBe(1);
    release?.();
    await expect(page.getByRole("link", { name: "Abrir WhatsApp" })).toBeVisible();
    expect(calls).toBe(1);
  });

  test("the prepared message can be copied if WhatsApp does not open", async ({ page }) => {
    await installCart(page, soupCart(1));
    await page.goto("/checkout");
    await page.getByRole("button", { name: "Preparar pedido para WhatsApp" }).click();
    await expect(page.getByRole("link", { name: "Abrir WhatsApp" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Copiar mensagem" })).toBeVisible();
  });

  test("opening the handoff does not submit another request", async ({ page }) => {
    await blockWhatsApp(page);
    await installCart(page, soupCart(1));
    let posts = 0;
    page.context().on("request", (request) => {
      if (request.method() === "POST" && request.url().includes("/api/requests")) posts += 1;
    });
    await page.goto("/checkout");
    await page.getByRole("button", { name: "Preparar pedido para WhatsApp" }).click();
    await expect(page.getByRole("link", { name: "Abrir WhatsApp" })).toBeVisible();
    expect(posts).toBe(1);
    await page.getByRole("link", { name: "Abrir WhatsApp" }).click();
    await page.getByRole("link", { name: "Abrir WhatsApp" }).click();
    expect(posts).toBe(1);
  });
});
