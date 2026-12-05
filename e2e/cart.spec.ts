import { expect, test, type Page } from "@playwright/test";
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
  await dishArticle(page, name).getByRole("button", { name: "Adicionar" }).click();
}

test.describe("cart", () => {
  test.beforeEach(async ({ page }) => {
    await useDesktop(page);
  });

  test("adds several dishes from one cook, edits quantities, and keeps the cent total", async ({ page }) => {
    await page.goto("/");
    await addDish(page, "Caldo verde");
    await addDish(page, "Caldo verde");
    await addDish(page, "Bacalhau à Brás");
    await expect(cartLink(page, 3)).toBeVisible();

    await page.goto("/cart");
    await expect(page.getByRole("heading", { level: 1, name: "O teu pedido" })).toBeVisible();

    const soup = page.getByRole("listitem").filter({ hasText: "Caldo verde" });
    const cod = page.getByRole("listitem").filter({ hasText: "Bacalhau à Brás" });
    await expect(soup.getByText("Porções: 2")).toBeVisible();
    await expect(soup.getByText("15,00 €")).toBeVisible();
    await expect(cod.getByText("14,50 €").first()).toBeVisible();
    await expect(page.locator("p").filter({ hasText: "Total" }).getByText("29,50 €")).toBeVisible();

    await soup.getByRole("button", { name: "Diminuir" }).click();
    await expect(soup.getByText("Porções: 1")).toBeVisible();
    await expect(cartLink(page, 2)).toBeVisible();
    await expect(page.locator("p").filter({ hasText: "Total" }).getByText("22,00 €")).toBeVisible();

    await cod.getByRole("button", { name: "Remover" }).click();
    await expect(page.getByText("Bacalhau à Brás")).toHaveCount(0);
    await expect(page.locator("p").filter({ hasText: "Total" }).getByText("7,50 €")).toBeVisible();

    await soup.getByRole("button", { name: "Diminuir" }).click();
    await expect(page.getByText("O carrinho está vazio.")).toBeVisible();
    await expect(cartLink(page, 0)).toBeVisible();
  });

  test("a cheap dish is not blocked by a minimum", async ({ page }) => {
    await installCart(page, cart("cook_aisha", [line("dish_30", 1)]));
    await page.goto("/cart");
    await expect(page.getByText("5,50 €").first()).toBeVisible();
    await expect(page.getByRole("link", { name: "Continuar" })).toBeEnabled();
  });

  test("quantity stays inside 1–20", async ({ page }) => {
    await installCart(page, cart("cook_marta", [line("dish_01", 20)]));
    await page.goto("/cart");
    const soup = page.getByRole("listitem").filter({ hasText: "Caldo verde" });
    await expect(soup.getByRole("button", { name: "Aumentar" })).toBeDisabled();
    await expect(soup.getByText("Porções: 20")).toBeVisible();
    await expect(soup.getByText("Porções: 21")).toHaveCount(0);
    await expect(page.locator("p").filter({ hasText: "Total" }).getByText("150,00 €")).toBeVisible();
  });

  test("a stored quantity above 20 is not shown as orderable", async ({ page }) => {
    await installCart(page, cart("cook_marta", [line("dish_01", 99)]));
    await page.goto("/cart");
    await expect(page.getByRole("link", { name: "Carrinho, 99" })).toHaveCount(0);
    await expect(cartLink(page, 0)).toBeVisible();
    await expect(page.getByText("O carrinho está vazio.")).toBeVisible();
  });

  test("the cart survives a refresh", async ({ page }) => {
    await page.goto("/");
    await addDish(page, "Caldo verde");
    await page.reload();
    await expect(cartLink(page, 1)).toBeVisible();
    const stored = await page.evaluate((key) => localStorage.getItem(key), CART_STORAGE_KEY);
    expect(stored).toContain("dish_01");
    await page.goto("/cart");
    await expect(page.getByRole("listitem").filter({ hasText: "Caldo verde" })).toBeVisible();
  });

  test("malformed stored carts are discarded", async ({ page }) => {
    await page.goto("/cart");
    await page.evaluate((key) => localStorage.setItem(key, "{"), CART_STORAGE_KEY);
    await page.reload();
    await expect(page.getByText("O carrinho está vazio.")).toBeVisible();

    await page.evaluate(
      (key) => localStorage.setItem(key, JSON.stringify({ cookId: "cook_marta" })),
      CART_STORAGE_KEY,
    );
    await page.reload();
    await expect(page.getByText("O carrinho está vazio.")).toBeVisible();
    await expect(cartLink(page, 0)).toBeVisible();
  });

  test("cancel keeps the original cook and confirm replaces the cart", async ({ page }) => {
    await page.goto("/");
    await addDish(page, "Caldo verde");
    await addDish(page, "Bento de karaage");

    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("heading", { name: "Trocar de cozinheiro?" })).toBeVisible();
    await dialog.getByRole("button", { name: "Cancelar" }).click();
    await expect(dialog).toBeHidden();
    await expect(cartLink(page, 1)).toBeVisible();

    await page.goto("/cart");
    await expect(page.getByText("Caldo verde")).toBeVisible();
    await expect(page.getByText("Bento de karaage")).toHaveCount(0);

    await page.goto("/");
    await addDish(page, "Bento de karaage");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(cartLink(page, 1)).toBeVisible();

    await addDish(page, "Bento de karaage");
    await page.getByRole("dialog").getByRole("button", { name: "Substituir" }).click();
    await expect(cartLink(page, 1)).toBeVisible();
    await page.goto("/cart");
    await expect(page.getByText("Bento de karaage")).toBeVisible();
    await expect(page.getByText("Caldo verde")).toHaveCount(0);
    await expect(page.locator("p").filter({ hasText: "Total" }).getByText("13,50 €")).toBeVisible();
  });

  test("a full cart does not take another new line", async ({ page }) => {
    const lines = Array.from({ length: 30 }, (_, index) => ({
      dishId: `dish_extra_${index}`,
      cookId: "cook_marta",
      quantity: 1,
      name: { pt: `Extra ${index}`, en: `Extra ${index}` },
      unitPriceCents: 100,
    }));
    await installCart(page, cart("cook_marta", lines));
    await page.goto("/");
    await addDish(page, "Bacalhau à Brás");
    await expect(cartLink(page, 30)).toBeVisible();
    await page.goto("/cart");
    await expect(page.getByText("Bacalhau à Brás")).toHaveCount(0);
    await expect(page.getByRole("listitem")).toHaveCount(30);
  });
});
