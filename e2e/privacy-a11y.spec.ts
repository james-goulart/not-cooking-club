import { type Page } from "@playwright/test";
import { expect, test } from "./test";
import { cartLink, dishArticle, expectNoHorizontalOverflow, expectTapTarget, attachSeriousErrors, useDesktop } from "./helpers/page";

const viewports = [
  { name: "mobile-375", width: 375, height: 812 },
  { name: "mobile-430", width: 430, height: 932 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "desktop", width: 1280, height: 800 },
];

async function expectNoAnalytics(page: Page) {
  const hosts: string[] = [];
  page.on("request", (request) => {
    const url = request.url();
    if (/posthog\.com/i.test(url)) hosts.push(url);
  });
  return hosts;
}

test.describe("privacy and accessibility", () => {
  test("non-essential analytics does not run without a configured key", async ({ page }) => {
    const hosts = await expectNoAnalytics(page);
    await page.goto("/");
    await page.goto("/dishes/dish_lasagna_bolognese");
    await page.goto("/cooks/cook_nonno");
    await page.goto("/cart");
    await page.goto("/checkout");
    expect(hosts).toEqual([]);
    const stored = await page.evaluate(() => ({
      keys: Object.keys(localStorage),
      cookie: document.cookie,
    }));
    expect(stored.keys.filter((key) => /posthog|^ph_/i.test(key))).toEqual([]);
    expect(stored.cookie).not.toContain("ntec.analytics.consent=granted");
  });

  test("keyboard activates add and photographs are not broken", async ({ page }) => {
    await useDesktop(page);
    const errors = attachSeriousErrors(page);
    await page.goto("/");
    for (let step = 0; step < 40; step += 1) {
      await page.keyboard.press("Tab");
      const label = await page.evaluate(() => document.activeElement?.getAttribute("aria-label") ?? "");
      if (label.startsWith("Add ")) break;
    }
    await expect(page.locator(":focus")).toHaveAttribute("aria-label", /^Add /);
    await page.keyboard.press("Enter");
    await expect(cartLink(page, 1)).toBeVisible();

    const broken = await page.locator("img").evaluateAll((images) =>
      images.filter((image) => !(image as HTMLImageElement).complete || (image as HTMLImageElement).naturalWidth === 0).map((image) => image.getAttribute("src")),
    );
    expect(broken).toEqual([]);
    expect(errors).toEqual([]);
  });

  for (const viewport of viewports) {
    test(`${viewport.name} catalogue, cook, cart, and checkout do not overflow`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      const errors = attachSeriousErrors(page);
      for (const path of ["/", "/cooks/cook_nonno", "/dishes/dish_lasagna_bolognese", "/cart", "/checkout"]) {
        await page.goto(path);
        await expectNoHorizontalOverflow(page);
      }
      expect(errors).toEqual([]);

      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto("/");
      await expectTapTarget(dishArticle(page, "Lasagna Bolognese").getByRole("link", { name: "Choose a size for Lasagna Bolognese" }));
      await expectTapTarget(page.getByRole("link", { name: "Cart, 0" }));
    });
  }

  test("the menu button meets the 44px tap target", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");
    await expectTapTarget(page.getByRole("button", { name: "Menu" }));
  });
});
