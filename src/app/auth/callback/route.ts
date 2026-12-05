import { NextResponse } from "next/server";
import { safeInternalPath } from "@/lib/paths";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = safeInternalPath(url.searchParams.get("next"));
  const supabase = await createSupabaseServerClient();

  if (!supabase) {
    return NextResponse.json(
      { error: { code: "auth_not_configured", message: "Google sign-in is not configured." } },
      { status: 501 },
    );
  }

  if (!code) {
    return NextResponse.redirect(new URL("/?auth=missing_code", url.origin));
  }

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    return NextResponse.redirect(new URL("/?auth=failed", url.origin));
  }

  return NextResponse.redirect(new URL(next, url.origin));
}
