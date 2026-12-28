import { test as base, expect } from "@playwright/test";
import { cartLink, dishArticle, useDesktop } from "./helpers/page";
import { areOrdersClosed } from "../src/lib/orders-closed";

const CONSENT_KEY = "ntec.analytics.consent.v1";

const test = base.extend({
  page: async ({ page }, run) => {
    await page.addInitScript((key) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, "denied");
    }, CONSENT_KEY);
    await run(page);
  },
});

test.describe("orders closed notice", () => {
  test.skip(!areOrdersClosed(), "Orders are open.");

  test.beforeEach(async ({ page }) => {
    await useDesktop(page);
  });

  test("shows a visit popup, lets people add to the cart, and does not send WhatsApp", async ({ page }) => {
    let posts = 0;
    page.context().on("request", (request) => {
      if (request.method() === "POST" && request.url().includes("/api/requests")) posts += 1;
    });

    await page.goto("/");
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("heading", { name: "Orders closed until 5 January" })).toBeVisible();
    await expect(dialog.getByText(/build a cart, but we are not sending WhatsApp requests yet/i)).toBeVisible();
    await dialog.getByRole("button", { name: "Got it" }).click();
    await expect(dialog).toBeHidden();

    await dishArticle(page, "Involtini di Pollo").getByRole("button", { name: "Add Involtini di Pollo" }).click();
    await expect(cartLink(page, 1)).toBeVisible();
    await expect(page.getByRole("link", { name: "Review cart" })).toBeVisible();

    await page.goto("/checkout");
    await expect(page.getByText(/not sending WhatsApp requests until 5 January/i)).toBeVisible();
    await expect(page.getByRole("button", { name: "Prepare WhatsApp request" })).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Open WhatsApp" })).toHaveCount(0);
    expect(posts).toBe(0);
  });
});
