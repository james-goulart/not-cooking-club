import { createHash } from "node:crypto";

const IDEMPOTENCY_KEY = /^[A-Za-z0-9._:-]{8,128}$/;
const IDEMPOTENT_REQUEST_ID = /^req_[0-9a-f]{32}$/;

export function isValidIdempotencyKey(value: string): boolean {
  return IDEMPOTENCY_KEY.test(value);
}

export function isIdempotentRequestId(value: string): boolean {
  return IDEMPOTENT_REQUEST_ID.test(value);
}

export function createRequestId(customerId: string, idempotencyKey: string | null): string {
  if (!idempotencyKey) return `req_${crypto.randomUUID()}`;
  const digest = createHash("sha256").update(`${customerId}\0${idempotencyKey}`).digest("hex").slice(0, 32);
  return `req_${digest}`;
}
