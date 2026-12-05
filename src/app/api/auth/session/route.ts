import { NextResponse, connection } from "next/server";
import { applyPrivateNoStore } from "@/services/auth/http";
import { getRequestSession } from "@/services/auth/request-session";

export async function GET(request: Request) {
  await connection();
  const session = await getRequestSession(request);
  const response = NextResponse.json(session);
  applyPrivateNoStore(response.headers);
  return response;
}
