import { test as base, expect } from "@playwright/test";

const CONSENT_KEY = "ntec.analytics.consent.v1";

export const test = base.extend({
  page: async ({ page }, use) => {
    await page.addInitScript((key) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, "denied");
    }, CONSENT_KEY);
    await use(page);
  },
});

export { expect };
