import { safeReturnPath } from "@/services/auth/return-path";

export const GOOGLE_OAUTH_COOKIE = "ncc_oauth";
const GOOGLE_AUTHORIZE = "https://accounts.google.com/o/oauth2/v2/auth";
const GOOGLE_TOKEN = "https://oauth2.googleapis.com/token";

export interface GoogleOAuthEnv {
  clientId: string;
  clientSecret: string;
}

export interface OAuthTransaction {
  state: string;
  nonce: string;
  next: string;
}

export function getGoogleOAuthEnv(): GoogleOAuthEnv | null {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim() ?? "";
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim() ?? "";
  if (!clientId || !clientSecret) return null;
  return { clientId, clientSecret };
}

export function oauthOrigin(
  requestUrl: string,
  forwardedHost: string | null,
  forwardedProto: string | null,
): string | null {
  let url: URL;
  try {
    url = new URL(requestUrl);
  } catch {
    return null;
  }
  const host = firstHeader(forwardedHost) || url.host;
  const proto = firstHeader(forwardedProto) || url.protocol.replace(":", "");
  if (!isAllowedOrigin(proto, host)) return null;
  return `${proto}://${host}`;
}

export function googleRedirectUri(origin: string): string {
  return `${origin}/auth/callback`;
}

export function createOAuthTransaction(next: string, random: () => string = randomHex): OAuthTransaction {
  return {
    state: random(),
    nonce: random(),
    next: safeReturnPath(next),
  };
}

export function encodeOAuthCookie(transaction: OAuthTransaction): string {
  return bytesToBase64Url(new TextEncoder().encode(JSON.stringify(transaction)));
}

export function readOAuthTransaction(cookieValue: string | undefined, state: string | null): OAuthTransaction | null {
  if (!cookieValue || !state) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(new TextDecoder().decode(base64UrlToBytes(cookieValue)));
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== "object") return null;
  const record = parsed as Partial<OAuthTransaction>;
  if (record.state !== state || !isHex(record.state) || !isHex(record.nonce)) return null;
  if (typeof record.next !== "string") return null;
  const next = safeReturnPath(record.next);
  if (next !== record.next) return null;
  return { state: record.state, nonce: record.nonce, next };
}

export async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function googleAuthorizeUrl(input: {
  clientId: string;
  redirectUri: string;
  state: string;
  nonceHash: string;
}): string {
  const url = new URL(GOOGLE_AUTHORIZE);
  url.searchParams.set("client_id", input.clientId);
  url.searchParams.set("redirect_uri", input.redirectUri);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "openid email profile");
  url.searchParams.set("prompt", "select_account");
  url.searchParams.set("state", input.state);
  url.searchParams.set("nonce", input.nonceHash);
  return url.toString();
}

export async function exchangeGoogleCode(input: {
  code: string;
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  fetchImpl?: typeof fetch;
}): Promise<string | null> {
  const body = new URLSearchParams({
    code: input.code,
    client_id: input.clientId,
    client_secret: input.clientSecret,
    redirect_uri: input.redirectUri,
    grant_type: "authorization_code",
  });
  const response = await (input.fetchImpl ?? fetch)(GOOGLE_TOKEN, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  if (!response.ok) return null;
  const payload: unknown = await response.json();
  if (!payload || typeof payload !== "object") return null;
  const idToken = (payload as { id_token?: unknown }).id_token;
  return typeof idToken === "string" && idToken.length > 0 ? idToken : null;
}

function firstHeader(value: string | null): string {
  return value?.split(",")[0]?.trim().toLowerCase() ?? "";
}

function isAllowedOrigin(proto: string, host: string): boolean {
  const normalized = host.toLowerCase();
  if (normalized === "notcookingclub.com" || normalized === "www.notcookingclub.com") return proto === "https";
  if (normalized === "localhost" || normalized.startsWith("localhost:")) return proto === "http";
  if (normalized === "127.0.0.1" || normalized.startsWith("127.0.0.1:")) return proto === "http";
  return false;
}

function randomHex(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function isHex(value: unknown): value is string {
  return typeof value === "string" && /^[0-9a-f]{32}$/.test(value);
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

function base64UrlToBytes(value: string): Uint8Array {
  const padded = value.replaceAll("-", "+").replaceAll("_", "/") + "=".repeat((4 - (value.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes;
}
