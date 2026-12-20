import { afterEach, describe, expect, it, vi } from "vitest";

function fakeBrowser(hostname: string) {
  const appended: { src: string }[] = [];
  const win = { location: { hostname }, dataLayer: undefined as unknown[] | undefined };
  vi.stubGlobal("window", win);
  vi.stubGlobal("document", {
    createElement: () => ({ async: false, src: "" }),
    head: { appendChild: (node: { src: string }) => appended.push(node) },
  });
  return { win, appended };
}

async function loadGtm() {
  vi.resetModules();
  return import("@/features/analytics/gtm");
}

const request = {
  name: "food_request_submitted",
  properties: { requestId: "req_1", cookId: "keer", totalCents: 6500, lineCount: 2, locale: "en" },
} as const;

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("gtm", () => {
  it("loads nothing before the visitor accepts", async () => {
    const { win, appended } = fakeBrowser("notcookingclub.com");
    const gtm = await loadGtm();
    gtm.syncGtmConsent("unknown");
    gtm.syncGtmConsent("denied");
    gtm.mirrorToGtm(request, "denied");
    expect(appended).toHaveLength(0);
    expect(win.dataLayer).toBeUndefined();
  });

  it("loads nothing outside the live domain", async () => {
    const { appended } = fakeBrowser("localhost");
    const gtm = await loadGtm();
    gtm.syncGtmConsent("granted");
    expect(appended).toHaveLength(0);
  });

  it("loads the container once after accept and keeps ads storage denied", async () => {
    const { win, appended } = fakeBrowser("notcookingclub.com");
    const gtm = await loadGtm();
    gtm.syncGtmConsent("granted");
    gtm.syncGtmConsent("granted");
    expect(appended).toHaveLength(1);
    expect(appended[0].src).toContain(gtm.GTM_CONTAINER_ID);
    const consentDefault = Array.from(win.dataLayer![0] as ArrayLike<unknown>);
    expect(consentDefault[0]).toBe("consent");
    expect(consentDefault[2]).toMatchObject({ ad_storage: "denied", analytics_storage: "granted" });
  });

  it("turns analytics storage off when the visitor declines later", async () => {
    const { win } = fakeBrowser("notcookingclub.com");
    const gtm = await loadGtm();
    gtm.syncGtmConsent("granted");
    gtm.syncGtmConsent("denied");
    const last = Array.from(win.dataLayer!.at(-1) as ArrayLike<unknown>);
    expect(last).toEqual(["consent", "update", { analytics_storage: "denied" }]);
  });

  it("sends a sent request as a purchase with chef and amount only", async () => {
    const { win } = fakeBrowser("notcookingclub.com");
    const gtm = await loadGtm();
    gtm.syncGtmConsent("granted");
    gtm.mirrorToGtm(request, "granted");
    expect(win.dataLayer!.at(-1)).toEqual({
      event: "purchase",
      ecommerce: {
        transaction_id: "req_1",
        value: 65,
        currency: "EUR",
        items: [{ item_id: "keer", item_name: "keer", item_category: "chef_request", quantity: 2 }],
      },
    });
  });
});
