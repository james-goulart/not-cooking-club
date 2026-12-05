import { NextResponse, connection } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { applyPrivateNoStore } from "@/services/auth/http";
import { callbackRedirectUrl, planOAuthCallback } from "@/services/auth/oauth-callback";

export async function GET(request: Request) {
  await connection();
  const url = new URL(request.url);
  const supabase = await createSupabaseServerClient();
  const plan = planOAuthCallback({
    configured: Boolean(supabase),
    code: url.searchParams.get("code"),
    error: url.searchParams.get("error"),
    next: url.searchParams.get("next"),
  });

  if (plan.type === "not_configured") {
    const response = NextResponse.json(
      { error: { code: "auth_not_configured", message: "Google sign-in is not configured." } },
      { status: 501 },
    );
    applyPrivateNoStore(response.headers);
    return response;
  }

  if (plan.type === "exchange" && supabase) {
    const { error } = await supabase.auth.exchangeCodeForSession(plan.code);
    return redirectTo(url.origin, error ? plan.failurePath : plan.successPath);
  }

  if (plan.type === "redirect") return redirectTo(url.origin, plan.path);
  return redirectTo(url.origin, "/checkout?auth=failed");
}

function redirectTo(origin: string, path: string) {
  const response = NextResponse.redirect(callbackRedirectUrl(origin, path), 303);
  applyPrivateNoStore(response.headers);
  return response;
}
