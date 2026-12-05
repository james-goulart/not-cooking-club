import { describe, expect, it } from "vitest";
import { catalogueSource } from "@/services/catalogue/catalogue-source";

describe("catalogueSource", () => {
  it("uses the mock catalogue only for local development", () => {
    expect(catalogueSource({ hasPublicSupabase: false, appEnv: undefined })).toBe("mock");
    expect(catalogueSource({ hasPublicSupabase: false, appEnv: "development" })).toBe("mock");
  });

  it("does not serve the fictional catalogue from staging or production", () => {
    expect(catalogueSource({ hasPublicSupabase: false, appEnv: "staging" })).toBe("empty");
    expect(catalogueSource({ hasPublicSupabase: false, appEnv: "production" })).toBe("empty");
  });

  it("uses Supabase when the public project env is present", () => {
    expect(catalogueSource({ hasPublicSupabase: true, appEnv: "production" })).toBe("live");
    expect(catalogueSource({ hasPublicSupabase: true, appEnv: "development" })).toBe("live");
  });
});
