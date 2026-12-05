import { expect, test } from "@playwright/test";

test("home shows the marketplace name", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Nothing to Eat Club");
});
