import { describe, expect, it } from "vitest";
import { DEV_AUTH_HEADER_VALUE, DEV_AUTH_USER } from "@/domain";
import { isAuthStubEnabled, resolveStubUser } from "@/services/auth/dev-session";

describe("dev auth stub", () => {
  it("accepts the e2e header value", () => {
    expect(resolveStubUser(DEV_AUTH_HEADER_VALUE)).toEqual(DEV_AUTH_USER);
    expect(resolveStubUser("someone-else")).toBeNull();
  });

  it("stays off in production even when the flag is set", () => {
    expect(
      isAuthStubEnabled({
        E2E_AUTH_STUB: "1",
        NODE_ENV: "production",
        APP_ENV: "development",
      } as NodeJS.ProcessEnv),
    ).toBe(false);
    expect(
      isAuthStubEnabled({
        E2E_AUTH_STUB: "1",
        NODE_ENV: "development",
        APP_ENV: "production",
      } as NodeJS.ProcessEnv),
    ).toBe(false);
    expect(
      isAuthStubEnabled({
        E2E_AUTH_STUB: "1",
        NODE_ENV: "development",
        APP_ENV: "staging",
      } as NodeJS.ProcessEnv),
    ).toBe(false);
    expect(
      isAuthStubEnabled({
        E2E_AUTH_STUB: "1",
        NODE_ENV: "development",
      } as NodeJS.ProcessEnv),
    ).toBe(true);
  });
});
