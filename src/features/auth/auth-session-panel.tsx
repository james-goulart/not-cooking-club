"use client";

import type { AuthStatus, AuthUser } from "@/domain";
import { Button } from "@/components/ui/button";
import type { AuthCopy } from "@/features/auth/i18n";

export function AuthSessionPanel({
  status,
  user,
  copy,
  notice,
  error,
  pending = false,
  onSignIn,
  onSignOut,
}: {
  status: AuthStatus;
  user: AuthUser | null;
  copy: Pick<AuthCopy, "signIn" | "signOut" | "signedInAs">;
  notice: string | null;
  error: string | null;
  pending?: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
}) {
  const signedIn = status === "authenticated" && user;
  return (
    <div className="flex flex-col gap-3" data-auth-state={signedIn ? "authenticated" : status}>
      {notice ? (
        <p role="status" className="text-sm">
          {notice}
        </p>
      ) : null}
      {signedIn ? (
        <div className="flex items-center gap-3">
          {user.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- Google avatar hosts are outside the image config this feature owns.
            <img
              src={user.avatarUrl}
              alt=""
              width={44}
              height={44}
              className="size-11 rounded-full"
              referrerPolicy="no-referrer"
            />
          ) : null}
          <p>
            {copy.signedInAs} {user.displayName ?? user.email}
          </p>
          <Button type="button" className="min-h-tap" disabled={pending} onClick={onSignOut}>
            {copy.signOut}
          </Button>
        </div>
      ) : (
        <Button
          type="button"
          className="min-h-tap"
          disabled={pending || status === "loading"}
          onClick={onSignIn}
        >
          {copy.signIn}
        </Button>
      )}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  );
}
