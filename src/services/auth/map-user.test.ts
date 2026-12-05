import { describe, expect, it } from "vitest";
import { parseAuthUser, toAuthUser } from "@/services/auth/map-user";

describe("auth user mapping", () => {
  it("keeps the Google name and https avatar", () => {
    const user = {
      id: "6b0d0c4e-1b1a-4c0a-9c1d-111111111111",
      email: "Ada@Example.com",
      user_metadata: {
        full_name: "Ada\nLovelace",
        avatar_url: "https://lh3.googleusercontent.com/a/ada",
      },
    };
    expect(toAuthUser(user)).toEqual({
      id: user.id,
      email: "Ada@Example.com",
      displayName: "Ada Lovelace",
      avatarUrl: "https://lh3.googleusercontent.com/a/ada",
    });
  });

  it("reads picture when avatar_url is absent and drops unsafe avatars", () => {
    expect(
      toAuthUser({
        id: "usr_picture",
        email: "ada@example.com",
        user_metadata: { name: "Ada", picture: "https://cdn.example/ada.png" },
      })?.avatarUrl,
    ).toBe("https://cdn.example/ada.png");
    expect(
      toAuthUser({
        id: "usr_bad",
        email: "ada@example.com",
        user_metadata: { avatar_url: "javascript:alert(1)" },
      })?.avatarUrl,
    ).toBeNull();
    expect(
      toAuthUser({
        id: "usr_http",
        email: "ada@example.com",
        user_metadata: { avatar_url: "http://cdn.example/ada.png" },
      })?.avatarUrl,
    ).toBeNull();
  });

  it("rejects a session with no email or a tampered client payload", () => {
    expect(toAuthUser({ id: "usr_1", email: undefined, user_metadata: {} })).toBeNull();
    expect(parseAuthUser({ id: "usr_1", email: "ada@example.com", avatarUrl: "javascript:alert(1)" })).toEqual({
      id: "usr_1",
      email: "ada@example.com",
      displayName: null,
      avatarUrl: null,
    });
    expect(parseAuthUser({ id: "../admin", email: "ada@example.com" })).toBeNull();
    expect(parseAuthUser({ id: "usr_1", email: "ada example.com" })).toBeNull();
  });
});
