import { NextResponse, connection } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { applyPrivateNoStore } from "@/services/auth/http";
import { callbackRedirectUrl, planOAuthCallback } from "@/services/auth/oauth-callback";
import {
  GOOGLE_OAUTH_COOKIE,
  exchangeGoogleCode,
  getGoogleOAuthEnv,
  googleRedirectUri,
  oauthOrigin,
  readOAuthTransaction,
} from "@/services/auth/google-oauth";

export async function GET(request: Request) {
  await connection();
  const url = new URL(request.url);
  const origin = oauthOrigin(request.url, request.headers.get("x-forwarded-host"), request.headers.get("x-forwarded-proto"));
  const transaction = readOAuthTransaction(cookieValue(request), url.searchParams.get("state"));
  const google = getGoogleOAuthEnv();
  const supabase = origin ? await createSupabaseServerClient() : null;
  const plan = planOAuthCallback({
    configured: Boolean(origin && supabase && (transaction ? google : true)),
    code: url.searchParams.get("code"),
    error: url.searchParams.get("error"),
    next: transaction?.next ?? url.searchParams.get("next"),
  });

  if (plan.type === "not_configured" || !origin) {
    const response = NextResponse.json(
      { error: { code: "auth_not_configured", message: "Google sign-in is not configured." } },
      { status: 501 },
    );
    applyPrivateNoStore(response.headers);
    return response;
  }

  if (plan.type === "exchange" && supabase && google && transaction) {
    const idToken = await exchangeGoogleCode({
      code: plan.code,
      clientId: google.clientId,
      clientSecret: google.clientSecret,
      redirectUri: googleRedirectUri(origin),
    });
    const { error } = idToken
      ? await supabase.auth.signInWithIdToken({ provider: "google", token: idToken, nonce: transaction.nonce })
      : { error: new Error("missing id token") };
    return finish(origin, error ? plan.failurePath : plan.successPath);
  }

  if (plan.type === "exchange" && supabase && !transaction) {
    const { error } = await supabase.auth.exchangeCodeForSession(plan.code);
    return finish(origin, error ? plan.failurePath : plan.successPath);
  }

  if (plan.type === "exchange") return finish(origin, "/checkout?auth=failed");
  if (plan.type === "redirect") return finish(origin, plan.path);
  return finish(origin, "/checkout?auth=failed");
}

function cookieValue(request: Request): string | undefined {
  const header = request.headers.get("cookie");
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (name === GOOGLE_OAUTH_COOKIE) return decodeURIComponent(rest.join("="));
  }
  return undefined;
}

function finish(origin: string, path: string) {
  const response = NextResponse.redirect(callbackRedirectUrl(origin, path), 303);
  response.cookies.set(GOOGLE_OAUTH_COOKIE, "", {
    httpOnly: true,
    secure: origin.startsWith("https"),
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  applyPrivateNoStore(response.headers);
  return response;
}
