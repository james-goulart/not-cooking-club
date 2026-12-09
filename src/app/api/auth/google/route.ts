import { NextResponse, connection } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { applyPrivateNoStore } from "@/services/auth/http";
import { callbackRedirectUrl, withAuthStatus } from "@/services/auth/oauth-callback";
import {
  GOOGLE_OAUTH_COOKIE,
  createOAuthTransaction,
  encodeOAuthCookie,
  getGoogleOAuthEnv,
  googleAuthorizeUrl,
  googleRedirectUri,
  oauthOrigin,
  sha256Hex,
} from "@/services/auth/google-oauth";
import { safeReturnPath } from "@/services/auth/return-path";

export async function GET(request: Request) {
  await connection();
  const url = new URL(request.url);
  const origin = oauthOrigin(request.url, request.headers.get("x-forwarded-host"), request.headers.get("x-forwarded-proto"));
  const next = safeReturnPath(url.searchParams.get("next"));
  const google = getGoogleOAuthEnv();
  if (!origin) {
    return redirect("https://notcookingclub.com", withAuthStatus(next, "failed"));
  }
  if (!google) return redirectViaSupabase(origin, next);

  const transaction = createOAuthTransaction(next);
  const response = NextResponse.redirect(
    googleAuthorizeUrl({
      clientId: google.clientId,
      redirectUri: googleRedirectUri(origin),
      state: transaction.state,
      nonceHash: await sha256Hex(transaction.nonce),
    }),
    303,
  );
  response.cookies.set(GOOGLE_OAUTH_COOKIE, encodeOAuthCookie(transaction), {
    httpOnly: true,
    secure: origin.startsWith("https"),
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });
  applyPrivateNoStore(response.headers);
  return response;
}

async function redirectViaSupabase(origin: string, next: string) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return redirect(origin, withAuthStatus(next, "failed"));
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${googleRedirectUri(origin)}?next=${encodeURIComponent(next)}`,
      skipBrowserRedirect: true,
      queryParams: { prompt: "select_account" },
    },
  });
  if (error || !data.url) return redirect(origin, withAuthStatus(next, "failed"));
  const response = NextResponse.redirect(data.url, 303);
  applyPrivateNoStore(response.headers);
  return response;
}

function redirect(origin: string, path: string) {
  const response = NextResponse.redirect(callbackRedirectUrl(origin, path), 303);
  applyPrivateNoStore(response.headers);
  return response;
}
