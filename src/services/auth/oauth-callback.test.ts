import { describe, expect, it } from "vitest";
import {
  authNoticeCode,
  callbackRedirectUrl,
  planOAuthCallback,
  withAuthStatus,
} from "@/services/auth/oauth-callback";

describe("OAuth callback plan", () => {
  it("exchanges a code and returns only to the safe path", () => {
    expect(
      planOAuthCallback({
        configured: true,
        code: "pkce-code",
        error: null,
        next: "/cart",
      }),
    ).toEqual({
      type: "exchange",
      code: "pkce-code",
      successPath: "/cart",
      failurePath: "/cart?auth=failed",
    });
  });

  it("sends a cancelled Google sign-in back to checkout", () => {
    expect(
      planOAuthCallback({
        configured: true,
        code: null,
        error: "access_denied",
        next: "/checkout",
      }),
    ).toEqual({ type: "redirect", path: "/checkout?auth=cancelled" });
  });

  it("keeps the cart path when the provider returns another error or no code", () => {
    expect(
      planOAuthCallback({
        configured: true,
        code: " ",
        error: "server_error",
        next: "/checkout",
      }),
    ).toEqual({ type: "redirect", path: "/checkout?auth=failed" });
    expect(
      planOAuthCallback({
        configured: true,
        code: null,
        error: null,
        next: "/checkout",
      }),
    ).toEqual({ type: "redirect", path: "/checkout?auth=missing_code" });
  });

  it("does not exchange a code when Supabase is not configured", () => {
    expect(
      planOAuthCallback({
        configured: false,
        code: "pkce-code",
        error: null,
        next: "https://evil.example",
      }),
    ).toEqual({ type: "not_configured" });
  });

  it("refuses to put an external next value on the redirect", () => {
    const plan = planOAuthCallback({
      configured: true,
      code: "pkce-code",
      error: null,
      next: "https://evil.example/steal",
    });
    expect(plan).toMatchObject({ type: "exchange", successPath: "/checkout" });
    expect(callbackRedirectUrl("https://club.example", "//evil.example")).toBe("https://club.example/checkout");
    expect(callbackRedirectUrl("https://club.example", "/cart")).toBe("https://club.example/cart");
    expect(withAuthStatus("/checkout", "cancelled")).toBe("/checkout?auth=cancelled");
    expect(authNoticeCode("cancelled")).toBe("cancelled");
    expect(authNoticeCode("javascript:alert(1)")).toBeNull();
  });
});
