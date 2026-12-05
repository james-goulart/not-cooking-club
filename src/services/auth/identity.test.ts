import { describe, expect, it } from "vitest";
import { DEV_AUTH_HEADER_VALUE, DEV_AUTH_USER, type AuthUser } from "@/domain";
import { identityForEnv, resolveRequestIdentity, shouldClearAuthSession } from "@/services/auth/identity";

const verified: AuthUser = {
  id: "usr_google",
  email: "ada@example.com",
  displayName: "Ada",
  avatarUrl: null,
};

describe("request identity", () => {
  it("uses the dev header only while the stub is enabled and no user was verified", () => {
    expect(
      resolveRequestIdentity({
        stubEnabled: true,
        devHeader: DEV_AUTH_HEADER_VALUE,
        verifiedUser: null,
      }),
    ).toEqual({ status: "authenticated", user: DEV_AUTH_USER });
    expect(
      resolveRequestIdentity({
        stubEnabled: true,
        devHeader: DEV_AUTH_HEADER_VALUE,
        verifiedUser: verified,
      }).user?.id,
    ).toBe("usr_google");
  });

  it("ignores the dev header when the stub is off, including expired sessions", () => {
    expect(
      resolveRequestIdentity({
        stubEnabled: false,
        devHeader: DEV_AUTH_HEADER_VALUE,
        verifiedUser: null,
      }),
    ).toEqual({ status: "anonymous", user: null });
    expect(
      identityForEnv(
        { E2E_AUTH_STUB: "1", NODE_ENV: "production", APP_ENV: "development" } as NodeJS.ProcessEnv,
        DEV_AUTH_HEADER_VALUE,
        null,
      ),
    ).toEqual({ status: "anonymous", user: null });
    expect(
      identityForEnv(
        { E2E_AUTH_STUB: "1", NODE_ENV: "development", APP_ENV: "staging" } as NodeJS.ProcessEnv,
        DEV_AUTH_HEADER_VALUE,
        null,
      ).status,
    ).toBe("anonymous");
    expect(
      identityForEnv(
        { E2E_AUTH_STUB: "1", NODE_ENV: "development", APP_ENV: "production" } as NodeJS.ProcessEnv,
        DEV_AUTH_HEADER_VALUE,
        null,
      ).status,
    ).toBe("anonymous");
  });

  it("clears cookies for rejected tokens and leaves a missing session alone", () => {
    expect(shouldClearAuthSession({ name: "AuthSessionMissingError", status: 400 })).toBe(false);
    expect(shouldClearAuthSession(null)).toBe(false);
    expect(shouldClearAuthSession({ code: "refresh_token_not_found", status: 400 })).toBe(true);
    expect(shouldClearAuthSession({ code: "bad_jwt", status: 401 })).toBe(true);
    expect(shouldClearAuthSession({ status: 401 })).toBe(true);
    expect(shouldClearAuthSession({ status: 500 })).toBe(false);
  });
});
