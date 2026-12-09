import { type Page } from "@playwright/test";
import { expect, test } from "./test";
import type { Cart, CartLine } from "../src/domain/cart";
import { CART_STORAGE_KEY, dishById } from "./fixtures/seed";
import { cartLink, dishArticle, installCart, useDesktop } from "./helpers/page";

function line(dishId: string, quantity: number): CartLine {
  const dish = dishById(dishId);
  return {
    dishId: dish.id,
    cookId: dish.cookId,
    quantity,
    name: dish.name,
    unitPriceCents: dish.priceCents,
  };
}

function cart(cookId: string | null, lines: CartLine[]): Cart {
  return { cookId, lines, updatedAt: "2026-01-01T00:00:00.000Z" };
}

async function addDish(page: Page, name: string) {
  await dishArticle(page, name).getByRole("button", { name: `Add ${name}` }).click();
}

test.describe("cart", () => {
  test.beforeEach(async ({ page }) => {
    await useDesktop(page);
  });

  test("adds several dishes from one cook, edits quantities, and keeps the cent total", async ({ page }) => {
    await page.goto("/");
    await addDish(page, "Involtini di Pollo");
    await addDish(page, "Involtini di Pollo");
    await addDish(page, "Tagliatelle al Ragù");
    await expect(cartLink(page, 3)).toBeVisible();

    await page.goto("/cart");
    await expect(page.getByRole("heading", { level: 1, name: "Your request" })).toBeVisible();

    const soup = page.getByRole("listitem").filter({ hasText: "Involtini di Pollo" });
    const cod = page.getByRole("listitem").filter({ hasText: "Tagliatelle al Ragù" });
    await expect(soup.getByText("Portions: 2")).toBeVisible();
    await expect(soup.getByText("€90.00")).toBeVisible();
    await expect(cod.getByText("€34.00").first()).toBeVisible();
    await expect(page.locator("p").filter({ hasText: "Total" }).getByText("€124.00")).toBeVisible();

    await soup.getByRole("button", { name: "Decrease portions" }).click();
    await expect(soup.getByText("Portions: 1")).toBeVisible();
    await expect(cartLink(page, 2)).toBeVisible();
    await expect(page.locator("p").filter({ hasText: "Total" }).getByText("€79.00")).toBeVisible();

    await cod.getByRole("button", { name: "Remove" }).click();
    await expect(page.getByText("Tagliatelle al Ragù")).toHaveCount(0);
    await expect(page.locator("p").filter({ hasText: "Total" }).getByText("€45.00")).toBeVisible();

    await soup.getByRole("button", { name: "Decrease portions" }).click();
    await expect(page.getByText("Your cart is empty.")).toBeVisible();
    await expect(cartLink(page, 0)).toBeVisible();
  });

  test("a cheap dish is not blocked by a minimum", async ({ page }) => {
    await installCart(page, cart("keer", [line("dish_blackcurrant_jam", 1)]));
    await page.goto("/cart");
    await expect(page.getByText("€10.00").first()).toBeVisible();
    await expect(page.getByRole("link", { name: "Continue" })).toBeEnabled();
  });

  test("quantity stays inside 1–20", async ({ page }) => {
    await installCart(page, cart("cook_nonno", [line("dish_lasagna_bolognese", 20)]));
    await page.goto("/cart");
    const soup = page.getByRole("listitem").filter({ hasText: "Lasagna Bolognese" });
    await expect(soup.getByRole("button", { name: "Increase portions" })).toBeDisabled();
    await expect(soup.getByText("Portions: 20")).toBeVisible();
    await expect(soup.getByText("Portions: 21")).toHaveCount(0);
    await expect(page.locator("p").filter({ hasText: "Total" }).getByText("€360.00")).toBeVisible();
  });

  test("a stored quantity above 20 is not shown as orderable", async ({ page }) => {
    await installCart(page, cart("cook_nonno", [line("dish_lasagna_bolognese", 99)]));
    await page.goto("/cart");
    await expect(page.getByRole("link", { name: "Cart, 99" })).toHaveCount(0);
    await expect(cartLink(page, 0)).toBeVisible();
    await expect(page.getByText("Your cart is empty.")).toBeVisible();
  });

  test("the cart survives a refresh", async ({ page }) => {
    await page.goto("/");
    await addDish(page, "Involtini di Pollo");
    await page.reload();
    await expect(cartLink(page, 1)).toBeVisible();
    const stored = await page.evaluate((key) => localStorage.getItem(key), CART_STORAGE_KEY);
    expect(stored).toContain("dish_involtini");
    await page.goto("/cart");
    await expect(page.getByRole("listitem").filter({ hasText: "Involtini di Pollo" })).toBeVisible();
  });

  test("malformed stored carts are discarded", async ({ page }) => {
    await page.goto("/cart");
    await page.evaluate((key) => localStorage.setItem(key, "{"), CART_STORAGE_KEY);
    await page.reload();
    await expect(page.getByText("Your cart is empty.")).toBeVisible();

    await page.evaluate(
      (key) => localStorage.setItem(key, JSON.stringify({ cookId: "cook_nonno" })),
      CART_STORAGE_KEY,
    );
    await page.reload();
    await expect(page.getByText("Your cart is empty.")).toBeVisible();
    await expect(cartLink(page, 0)).toBeVisible();
  });

  test("cancel keeps the original cook and confirm replaces the cart", async ({ page }) => {
    await page.goto("/");
    await addDish(page, "Involtini di Pollo");
    await addDish(page, "Tkemali");

    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("heading", { name: "Switch cook?" })).toBeVisible();
    await dialog.getByRole("button", { name: "Cancel" }).click();
    await expect(dialog).toBeHidden();
    await expect(cartLink(page, 1)).toBeVisible();

    await page.goto("/cart");
    await expect(page.getByText("Involtini di Pollo")).toBeVisible();
    await expect(page.getByText("Tkemali")).toHaveCount(0);

    await page.goto("/");
    await addDish(page, "Tkemali");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(cartLink(page, 1)).toBeVisible();

    await addDish(page, "Tkemali");
    await page.getByRole("dialog").getByRole("button", { name: "Replace" }).click();
    await expect(cartLink(page, 1)).toBeVisible();
    await page.goto("/cart");
    await expect(page.getByText("Tkemali")).toBeVisible();
    await expect(page.getByText("Involtini di Pollo")).toHaveCount(0);
    await expect(page.locator("p").filter({ hasText: "Total" }).getByText("€12.00")).toBeVisible();
  });

  test("a full cart does not take another new line", async ({ page }) => {
    const lines = Array.from({ length: 30 }, (_, index) => ({
      dishId: `dish_extra_${index}`,
      cookId: "cook_nonno",
      quantity: 1,
      name: { pt: `Extra ${index}`, en: `Extra ${index}` },
      unitPriceCents: 100,
    }));
    await installCart(page, cart("cook_nonno", lines));
    await page.goto("/");
    await addDish(page, "Involtini di Pollo");
    await expect(cartLink(page, 30)).toBeVisible();
    await page.goto("/cart");
    await expect(page.getByText("Involtini di Pollo")).toHaveCount(0);
    await expect(page.getByRole("listitem")).toHaveCount(30);
  });
});
