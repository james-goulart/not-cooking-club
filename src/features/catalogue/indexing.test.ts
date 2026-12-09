import { describe, expect, it } from "vitest";
import { MOCK_COOKS } from "@/data/mock/cooks";
import { MOCK_DISHES } from "@/data/mock/dishes";
import { canonicalUrl, cookMetadata, dishMetadata, shouldIndexCataloguePage } from "@/features/catalogue/indexing";

const cook = MOCK_COOKS[0];
const available = MOCK_DISHES[0];
const unavailable = MOCK_DISHES.find((dish) => dish.id === "dish_buckwheat");

describe("catalogue indexing", () => {
  it("keeps fictional, staging, and unavailable dishes out of the index", () => {
    expect(shouldIndexCataloguePage({ appEnv: "production", usingMockCatalogue: true, dishAvailable: true })).toBe(false);
    expect(shouldIndexCataloguePage({ appEnv: "staging", usingMockCatalogue: false, dishAvailable: true })).toBe(false);
    expect(shouldIndexCataloguePage({ appEnv: "development", usingMockCatalogue: false })).toBe(false);
    expect(shouldIndexCataloguePage({ appEnv: undefined, usingMockCatalogue: false })).toBe(false);
    expect(shouldIndexCataloguePage({ appEnv: "production", usingMockCatalogue: false, dishAvailable: false })).toBe(false);
    expect(shouldIndexCataloguePage({ appEnv: "production", usingMockCatalogue: false, dishAvailable: true })).toBe(true);
  });

  it("builds a canonical portuguese dish title without contact details", () => {
    if (!unavailable) throw new Error("missing unavailable fixture");
    const metadata = dishMetadata({
      dish: available,
      cook,
      siteUrl: "http://localhost:3000/",
      appEnv: "production",
      usingMockCatalogue: true,
    });
    expect(metadata.title).toBe(`${available.name.pt} · ${cook.displayName}`);
    expect(metadata.description).toBe(available.description.pt);
    expect(metadata.alternates).toEqual({ canonical: `http://localhost:3000/dishes/${available.id}` });
    expect(metadata.robots).toEqual({ index: false, follow: false });
    expect(JSON.stringify(metadata)).not.toContain("+351");
    expect(canonicalUrl("https://club.example/", `/cooks/${cook.id}`)).toBe(`https://club.example/cooks/${cook.id}`);

    const hidden = dishMetadata({
      dish: unavailable,
      cook,
      siteUrl: "https://club.example",
      appEnv: "production",
      usingMockCatalogue: false,
    });
    expect(hidden.robots).toEqual({ index: false, follow: false });
  });

  it("builds a cook canonical from the public profile", () => {
    const metadata = cookMetadata({
      cook,
      siteUrl: "https://club.example",
      appEnv: "production",
      usingMockCatalogue: false,
    });
    expect(metadata.title).toBe(`${cook.displayName} · ${cook.neighborhood}`);
    expect(metadata.description).toBe(cook.bio.pt);
    expect(metadata.alternates).toEqual({ canonical: `https://club.example/cooks/${cook.id}` });
    expect(metadata.robots).toEqual({ index: true, follow: true });
  });
});
