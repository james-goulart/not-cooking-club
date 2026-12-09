import { expect, request as newRequest, test } from "@playwright/test";
import { stubHeaders } from "./fixtures/seed";

const workerURL = process.env.WORKER_BASE_URL;

test.describe("worker preview", () => {
  test.skip(!workerURL, "Set WORKER_BASE_URL to a local Wrangler origin. npm run test:e2e uses next dev.");

  test("serves the catalogue, static assets, and closed API errors", async () => {
    const api = await newRequest.newContext({ baseURL: workerURL });
    try {
      const home = await api.get("/");
      expect(home.status()).toBe(200);
      const html = await home.text();
      expect(html).toContain("Not Cooking Club");
      expect(html).not.toMatch(/91000000/);

      const assetHref = html.match(/\/_next\/static\/[^"']+\.css/)?.[0] ?? "/window.svg";
      const asset = await api.get(assetHref);
      expect(asset.status()).toBe(200);

      const dish = await api.get("/dishes/dish_lasagna_bolognese");
      expect(dish.status()).toBe(200);
      expect(await dish.text()).toContain("Lasagna Bolognese");

      const missing = await api.get("/dishes/dish_missing");
      expect(missing.status()).toBe(404);

      const session = await api.get("/api/auth/session", { headers: stubHeaders });
      expect(session.status()).toBe(200);
      expect(await session.json()).toEqual({ status: "anonymous", user: null });

      const invalid = await api.post("/api/requests", {
        headers: { ...stubHeaders, "content-type": "application/json" },
        data: "not-json",
      });
      expect(invalid.status()).toBe(400);
      expect(await invalid.json()).toMatchObject({ error: { code: "validation" } });

      const anonymous = await api.post("/api/requests", {
        headers: stubHeaders,
        data: {
          locale: "pt",
          lines: [{ dishId: "dish_lasagna_bolognese", quantity: 1, expectedUnitPriceCents: 1800 }],
        },
      });
      expect(anonymous.status()).toBe(401);
      expect(await anonymous.json()).toMatchObject({ error: { code: "unauthenticated" } });

      const callback = await api.get("/auth/callback?code=stub&next=https://evil.example", { maxRedirects: 0 });
      const location = callback.headers().location ?? "";
      expect(location).not.toMatch(/evil\.example/);
      if (location) {
        expect(new URL(location, workerURL).origin).toBe(new URL(workerURL!).origin);
      } else {
        expect(callback.status()).toBeGreaterThanOrEqual(400);
      }
    } finally {
      await api.dispose();
    }
  });
});
