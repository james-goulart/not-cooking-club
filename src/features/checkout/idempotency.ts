const STORAGE_KEY = "ntec.checkout.idempotency.v1";

interface StoredKey {
  fingerprint: string;
  key: string;
  consumed: boolean;
}

let memory: StoredKey | null = null;

export interface IdempotencyLine {
  dishId: string;
  quantity: number;
  expectedUnitPriceCents: number;
}

export function requestFingerprint(input: { locale: string; note: string; lines: IdempotencyLine[] }): string {
  const lines = [...input.lines].sort((left, right) => left.dishId.localeCompare(right.dishId));
  return JSON.stringify({ locale: input.locale, note: input.note.trim(), lines });
}

function newKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return `req_${Date.now().toString(16)}_${Math.random().toString(16).slice(2)}`;
}

function read(): StoredKey | null {
  if (typeof window === "undefined") return memory;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return memory;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return memory;
    const record = parsed as Partial<StoredKey>;
    if (typeof record.fingerprint !== "string" || typeof record.key !== "string" || typeof record.consumed !== "boolean") {
      return memory;
    }
    memory = { fingerprint: record.fingerprint, key: record.key, consumed: record.consumed };
    return memory;
  } catch {
    return memory;
  }
}

function write(next: StoredKey): void {
  memory = next;
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // The in-memory key still keeps retries stable for this page load.
  }
}

export function idempotencyKeyFor(fingerprint: string): string {
  const current = read();
  if (current && current.fingerprint === fingerprint && !current.consumed) return current.key;
  const next = { fingerprint, key: newKey(), consumed: false };
  write(next);
  return next.key;
}

export function consumeIdempotencyKey(): void {
  const current = read();
  if (!current || current.consumed) return;
  write({ ...current, consumed: true });
}

export function resetIdempotencyForTests(): void {
  memory = null;
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage failures in tests.
  }
}
