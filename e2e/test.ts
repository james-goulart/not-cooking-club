import { test as base, expect } from "@playwright/test";
import { ORDERS_CLOSED_NOTICE_KEY } from "../src/lib/orders-closed";

const CONSENT_KEY = "ntec.analytics.consent.v1";

export const test = base.extend({
  page: async ({ page }, run) => {
    await page.addInitScript(
      ({ consentKey, noticeKey }) => {
        if (!localStorage.getItem(consentKey)) localStorage.setItem(consentKey, "denied");
        sessionStorage.setItem(noticeKey, "1");
      },
      { consentKey: CONSENT_KEY, noticeKey: ORDERS_CLOSED_NOTICE_KEY },
    );
    await run(page);
  },
});

export { expect };
