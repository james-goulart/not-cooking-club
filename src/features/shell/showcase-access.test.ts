import { describe, expect, it } from "vitest";
import { isComponentShowcaseEnabled } from "@/features/shell/showcase-access";

describe("isComponentShowcaseEnabled", () => {
  it("is available in local development", () => {
    expect(isComponentShowcaseEnabled({ NODE_ENV: "development", APP_ENV: "development" })).toBe(true);
  });

  it("is hidden for production builds and production app env", () => {
    expect(isComponentShowcaseEnabled({ NODE_ENV: "production", APP_ENV: "development" })).toBe(false);
    expect(isComponentShowcaseEnabled({ NODE_ENV: "development", APP_ENV: "production" })).toBe(false);
  });
});
