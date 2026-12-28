import { expect, test } from "./test";
import type { Cart } from "../src/domain/cart";
import { DEV_AUTH_USER, dishById, stubHeaders } from "./fixtures/seed";
import { cartLink, dishArticle, installCart, skipHolidayNotice, useDesktop } from "./helpers/page";
import { areOrdersClosed } from "../src/lib/orders-closed";

const ordersClosed = areOrdersClosed();

function soupCart(): Cart {
  const dish = dishById("dish_lasagna_bolognese");
  return {
    cookId: dish.cookId,
    lines: [
      {
        dishId: dish.id,
        cookId: dish.cookId,
        quantity: 1,
        name: dish.name,
        unitPriceCents: dish.priceCents,
      },
    ],
    updatedAt: "2026-01-01T00:00:00.000Z",
  };
}

test.describe("auth", () => {
  test.beforeEach(async ({ page }) => {
    await useDesktop(page);
  });

  test("browsing stays anonymous and checkout asks for Google", async ({ page, request }) => {
    const session = await request.get("/api/auth/session");
    expect(session.status()).toBe(200);
    await expect(session.json()).resolves.toEqual({ status: "anonymous", user: null });

    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: "Let local chefs help with your holiday table" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Sair" })).toHaveCount(0);

    await installCart(page, soupCart());
    await page.goto("/checkout");
    await expect(page.getByRole("button", { name: "Prepare WhatsApp request" })).toHaveCount(0);
    if (ordersClosed) {
      await expect(page.getByText(/not sending WhatsApp requests until 5 January|não enviamos pedidos por WhatsApp até 5 de janeiro/i)).toBeVisible();
      await expect(page.getByRole("button", { name: "Continue with Google" })).toHaveCount(0);
    } else {
      await expect(page.getByText("Entra para preparar o pedido. A ligação por email traz este carrinho contigo.")).toBeVisible();
      await expect(page.getByRole("button", { name: /sign-in link|ligação de acesso/i })).toBeVisible();
      await expect(page.getByRole("button", { name: "Continue with Google" })).toBeVisible();
      await expect(page.getByText("Um pedido preparado não está confirmado, enviado nem pago. O cozinheiro confirma contigo no WhatsApp.")).toBeVisible();
    }
  });

  test("google sign-in failure stays on checkout and browsing still works", async ({ page }) => {
    test.skip(ordersClosed, "Checkout sign-in is hidden while orders are closed.");
    await installCart(page, soupCart());
    await page.goto("/checkout");
    await page.getByRole("button", { name: "Continue with Google" }).click();
    await expect(page.getByText("O início de sessão Google ainda não está configurado neste ambiente.")).toBeVisible();
    await expect(page).toHaveURL(/\/checkout$/);
    await expect(page.getByRole("link", { name: "Open WhatsApp" })).toHaveCount(0);

    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Lasagna Bolognese", exact: true })).toBeVisible();
    await expect(cartLink(page, 1)).toBeVisible();
  });

  test("oauth callback rejects external return paths", async ({ request, baseURL }) => {
    const targets = [
      "https://evil.example/steal",
      "//evil.example",
      "\\\\evil.example",
      "/\\evil.example",
      "https://evil.example",
      "javascript:alert(1)",
    ];

    for (const next of targets) {
      const response = await request.get(`/auth/callback?code=not-a-real-code&next=${encodeURIComponent(next)}`, {
        maxRedirects: 0,
      });
      const location = response.headers().location;
      expect(location ?? "", next).not.toMatch(/evil\.example/);
      expect(location ?? "").not.toMatch(/^javascript:/);
      if (location) {
        const target = new URL(location, baseURL);
        expect(target.origin).toBe(new URL(baseURL!).origin);
      }
    }
  });

  test("the cart survives the mock session and does not leak into another browser", async ({ browser }) => {
    const authenticated = await browser.newContext({ extraHTTPHeaders: stubHeaders });
    const signedIn = await authenticated.newPage();
    await signedIn.setViewportSize({ width: 1280, height: 900 });
    await skipHolidayNotice(signedIn);
    await signedIn.goto("/");
    await dishArticle(signedIn, "Tkemali").getByRole("button", { name: "Add Tkemali" }).click();
    await signedIn.goto("/checkout");
    if (ordersClosed) {
      await expect(signedIn.getByText(/not sending WhatsApp requests until 5 January/i)).toBeVisible();
      await expect(signedIn.getByRole("button", { name: "Prepare WhatsApp request" })).toHaveCount(0);
    } else {
      await expect(signedIn.getByRole("button", { name: "Prepare WhatsApp request" })).toBeVisible();
    }
    await expect(signedIn.getByText(DEV_AUTH_USER.email)).toHaveCount(0);

    const state = await authenticated.storageState();
    expect(state.cookies).toEqual([]);
    await authenticated.close();

    const other = await browser.newContext({ storageState: state });
    const anonymous = await other.newPage();
    await anonymous.setViewportSize({ width: 1280, height: 900 });
    await skipHolidayNotice(anonymous);
    await anonymous.goto("/checkout");
    await expect(anonymous.getByRole("button", { name: "Prepare WhatsApp request" })).toHaveCount(0);
    if (!ordersClosed) {
      await expect(anonymous.getByRole("button", { name: "Continue with Google" })).toBeVisible();
    }
    await expect(anonymous.getByText(DEV_AUTH_USER.email)).toHaveCount(0);
    await expect(anonymous.getByText("E2E Customer")).toHaveCount(0);
    await expect(cartLink(anonymous, 1)).toBeVisible();
    await other.close();
  });

  test("an authenticated customer can sign out without leaving the previous identity on screen", async ({ browser }) => {
    test.skip(ordersClosed, "Checkout sign-out is hidden while orders are closed.");
    const context = await browser.newContext({ extraHTTPHeaders: stubHeaders });
    const page = await context.newPage();
    await page.setViewportSize({ width: 1280, height: 900 });
    await installCart(page, soupCart());
    await page.goto("/checkout");
    await expect(page.getByRole("button", { name: "Prepare WhatsApp request" })).toBeVisible();

    await page.getByRole("button", { name: "Sair" }).click();
    await expect(page.getByRole("button", { name: "Continue with Google" })).toBeVisible();
    await expect(page.getByText(DEV_AUTH_USER.email)).toHaveCount(0);
    await expect(page.getByText("E2E Customer")).toHaveCount(0);
    await context.close();
  });
});
