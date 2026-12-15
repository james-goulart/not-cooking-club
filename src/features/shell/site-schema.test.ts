import { describe, expect, it } from "vitest";
import { organizationId, siteJsonLd } from "./site-schema";

describe("siteJsonLd", () => {
  it("describes the organization and website with a shared @id", () => {
    const data = siteJsonLd("https://notcookingclub.com/");
    const graph = data["@graph"] as Record<string, unknown>[];
    expect(graph.map((node) => node["@type"])).toEqual(["Organization", "WebSite"]);
    expect(graph[0]["@id"]).toBe("https://notcookingclub.com/#organization");
    expect(graph[1].publisher).toEqual({ "@id": organizationId("https://notcookingclub.com") });
  });
});
