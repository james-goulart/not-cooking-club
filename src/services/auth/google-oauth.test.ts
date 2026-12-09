import { describe, expect, it } from "vitest";
import {
  createOAuthTransaction,
  encodeOAuthCookie,
  exchangeGoogleCode,
  googleAuthorizeUrl,
  googleRedirectUri,
  oauthOrigin,
  readOAuthTransaction,
} from "@/services/auth/google-oauth";

const random = () => "ab".repeat(16);

describe("Google OAuth on our domain", () => {
  it("sends Google back to the site callback, not Supabase", () => {
    const transaction = createOAuthTransaction("/checkout", random);
    const url = new URL(
      googleAuthorizeUrl({
        clientId: "client",
        redirectUri: googleRedirectUri("https://notcookingclub.com"),
        state: transaction.state,
        nonceHash: "hashed-nonce",
      }),
    );
    expect(url.origin).toBe("https://accounts.google.com");
    expect(url.searchParams.get("redirect_uri")).toBe("https://notcookingclub.com/auth/callback");
    expect(url.searchParams.get("state")).toBe(transaction.state);
    expect(url.searchParams.get("nonce")).toBe("hashed-nonce");
    expect(url.searchParams.get("response_type")).toBe("code");
    expect(url.toString()).not.toContain("supabase.co");
  });

  it("reads the return path only when the state matches", () => {
    const transaction = createOAuthTransaction("https://evil.example/steal", random);
    const cookie = encodeOAuthCookie(transaction);
    expect(readOAuthTransaction(cookie, transaction.state)?.next).toBe("/checkout");
    expect(readOAuthTransaction(cookie, "cd".repeat(16))).toBeNull();
    expect(readOAuthTransaction(undefined, transaction.state)).toBeNull();
  });

  it("accepts only the public site and local dev as the OAuth origin", () => {
    expect(oauthOrigin("https://notcookingclub.com/api/auth/google", null, null)).toBe("https://notcookingclub.com");
    expect(oauthOrigin("http://internal", "www.notcookingclub.com", "https")).toBe("https://www.notcookingclub.com");
    expect(oauthOrigin("http://localhost:3000/api/auth/google", null, null)).toBe("http://localhost:3000");
    expect(oauthOrigin("https://evil.example/api/auth/google", null, null)).toBeNull();
  });

  it("returns the Google id token and nothing else", async () => {
    const token = await exchangeGoogleCode({
      code: "auth-code",
      clientId: "client",
      clientSecret: "secret",
      redirectUri: "https://notcookingclub.com/auth/callback",
      fetchImpl: async () => Response.json({ id_token: "header.payload.sig", access_token: "hidden" }),
    });
    expect(token).toBe("header.payload.sig");
    const missing = await exchangeGoogleCode({
      code: "auth-code",
      clientId: "client",
      clientSecret: "secret",
      redirectUri: "https://notcookingclub.com/auth/callback",
      fetchImpl: async () => new Response("no", { status: 400 }),
    });
    expect(missing).toBeNull();
  });
});
