import { SeverityNumber } from "@opentelemetry/api-logs";
import { OTLPLogExporter } from "@opentelemetry/exporter-logs-otlp-http";
import { resourceFromAttributes } from "@opentelemetry/resources";
import { BatchLogRecordProcessor, LoggerProvider } from "@opentelemetry/sdk-logs";

const key = process.env.NEXT_PUBLIC_POSTHOG_KEY?.trim();
const host = process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim();

function warnMissingConfiguration(variable: "NEXT_PUBLIC_POSTHOG_KEY" | "NEXT_PUBLIC_POSTHOG_HOST") {
  if (process.env.NODE_ENV !== "production") {
    console.warn(
      `${variable} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${variable} is configured`,
    );
  }
}

let loggerProvider: LoggerProvider | null = null;

if (!key) {
  warnMissingConfiguration("NEXT_PUBLIC_POSTHOG_KEY");
} else if (!host) {
  warnMissingConfiguration("NEXT_PUBLIC_POSTHOG_HOST");
} else {
  loggerProvider = new LoggerProvider({
    resource: resourceFromAttributes({ "service.name": "not-cooking-club" }),
    processors: [
      new BatchLogRecordProcessor({
        exporter: new OTLPLogExporter({
          url: new URL("/i/v1/logs", host).toString(),
          headers: {
            Authorization: `Bearer ${key}`,
            "Content-Type": "application/json",
          },
        }),
      }),
    ],
  });
}

const logger = loggerProvider?.getLogger("posthog-log-exporter");

export function logFoodRequestAccepted(lineCount: number) {
  logger?.emit({
    body: "food_request_accepted",
    severityNumber: SeverityNumber.INFO,
    attributes: { route: "/api/requests", status_code: 201, line_count: lineCount },
  });
}

export function logAuthSessionEstablished() {
  logger?.emit({
    body: "auth_session_established",
    severityNumber: SeverityNumber.INFO,
    attributes: { route: "/auth/callback", provider: "google" },
  });
}

export async function flushPostHogLogs() {
  await loggerProvider?.forceFlush().catch(() => undefined);
}

export function register() {
  // The dedicated logger above intentionally does not replace the application's global logger provider.
}
