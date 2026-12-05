import type { AnalyticsEvent } from "@/domain";
import {
  type AnalyticsConsent,
  eventInsertId,
  isDeliverableServerConfig,
  isOpaqueUserId,
  sanitizeEvent,
} from "@/features/analytics/policy";

export type DeliveryStatus = "sent" | "dropped" | "failed";

const MAX_SEEN = 500;
const defaultSeen = new Set<string>();

export async function deliverServerEvent(input: {
  distinctId: string;
  event: AnalyticsEvent;
  consent: AnalyticsConsent;
  config: { key: string; host: string } | null;
  seen?: Set<string>;
  fetchImpl?: typeof fetch;
  now?: () => string;
}): Promise<DeliveryStatus> {
  const seen = input.seen ?? defaultSeen;
  const pendingKey = pendingKeyFor(input.event);
  let reserved = false;
  try {
    if (input.consent !== "granted") return "dropped";
    if (!isDeliverableServerConfig(input.config) || !input.config) return "dropped";
    if (!isOpaqueUserId(input.distinctId)) return "dropped";
    const clean = sanitizeEvent(input.event);
    if (!clean) return "dropped";
    if (pendingKey) {
      if (seen.has(doneKey(pendingKey)) || seen.has(pendingKey)) return "dropped";
      seen.add(pendingKey);
      reserved = true;
    }
    const requestId =
      clean.name === "food_request_submitted" || clean.name === "whatsapp_handoff_opened"
        ? clean.properties.requestId
        : null;
    const insertId = requestId ? await eventInsertId(clean.name, requestId) : crypto.randomUUID();
    const endpoint = new URL("/capture/", input.config.host);
    const fetchImpl = input.fetchImpl ?? fetch;
    const response = await fetchImpl(endpoint, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        api_key: input.config.key.trim(),
        event: clean.name,
        distinct_id: input.distinctId,
        timestamp: (input.now ?? (() => new Date().toISOString()))(),
        uuid: insertId,
        properties: {
          ...clean.properties,
          distinct_id: input.distinctId,
          $insert_id: insertId,
        },
      }),
      signal: AbortSignal.timeout(2000),
      cache: "no-store",
    });
    if (!response.ok) {
      release(seen, pendingKey, reserved);
      return "failed";
    }
    if (pendingKey) {
      seen.delete(pendingKey);
      seen.add(doneKey(pendingKey));
      trim(seen);
    }
    return "sent";
  } catch {
    release(seen, pendingKey, reserved);
    return "failed";
  }
}

function pendingKeyFor(event: AnalyticsEvent): string | null {
  if (event.name === "food_request_submitted") return `pending:${event.name}:${event.properties.requestId}`;
  return null;
}

function doneKey(pendingKey: string): string {
  return pendingKey.replace(/^pending:/, "done:");
}

function release(seen: Set<string>, pendingKey: string | null, reserved: boolean): void {
  if (reserved && pendingKey) seen.delete(pendingKey);
}

function trim(seen: Set<string>): void {
  while (seen.size > MAX_SEEN) {
    const oldest = seen.values().next().value;
    if (!oldest) return;
    seen.delete(oldest);
  }
}
