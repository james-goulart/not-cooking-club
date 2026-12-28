import { expect, test } from "./test";
import { cookById, dishById, MOCK_COOKS, MOCK_DISHES } from "./fixtures/seed";
import { cartLink, dishArticle, useDesktop } from "./helpers/page";

test.describe("discovery", () => {
  test.beforeEach(async ({ page }) => {
    await useDesktop(page);
  });

  test("anonymous visitor sees the holiday cooks and every photographed dish", async ({ page }) => {
    test.setTimeout(60_000);
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: "Let local chefs help with your holiday table" })).toBeVisible();
    await expect(page.getByText("Browse salads, mains and desserts. You can build a cart now.", { exact: false })).toBeVisible();

    const cookHrefs = await page.locator('a[href^="/cooks/"]').evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute("href")),
    );
    expect([...new Set(cookHrefs)].sort()).toEqual(MOCK_COOKS.map((cook) => `/cooks/${cook.id}`).sort());

    await expect(page.getByRole("combobox", { name: "All cooks" }).locator("option")).toHaveText([
      "All cooks",
      ...MOCK_COOKS.map((cook) => cook.displayName),
    ]);
    for (const dish of MOCK_DISHES.filter((item) => item.imagePath)) {
      await expect(dishArticle(page, dish.name.pt)).toBeVisible();
    }
    await expect(dishArticle(page, "Panettone")).toHaveCount(0);

    const html = await page.content();
    expect(html).not.toContain("wa.me");
    expect(html).not.toMatch(/91000000/);
    expect(html).not.toContain("966524280");
  });

  test("search and filters combine, reset, and can show an empty result", async ({ page }) => {
    await page.goto("/");
    const search = page.getByRole("searchbox", { name: "Search dishes" });
    await search.fill("lasagna");
    await expect(dishArticle(page, "Lasagna Bolognese")).toBeVisible();
    await expect(dishArticle(page, "Classic kimchi")).toHaveCount(0);

    await page.getByRole("combobox", { name: "All cooks" }).selectOption({ label: "Mr. Nonno" });
    await page.getByRole("button", { name: "Holiday table" }).click();
    await expect(dishArticle(page, "Lasagna Bolognese")).toHaveCount(0);

    await page.getByRole("button", { name: "All dishes" }).click();
    await page.getByRole("combobox", { name: "All cooks" }).selectOption({ label: "All cooks" });
    await search.fill("");
    await expect(dishArticle(page, "Buckwheat bread")).toBeVisible();

    await search.fill("zzzz-sem-prato");
    await expect(page.getByText("No dishes match your filters.")).toBeVisible();
  });

  test("each cook profile lists only that cook's menu", async ({ page }) => {
    for (const cook of MOCK_COOKS) {
      await page.goto(`/cooks/${cook.id}`);
      await expect(page.getByRole("heading", { level: 1, name: cook.displayName })).toBeVisible();
      await expect(page.getByText(cook.bio.pt)).toBeVisible();
      await expect(page.getByText(`${cook.neighborhood}, ${cook.city}`)).toBeVisible();
      await expect(page.getByRole("heading", { level: 2, name: "What they cook" })).toBeVisible();

      const menu = MOCK_DISHES.filter((dish) => dish.cookId === cook.id && dish.imagePath);
      expect(menu.length).toBeGreaterThan(0);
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
    const soldOut = dishById("dish_buckwheat");
    await page.goto("/");
    const card = dishArticle(page, soldOut.name.pt);
    await expect(card.getByText("Price coming soon", { exact: true })).toBeVisible();
    await expect(card.getByRole("button", { name: "Add Buckwheat bread" })).toHaveCount(0);
    await expect(cartLink(page, 0)).toBeVisible();

    await page.goto("/dishes/dish_buckwheat");
    await expect(page.getByRole("heading", { level: 1, name: soldOut.name.pt })).toBeVisible();
    await expect(page.getByText("Unavailable", { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Add" })).toHaveCount(0);
    await expect(page.getByText("Individual meal, 1 portion")).toBeVisible();
    await expect(page.getByText("Price coming soon")).toBeVisible();
    await expect(cartLink(page, 0)).toBeVisible();
  });

  test("dish detail shows portion, price, and allergen codes", async ({ page }) => {
    const dish = dishById("dish_kimchi");
    const cook = cookById(dish.cookId);
    await page.goto(`/dishes/${dish.id}`);
    await expect(page.getByRole("heading", { level: 1, name: dish.name.pt })).toBeVisible();
    await expect(page.getByText(dish.description.pt)).toBeVisible();
    await expect(page.getByRole("link", { name: cook.displayName })).toBeVisible();
    await expect(page.getByText(cook.neighborhood)).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByText("€15.00")).toBeVisible();
    await expect(page.getByText("Individual meal, 1 portion")).toBeVisible();
    await expect(page.getByText("fish")).toBeVisible();
  });
});
