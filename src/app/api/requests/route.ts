import { after, NextResponse } from "next/server";
import { createFoodRequest } from "@/services/checkout/create-food-request";
import { getFoodRequestStore } from "@/services/checkout/store";
import { getCatalogueAdapter } from "@/services/catalogue";
import { mockCookContacts } from "@/data/mock/cook-contacts.server";
import { getRequestSession } from "@/services/auth/request-session";
import { captureServerEvent } from "@/services/analytics/server";
import { flushPostHogLogs, logFoodRequestAccepted } from "../../../../instrumentation";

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
  const result = await createFoodRequest(
    { body, customer: session.user },
    {
      catalogue: getCatalogueAdapter(),
      contacts: mockCookContacts,
      store: getFoodRequestStore(),
      now: () => new Date().toISOString(),
      createId: () => `req_${crypto.randomUUID()}`,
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

    logFoodRequestAccepted(result.body.lines.length);
    after(flushPostHogLogs);
  }

  return NextResponse.json(result.body, { status: result.status });
}
