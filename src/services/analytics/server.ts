import "server-only";
import { after } from "next/server";
import { cookies } from "next/headers";
import type { AnalyticsEvent } from "@/domain";
import {
  ANALYTICS_CONSENT_COOKIE,
  type AnalyticsConsent,
  parseAnalyticsConsent,
} from "@/features/analytics/policy";
import { getPostHogPublicConfig } from "@/lib/env.public";
import { deliverServerEvent } from "@/services/analytics/deliver";

const seenRequestIds = new Set<string>();

async function readRequestConsent(): Promise<AnalyticsConsent> {
  try {
    const jar = await cookies();
    return parseAnalyticsConsent(jar.get(ANALYTICS_CONSENT_COOKIE)?.value);
  } catch {
    return "unknown";
  }
}

export async function captureServerEvent(
  distinctId: string,
  event: AnalyticsEvent,
  options?: { consent?: AnalyticsConsent },
): Promise<void> {
  try {
    const consent = options?.consent ?? (await readRequestConsent());
    const send = () =>
      deliverServerEvent({
        distinctId,
        event,
        consent,
        config: getPostHogPublicConfig(),
        seen: seenRequestIds,
      }).then(
        () => undefined,
        () => undefined,
      );
    try {
      after(() => send());
    } catch {
      await send();
    }
  } catch {
    /* A failed analytics call must not fail the food request. */
  }
}
