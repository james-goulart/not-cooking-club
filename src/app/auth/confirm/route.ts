import { NextResponse } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { magicLinkDestination, publicRedirectOrigin } from "@/services/auth/magic-link";

const OTP_TYPES = new Set<EmailOtpType>(["magiclink", "signup", "email"]);

export async function GET(request: Request): Promise<NextResponse> {
  const url = new URL(request.url);
  const tokenHash = url.searchParams.get("token_hash");
  const code = url.searchParams.get("code");
  const rawType = url.searchParams.get("type");
  const type = rawType && OTP_TYPES.has(rawType as EmailOtpType) ? (rawType as EmailOtpType) : null;
  const next = url.searchParams.get("next");
  const cart = url.searchParams.get("cart");
  const origin = publicRedirectOrigin(request.url, request.headers);
  const failed = new URL(magicLinkDestination(next, cart, "failed"), origin);
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.redirect(failed);

  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    if (error) return NextResponse.redirect(failed);
    return NextResponse.redirect(new URL(magicLinkDestination(next, cart), origin));
  }

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) return NextResponse.redirect(failed);
    return NextResponse.redirect(new URL(magicLinkDestination(next, cart), origin));
  }

  return NextResponse.redirect(failed);
}
