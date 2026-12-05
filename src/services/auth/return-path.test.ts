import { describe, expect, it } from "vitest";
import { safeReturnPath } from "@/services/auth/return-path";

describe("safeReturnPath", () => {
  it("keeps same-site paths and queries", () => {
    expect(safeReturnPath("/checkout")).toBe("/checkout");
    expect(safeReturnPath("/cart")).toBe("/cart");
    expect(safeReturnPath("/dishes/dish_1?portion=2")).toBe("/dishes/dish_1?portion=2");
    expect(safeReturnPath("/checkout#note")).toBe("/checkout#note");
  });

  it("drops the auth status param so a later success is not marked failed", () => {
    expect(safeReturnPath("/checkout?auth=failed&portion=2")).toBe("/checkout?portion=2");
  });

  it("rejects external, protocol-relative, and backslash redirects", () => {
    expect(safeReturnPath("https://evil.example")).toBe("/checkout");
    expect(safeReturnPath("http://evil.example/checkout")).toBe("/checkout");
    expect(safeReturnPath("//evil.example")).toBe("/checkout");
    expect(safeReturnPath("///evil.example")).toBe("/checkout");
    expect(safeReturnPath("/\\evil.example")).toBe("/checkout");
    expect(safeReturnPath("/foo/bar\\@evil.example")).toBe("/checkout");
    expect(safeReturnPath(" /checkout")).toBe("/checkout");
    expect(safeReturnPath(null, "/cart")).toBe("/cart");
  });

  it("rejects control characters that the URL parser would strip into a host", () => {
    expect(new URL("/\n/evil.example", "https://ntec.invalid").origin).toBe("https://evil.example");
    expect(safeReturnPath("/\n/evil.example")).toBe("/checkout");
    expect(safeReturnPath("/\t/evil.example")).toBe("/checkout");
  });

  it("rejects encoded slash, backslash, and whitespace bypasses", () => {
    expect(safeReturnPath("/%2f%2fevil.example")).toBe("/checkout");
    expect(safeReturnPath("/%2F/evil.example")).toBe("/checkout");
    expect(safeReturnPath("/%5c%5cevil.example")).toBe("/checkout");
    expect(safeReturnPath("/%252f%252fevil.example")).toBe("/checkout");
    expect(safeReturnPath("/%09/evil.example")).toBe("/checkout");
    expect(safeReturnPath("/%0a/evil.example")).toBe("/checkout");
    expect(safeReturnPath("/%0d/evil.example")).toBe("/checkout");
    expect(safeReturnPath("/%00checkout")).toBe("/checkout");
    expect(safeReturnPath("/%25252f%25252fevil.example")).toBe("/checkout");
  });

  it("rejects unicode slash characters and an unsafe fallback", () => {
    expect(safeReturnPath("/\uFF0Fevil.example")).toBe("/checkout");
    expect(safeReturnPath("/\u2044evil.example", "//evil.example")).toBe("/checkout");
  });

  it("normalizes dot segments without leaving the site", () => {
    expect(safeReturnPath("/checkout/%2e%2e/%2e%2e/cart")).toBe("/cart");
  });
});
