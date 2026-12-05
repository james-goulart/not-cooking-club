import { expect, test } from "@playwright/test";
import { cookById, dishById, MOCK_COOKS, MOCK_DISHES } from "./fixtures/seed";
import { cartLink, dishArticle, useDesktop } from "./helpers/page";

test.describe("discovery", () => {
  test.beforeEach(async ({ page }) => {
    await useDesktop(page);
  });

  test("anonymous visitor sees five cooks and every seeded dish", async ({ page }) => {
    test.setTimeout(60_000);
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: "A comida primeiro." })).toBeVisible();
    await expect(page.getByText("Pratos de casa, feitos por quem cozinha de verdade.", { exact: false })).toBeVisible();

    const cookHrefs = await page.locator('a[href^="/cooks/"]').evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute("href")),
    );
    expect([...new Set(cookHrefs)].sort()).toEqual(MOCK_COOKS.map((cook) => `/cooks/${cook.id}`).sort());

    for (const cook of MOCK_COOKS) {
      await expect(page.getByRole("heading", { name: cook.displayName, exact: true })).toBeVisible();
      await expect(page.getByText(`${cook.neighborhood}, ${cook.city}`).first()).toBeVisible();
    }
    for (const dish of MOCK_DISHES) {
      await expect(dishArticle(page, dish.name.pt)).toBeVisible();
    }

    const html = await page.content();
    expect(html).not.toContain("wa.me");
    expect(html).not.toMatch(/91000000/);
    expect(html).not.toMatch(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/);
  });

  test("search and filters combine, reset, and can show an empty result", async ({ page }) => {
    await page.goto("/");
    const search = page.getByRole("searchbox", { name: "Procurar pratos ou cozinheiros" });
    await search.fill("karaage");
    await expect(dishArticle(page, "Bento de karaage")).toBeVisible();
    await expect(dishArticle(page, "Caldo verde")).toHaveCount(0);

    await page.getByRole("button", { name: "Kenji Okada", exact: true }).click();
    await page.getByRole("button", { name: "Para partilhar" }).click();
    await search.fill("miso");
    await expect(dishArticle(page, "Beringela com miso")).toBeVisible();
    await expect(dishArticle(page, "Bento de karaage")).toHaveCount(0);

    await page.getByRole("button", { name: "Limpar filtros" }).click();
    await page.getByRole("button", { name: "Só disponíveis" }).click();
    await expect(dishArticle(page, "Pudim de pão")).toHaveCount(0);

    await search.fill("zzzz-sem-prato");
    await expect(page.getByText("Nada corresponde a esta procura.")).toBeVisible();
  });

  test("each cook profile lists only that cook's menu", async ({ page }) => {
    for (const cook of MOCK_COOKS) {
      await page.goto(`/cooks/${cook.id}`);
      await expect(page.getByRole("heading", { level: 1, name: cook.displayName })).toBeVisible();
      await expect(page.getByText(cook.bio.pt)).toBeVisible();
      await expect(page.getByText(`${cook.neighborhood}, ${cook.city}`)).toBeVisible();
      await expect(page.getByRole("heading", { level: 2, name: "O que cozinha" })).toBeVisible();

      const menu = MOCK_DISHES.filter((dish) => dish.cookId === cook.id);
      expect(menu).toHaveLength(10);
      for (const dish of menu) await expect(dishArticle(page, dish.name.pt)).toBeVisible();

      const other = MOCK_DISHES.find((dish) => dish.cookId !== cook.id);
      if (!other) throw new Error("expected a dish from another cook");
      await expect(page.getByRole("heading", { name: other.name.pt, exact: true })).toHaveCount(0);

      const html = await page.content();
      expect(html).not.toContain("wa.me");
      expect(html).not.toMatch(/\+351/);
    }
  });

  test("unknown cooks and dishes are not public", async ({ page }) => {
    const missingDish = await page.goto("/dishes/dish_missing");
    expect(missingDish?.status()).toBe(404);

    const missingCook = await page.goto("/cooks/cook_inactive");
    expect(missingCook?.status()).toBe(404);

    const slug = await page.goto("/cooks/marta-alves");
    expect(slug?.status()).toBe(404);
  });

  test("unavailable dish stays visible and cannot be added", async ({ page }) => {
    const soldOut = dishById("dish_10");
    await page.goto("/");
    const card = dishArticle(page, soldOut.name.pt);
    await expect(card.getByText("Esgotado", { exact: true })).toBeVisible();
    await expect(card.getByRole("button", { name: "Adicionar" })).toHaveCount(0);
    await expect(cartLink(page, 0)).toBeVisible();

    await page.goto("/dishes/dish_10");
    await expect(page.getByRole("heading", { level: 1, name: soldOut.name.pt })).toBeVisible();
    await expect(page.getByText("Esgotado", { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Adicionar" })).toHaveCount(0);
    await expect(page.getByText("Prato para partilhar, 6 porções")).toBeVisible();
    await expect(page.getByText("glúten, ovos, leite")).toBeVisible();
    await expect(cartLink(page, 0)).toBeVisible();
  });

  test("dish detail shows portion, price, and allergen codes", async ({ page }) => {
    const dish = dishById("dish_02");
    const cook = cookById(dish.cookId);
    await page.goto(`/dishes/${dish.id}`);
    await expect(page.getByRole("heading", { level: 1, name: dish.name.pt })).toBeVisible();
    await expect(page.getByText(dish.description.pt)).toBeVisible();
    await expect(page.getByRole("link", { name: cook.displayName })).toBeVisible();
    await expect(page.getByText(cook.neighborhood)).toBeVisible();
    await expect(page.getByText("14,50 €")).toBeVisible();
    await expect(page.getByText("Prato para partilhar, 2 porções")).toBeVisible();
    await expect(page.getByText("peixe, ovos, leite")).toBeVisible();

    await page.getByRole("button", { name: "Mudar para inglês" }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("heading", { level: 1, name: dish.name.en })).toBeVisible();
    await expect(page.getByText(dish.description.en)).toBeVisible();
    await expect(page.getByText("€14.50")).toBeVisible();
    await expect(page.getByText("Dish to share, 2 portions")).toBeVisible();
    await expect(page.getByText("fish, eggs, milk")).toBeVisible();
  });
});
