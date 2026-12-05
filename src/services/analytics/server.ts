import "server-only";
import { PostHog } from "posthog-node";
import type { AnalyticsEvent } from "@/domain";
import { getPostHogPublicConfig } from "@/lib/env.public";

let client: PostHog | null | undefined;

function getClient(): PostHog | null {
  if (client !== undefined) return client;
  const config = getPostHogPublicConfig();
  client = config ? new PostHog(config.key, { host: config.host }) : null;
  return client;
}

export async function captureServerEvent(distinctId: string, event: AnalyticsEvent): Promise<void> {
  const posthog = getClient();
  if (!posthog) return;
  posthog.capture({
    distinctId,
    event: event.name,
    properties: event.properties,
  });
  await posthog.flush();
}
