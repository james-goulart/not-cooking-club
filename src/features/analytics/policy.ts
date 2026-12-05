import type { CaptureResult } from "posthog-js";
import type { AnalyticsEvent } from "@/domain";
import { isLocale } from "@/domain";
import { MAX_CART_LINES, MAX_LINE_QUANTITY } from "@/domain";

export const ANALYTICS_CONSENT_STORAGE_KEY = "ntec.analytics.consent.v1";
export const ANALYTICS_CONSENT_COOKIE = "ntec.analytics.consent";
export const ANALYTICS_DEBUG_KEY = "debug";
export const ANALYTICS_CONSENT_MAX_AGE_SECONDS = 60 * 60 * 24 * 180;

export type AnalyticsConsent = "unknown" | "granted" | "denied";

const OPAQUE_ID = /^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/;
const BLOCKED_DOLLAR_EVENT = "$identify";
const URL_PROPERTY_KEYS = [
  "$current_url",
  "$pathname",
  "$referrer",
  "$referring_domain",
  "$host",
  "$initial_current_url",
  "$initial_referrer",
  "$initial_pathname",
  "$initial_host",
];
const SENSITIVE_KEY =
  /(email|e-mail|phone|e164|whatsapp|note|token|password|search|query|message|instruction|avatar|address|display.?name|full.?name|first.?name|last.?name)/i;
const MAX_CENTS = 50_000_000;
const MAX_DISH_COUNT = 1_000;
const MAX_PATH_LENGTH = 200;

export function parseAnalyticsConsent(value: string | null | undefined): AnalyticsConsent {
  if (value === "granted" || value === "denied") return value;
  return "unknown";
}

export function isOpaqueUserId(value: string): boolean {
  if (!OPAQUE_ID.test(value)) return false;
  if (value.includes("@")) return false;
  if (/^\d{6,}$/.test(value)) return false;
  return true;
}

export function isAllowedAnalyticsHost(host: string): boolean {
  try {
    const url = new URL(host);
    if (url.username || url.password || url.search || url.hash) return false;
    if (url.protocol !== "https:") return false;
    if (url.port) return false;
    if (url.pathname !== "/" && url.pathname !== "") return false;
    const name = url.hostname.toLowerCase();
    return name === "posthog.com" || name.endsWith(".posthog.com");
  } catch {
    return false;
  }
}

export type AnalyticsConfigMode = "off" | "debug" | "posthog";

export function clientConfigMode(config: { key: string; host: string } | null): AnalyticsConfigMode {
  if (!config) return "off";
  const key = config.key.trim();
  if (!key) return "off";
  if (key === ANALYTICS_DEBUG_KEY) return "debug";
  if (!isAllowedAnalyticsHost(config.host)) return "off";
  return "posthog";
}

export function isDeliverableServerConfig(config: { key: string; host: string } | null): boolean {
  return clientConfigMode(config) === "posthog";
}

