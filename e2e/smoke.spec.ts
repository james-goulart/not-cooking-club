import { expect, test } from "./test";

test("home shows the marketplace name", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Let local chefs help with your holiday table");
});
