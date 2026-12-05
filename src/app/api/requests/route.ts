import { NextResponse } from "next/server";
import { getCookContactLookup } from "@/data/supabase/cook-contacts.server";
import { captureServerEvent } from "@/services/analytics/server";
import { getRequestSession } from "@/services/auth/request-session";
import { getCatalogueAdapter } from "@/services/catalogue";
import { createFoodRequest } from "@/services/checkout/create-food-request";
import { createRequestId, isValidIdempotencyKey } from "@/services/checkout/request-id";
import { getFoodRequestStore } from "@/services/checkout/store";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: { code: "validation", message: "Request body must be JSON." } },
      { status: 400 },
    );
  }

  const session = await getRequestSession(request);
  const idempotencyHeader = request.headers.get("idempotency-key");
  const idempotencyKey = idempotencyHeader?.trim() ?? null;
  if (session.user && idempotencyKey !== null && !isValidIdempotencyKey(idempotencyKey)) {
    return NextResponse.json(
      { error: { code: "validation", message: "The idempotency key is invalid." } },
      { status: 400 },
    );
  }

  const result = await createFoodRequest(
    { body, customer: session.user },
    {
      catalogue: getCatalogueAdapter(),
      contacts: getCookContactLookup(),
      store: getFoodRequestStore(),
      now: () => new Date().toISOString(),
      createId: () => createRequestId(session.user?.id ?? "anonymous", idempotencyKey),
    },
  );

  if (result.ok && session.user) {
    await captureServerEvent(session.user.id, {
      name: "food_request_submitted",
      properties: {
        requestId: result.body.requestId,
        cookId: result.body.cookId,
        totalCents: result.body.totalCents,
        lineCount: result.body.lines.length,
        locale: result.body.locale,
      },
    }).catch(() => undefined);
  }

  return NextResponse.json(result.body, { status: result.status });
}
