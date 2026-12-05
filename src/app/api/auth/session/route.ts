import { NextResponse, connection } from "next/server";
import { getRequestSession } from "@/services/auth/request-session";

export async function GET(request: Request) {
  await connection();
  const session = await getRequestSession(request);
  return NextResponse.json(session);
}