export function sanitizeRedirectPath(value: string): string | null {
  const path = value.split(/[?#]/)[0] ?? "";
  if (!path || path.length > MAX_PATH_LENGTH) return null;
  if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\") || path.includes("://")) return null;
  if (path.includes("@")) return null;
  return path;
}

export function opaqueUserIdFromSession(body: unknown): string | null {
  if (!body || typeof body !== "object") return null;
  const record = body as { status?: unknown; user?: { id?: unknown } };
  if (record.status !== "authenticated") return null;
  const id = record.user?.id;
  if (typeof id !== "string" || !isOpaqueUserId(id)) return null;
  return id;
}

export function consentCookie(value: AnalyticsConsent, secure: boolean): string {
  const secureAttr = secure ? "; Secure" : "";
  if (value === "unknown") {
    return `${ANALYTICS_CONSENT_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax${secureAttr}`;
  }
  return `${ANALYTICS_CONSENT_COOKIE}=${value}; Path=/; Max-Age=${ANALYTICS_CONSENT_MAX_AGE_SECONDS}; SameSite=Lax${secureAttr}`;
}

function isCount(value: number, min: number, max: number): boolean {
  return Number.isSafeInteger(value) && value >= min && value <= max;
}

function isCents(value: number): boolean {
  return isCount(value, 0, MAX_CENTS);
}

function isId(value: string): boolean {
  return isOpaqueUserId(value);
}

export function sanitizeEvent(event: AnalyticsEvent): AnalyticsEvent | null {
  switch (event.name) {
    case "catalogue_viewed": {
      const { locale, dishCount } = event.properties;
      if (!isLocale(locale) || !isCount(dishCount, 0, MAX_DISH_COUNT)) return null;
      return { name: event.name, properties: { locale, dishCount } };
    }
    case "dish_viewed": {
      const { locale, dishId, cookId } = event.properties;
      if (!isLocale(locale) || !isId(dishId) || !isId(cookId)) return null;
      return { name: event.name, properties: { locale, dishId, cookId } };
    }
    case "cook_profile_viewed": {
      const { locale, cookId } = event.properties;
      if (!isLocale(locale) || !isId(cookId)) return null;
      return { name: event.name, properties: { locale, cookId } };
    }
    case "dish_add_attempted": {
      const { dishId, cookId, quantity, result } = event.properties;
      if (!isId(dishId) || !isId(cookId) || !isCount(quantity, 1, MAX_LINE_QUANTITY)) return null;
      if (
        result !== "added" &&
        result !== "unavailable" &&
        result !== "cart_full" &&
        result !== "confirmation_required"
      ) {
        return null;
      }
      return { name: event.name, properties: { dishId, cookId, quantity, result } };
    }
    case "cart_cook_replace_confirmed": {
      const { previousCookId, nextCookId } = event.properties;
      if (!isId(previousCookId) || !isId(nextCookId)) return null;
      return { name: event.name, properties: { previousCookId, nextCookId } };
    }
    case "cart_cook_replace_cancelled": {
      const { currentCookId, incomingCookId } = event.properties;
      if (!isId(currentCookId) || !isId(incomingCookId)) return null;
      return { name: event.name, properties: { currentCookId, incomingCookId } };
    }
    case "cart_viewed": {
      const { locale, cookId, lineCount, totalCents } = event.properties;
      if (!isLocale(locale) || !isCents(totalCents) || !isCount(lineCount, 0, MAX_CART_LINES)) return null;
      if (cookId !== null && !isId(cookId)) return null;
      return { name: event.name, properties: { locale, cookId, lineCount, totalCents } };
    }
    case "checkout_started": {
      const { locale, cookId, lineCount, totalCents } = event.properties;
      if (!isLocale(locale) || !isId(cookId) || !isCents(totalCents) || !isCount(lineCount, 0, MAX_CART_LINES)) {
        return null;
      }
      return { name: event.name, properties: { locale, cookId, lineCount, totalCents } };
    }
    case "auth_google_started": {
      const redirectPath = sanitizeRedirectPath(event.properties.redirectPath);
      if (!redirectPath) return null;
      return { name: event.name, properties: { redirectPath } };
    }
    case "auth_completed": {
      const { userId } = event.properties;
      if (!isOpaqueUserId(userId)) return null;
      return { name: event.name, properties: { userId } };
    }
    case "auth_signed_out":
      return { name: event.name, properties: {} };
    case "food_request_submitted": {
      const { requestId, cookId, totalCents, lineCount, locale } = event.properties;
      if (!isId(requestId) || !isId(cookId) || !isLocale(locale)) return null;
      if (!isCents(totalCents) || !isCount(lineCount, 1, MAX_CART_LINES)) return null;
      return { name: event.name, properties: { requestId, cookId, totalCents, lineCount, locale } };
    }
    case "whatsapp_handoff_opened": {
      const { requestId, cookId } = event.properties;
      if (!isId(requestId) || !isId(cookId)) return null;
      return { name: event.name, properties: { requestId, cookId } };
    }
    default: {
      const unreachable: never = event;
      return unreachable;
    }
  }
}

export async function eventInsertId(eventName: string, requestId: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(`ntec:${eventName}:${requestId}`),
  );
  const bytes = new Uint8Array(digest).slice(0, 16);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function containsPersonalData(value: string): boolean {
  if (value.includes("@")) return true;
  if (/wa\.me|whatsapp|api_key|access_token|refresh_token/i.test(value)) return true;
  if (/^\+?[0-9][0-9\s()-]{7,}$/.test(value)) return true;
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(value)) return true;
  if (/[?#].*(token|code|key|phone|email)=/i.test(value)) return true;
  return false;
}

function scrubProperties(record: Record<string, unknown> | undefined): void {
  if (!record) return;
  for (const key of Object.keys(record)) {
    if (URL_PROPERTY_KEYS.includes(key) || SENSITIVE_KEY.test(key)) {
      delete record[key];
      continue;
    }
    const value = record[key];
    if (typeof value === "string" && containsPersonalData(value)) delete record[key];
  }
}

export function redactCapture(capture: CaptureResult): CaptureResult | null {
  if (capture.event.startsWith("$") && capture.event !== BLOCKED_DOLLAR_EVENT) return null;
  scrubProperties(capture.properties);
  scrubProperties(capture.$set);
  scrubProperties(capture.$set_once);
  return capture;
}

export function postHogPrivacyOptions(host: string) {
  return {
    api_host: host,
    autocapture: false,
    capture_pageview: false,
    capture_pageleave: false,
    disable_session_recording: true,
    disable_surveys: true,
    disable_surveys_automatic_display: true,
    capture_exceptions: false,
    capture_dead_clicks: false,
    capture_heatmaps: false,
    capture_performance: false,
    rageclick: false,
    disable_scroll_properties: true,
    save_referrer: false,
    save_campaign_params: false,
    person_profiles: "identified_only" as const,
    persistence: "localStorage" as const,
    opt_out_capturing_by_default: true,
    opt_out_persistence_by_default: true,
    respect_dnt: true,
    mask_all_text: true,
    mask_all_element_attributes: true,
    mask_personal_data_properties: true,
    custom_personal_data_properties: ["email", "phone", "token", "note", "name"],
    advanced_disable_flags: true,
    advanced_disable_feature_flags: true,
    advanced_disable_feature_flags_on_first_load: true,
    disable_external_dependency_loading: true,
    enable_recording_console_log: false,
    ip: false,
    property_denylist: [
      "email",
      "phone",
      "note",
      "$ip",
      "$current_url",
      "$pathname",
      "$referrer",
      "$referring_domain",
      "$host",
    ],
    before_send: redactCapture,
  };
}
