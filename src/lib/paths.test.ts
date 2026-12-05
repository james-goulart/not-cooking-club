import { describe, expect, it } from "vitest";
import { safeInternalPath } from "@/lib/paths";

describe("safeInternalPath", () => {
  it("keeps relative paths and drops external targets", () => {
    expect(safeInternalPath("/checkout")).toBe("/checkout");
    expect(safeInternalPath("https://evil.example")).toBe("/checkout");
    expect(safeInternalPath("//evil.example")).toBe("/checkout");
    expect(safeInternalPath(null, "/")).toBe("/");
  });
});
