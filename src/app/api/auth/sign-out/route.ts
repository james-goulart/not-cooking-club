import { NextResponse, connection } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { applyPrivateNoStore } from "@/services/auth/http";

export async function POST() {
  await connection();
  const supabase = await createSupabaseServerClient();
  if (supabase) {
    const { error } = await supabase.auth.signOut();
    if (error) await supabase.auth.signOut({ scope: "local" }).catch(() => undefined);
  }

  const response = NextResponse.json({ status: "anonymous", user: null });
  applyPrivateNoStore(response.headers);
  return response;
}
