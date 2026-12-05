import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AuthSessionPanel } from "@/features/auth/auth-session-panel";
import { authMessages } from "@/features/auth/i18n";

const copy = authMessages.en;

function markup(status: "loading" | "anonymous" | "authenticated") {
  return renderToStaticMarkup(
    createElement(AuthSessionPanel, {
      status,
      user:
        status === "authenticated"
          ? {
              id: "usr_ada",
              email: "ada@example.com",
              displayName: "Ada Lovelace",
              avatarUrl: "https://lh3.googleusercontent.com/a/ada",
            }
          : null,
      copy,
      notice: status === "anonymous" ? copy.cancelled : null,
      error: null,
      onSignIn: () => undefined,
      onSignOut: () => undefined,
    }),
  );
}

describe("auth session panel", () => {
  it("shows Google sign-in while anonymous and the account while authenticated", () => {
    const anonymous = markup("anonymous");
    expect(anonymous).toContain('data-auth-state="anonymous"');
    expect(anonymous).toContain("Continue with Google");
    expect(anonymous).toContain("Sign-in was cancelled. Your cart is unchanged.");
    expect(anonymous).not.toContain("Ada Lovelace");

    const loading = markup("loading");
    expect(loading).toContain('data-auth-state="loading"');
    expect(loading).toContain("disabled");

    const authenticated = markup("authenticated");
    expect(authenticated).toContain('data-auth-state="authenticated"');
    expect(authenticated).toContain("Signed in as");
    expect(authenticated).toContain("Ada Lovelace");
    expect(authenticated).toContain("Sign out");
    expect(authenticated).toContain('referrerPolicy="no-referrer"');
    expect(authenticated).not.toContain("Continue with Google");
  });
});
