import { describe, expect, it } from "vitest";
import { canonicalSignInEmail, retryEmailSignInForExistingAccount } from "@/services/auth/sign-in-email";

describe("sign-in email", () => {
  it("uses one lowercase address for Google and the magic link", () => {
    expect(canonicalSignInEmail("  James@Gmail.com ")).toBe("james@gmail.com");
    expect(canonicalSignInEmail("not-an-email")).toBeNull();
  });

  it("sends the link to the existing account instead of creating another", () => {
    expect(retryEmailSignInForExistingAccount("email_exists", 0)).toBe(true);
    expect(retryEmailSignInForExistingAccount("user_already_exists", 0)).toBe(true);
    expect(retryEmailSignInForExistingAccount("email_exists", 1)).toBe(false);
    expect(retryEmailSignInForExistingAccount("over_email_send_rate_limit", 0)).toBe(false);
  });
});
