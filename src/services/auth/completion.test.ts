import { describe, expect, it } from "vitest";
import { nextAuthCompletion } from "@/services/auth/completion";

describe("auth_completed", () => {
  it("fires once per user and again after sign-out or an account switch", () => {
    expect(nextAuthCompletion(null, null)).toEqual({ capture: false, storedUserId: null });
    expect(nextAuthCompletion(null, "usr_a")).toEqual({ capture: true, storedUserId: "usr_a" });
    expect(nextAuthCompletion("usr_a", "usr_a")).toEqual({ capture: false, storedUserId: "usr_a" });
    expect(nextAuthCompletion("usr_a", "usr_b")).toEqual({ capture: true, storedUserId: "usr_b" });
    expect(nextAuthCompletion("usr_b", null)).toEqual({ capture: false, storedUserId: null });
  });
});
