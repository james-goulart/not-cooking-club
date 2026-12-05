import type { AnalyticsEvent } from "@/domain";
import {
  ANALYTICS_CONSENT_STORAGE_KEY,
  type AnalyticsConsent,
  clientConfigMode,
  eventInsertId,
  isOpaqueUserId,
  parseAnalyticsConsent,
  sanitizeEvent,
} from "@/features/analytics/policy";

export interface AnalyticsTransport {
  init(config: { key: string; host: string }): Promise<void>;
  capture(name: string, properties: Record<string, unknown>, insertId?: string): void;
  identify(userId: string): Promise<void>;
  reset(): Promise<void>;
  optIn(): Promise<void>;
  optOut(): Promise<void>;
}

export interface AnalyticsStorage {
  get(key: string): string | null;
  set(key: string, value: string): void;
  remove(key: string): void;
}

export interface AnalyticsRuntimeOptions {
  storage: AnalyticsStorage;
  transport: AnalyticsTransport;
  readConfig: () => { key: string; host: string } | null;
  writeConsentCookie?: (value: AnalyticsConsent) => void;
}

const MAX_QUEUE = 20;
const MAX_SEEN = 500;

export function createMemoryStorage(initial?: Record<string, string>): AnalyticsStorage {
  const data = { ...initial };
  return {
    get: (key) => data[key] ?? null,
    set: (key, value) => {
      data[key] = value;
    },
    remove: (key) => {
      delete data[key];
    },
  };
}

export class AnalyticsRuntime {
  private consent: AnalyticsConsent;
  private ready = false;
  private starting: Promise<void> | null = null;
  private tail: Promise<void> = Promise.resolve();
  private pendingUserId: string | null = null;
  private linkedUserId: string | null = null;
  private readonly queue: AnalyticsEvent[] = [];
  private readonly seen = new Set<string>();
  private readonly listeners = new Set<(consent: AnalyticsConsent) => void>();

  constructor(private readonly options: AnalyticsRuntimeOptions) {
    this.consent = parseAnalyticsConsent(this.readStoredConsent());
  }

  getConsent(): AnalyticsConsent {
    return this.consent;
  }

  subscribe(listener: (consent: AnalyticsConsent) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  start(): Promise<void> {
    if (this.ready) return Promise.resolve();
    if (!this.starting) {
      this.starting = this.boot().finally(() => {
        if (!this.ready) this.starting = null;
      });
    }
    return this.starting;
  }

  whenSettled(): Promise<void> {
    return this.start()
      .catch(() => undefined)
      .then(() => this.tail);
  }

  capture(event: AnalyticsEvent): void {
    try {
      const clean = sanitizeEvent(event);
      if (!clean) return;
      if (clean.name === "auth_completed") this.linkUser(clean.properties.userId);
      if (clean.name === "auth_signed_out") {
        if (this.consent === "granted") {
          if (this.ready) this.remember(clean);
          else if (this.queue.length < MAX_QUEUE) {
            this.queue.push(clean);
            void this.start();
          }
        }
        this.pendingUserId = null;
        if (this.ready) this.resetIdentity();
        else this.linkedUserId = null;
        return;
      }
      if (this.consent !== "granted") return;
      if (!this.ready) {
        if (this.queue.length < MAX_QUEUE) this.queue.push(clean);
        void this.start();
        return;
      }
      this.remember(clean);
    } catch {
      /* Analytics must not break the caller. */
    }
  }

  setConsent(next: "granted" | "denied"): void {
    try {
      if (next === "denied") {
        this.consent = "denied";
        this.persist("denied");
        this.queue.length = 0;
        this.pendingUserId = null;
        this.linkedUserId = null;
        if (this.ready) {
          this.chain(async () => {
            await this.options.transport.optOut();
            await this.options.transport.reset();
          });
        }
        this.ready = false;
        this.starting = null;
        this.notify();
        return;
      }
      this.consent = "granted";
      this.persist("granted");
      this.notify();
      void this.start();
    } catch {
      /* ignore */
    }
  }

  resetConsent(): void {
    try {
      this.consent = "unknown";
      this.options.storage.remove(ANALYTICS_CONSENT_STORAGE_KEY);
      this.options.writeConsentCookie?.("unknown");
      this.queue.length = 0;
      this.pendingUserId = null;
      this.linkedUserId = null;
      if (this.ready) {
        this.chain(async () => {
          await this.options.transport.optOut();
          await this.options.transport.reset();
        });
      }
      this.ready = false;
      this.starting = null;
      this.notify();
    } catch {
      /* ignore */
    }
  }

  linkUser(userId: string): void {
    if (!isOpaqueUserId(userId)) return;
    this.pendingUserId = userId;
    if (this.consent !== "granted") return;
    if (!this.ready) {
      void this.start();
      return;
    }
    this.chain(() => this.applyIdentity(userId));
  }

  resetIdentity(): void {
    this.pendingUserId = null;
    this.linkedUserId = null;
    if (!this.ready) return;
    this.chain(async () => {
      await this.options.transport.reset();
      if (this.consent === "granted" && this.ready) await this.options.transport.optIn();
    });
  }

  syncIdentity(userId: string | null): void {
    if (userId) this.linkUser(userId);
    else if (this.linkedUserId) this.resetIdentity();
  }

  private async boot(): Promise<void> {
    const config = this.options.readConfig();
    const mode = clientConfigMode(config);
    if (this.consent !== "granted" || mode === "off" || !config) {
      this.queue.length = 0;
      return;
    }
    try {
      this.options.writeConsentCookie?.("granted");
      await this.options.transport.init({ key: config.key.trim(), host: config.host });
      if (this.consent !== "granted") return;
      await this.options.transport.optIn();
      if (this.consent !== "granted") return;
      this.ready = true;
      const queued = this.queue.splice(0);
      const signedOut = queued.some((event) => event.name === "auth_signed_out");
      if (this.pendingUserId && !signedOut) await this.applyIdentity(this.pendingUserId);
      for (const event of queued) this.remember(event);
      if (signedOut) {
        this.pendingUserId = null;
        this.linkedUserId = null;
        this.chain(async () => {
          await this.options.transport.reset();
          if (this.consent === "granted" && this.ready) await this.options.transport.optIn();
        });
      }
    } catch {
      this.ready = false;
    }
  }

  private async applyIdentity(userId: string): Promise<void> {
    if (!isOpaqueUserId(userId) || this.linkedUserId === userId) return;
    if (this.consent !== "granted" || !this.ready) return;
    if (this.linkedUserId) {
      await this.options.transport.reset();
      if (this.consent !== "granted") return;
      await this.options.transport.optIn();
    }
    if (this.consent !== "granted") return;
    await this.options.transport.identify(userId);
    this.linkedUserId = userId;
  }

  private remember(event: AnalyticsEvent): void {
    const requestId = requestIdFor(event);
    const key = requestId ? `${event.name}:${requestId}` : null;
    if (key) {
      if (this.seen.has(key)) return;
      this.seen.add(key);
      if (this.seen.size > MAX_SEEN) {
        const oldest = this.seen.values().next().value;
        if (oldest) this.seen.delete(oldest);
      }
    }
    const properties = { ...event.properties };
    this.chain(async () => {
      const insertId = requestId ? await eventInsertId(event.name, requestId) : undefined;
      this.options.transport.capture(event.name, properties, insertId);
    });
  }

  private chain(task: () => Promise<void>): void {
    this.tail = this.tail.then(task, task).catch(() => undefined);
  }

  private persist(value: "granted" | "denied"): void {
    this.options.storage.set(ANALYTICS_CONSENT_STORAGE_KEY, value);
    this.options.writeConsentCookie?.(value);
  }

  private readStoredConsent(): string | null {
    try {
      return this.options.storage.get(ANALYTICS_CONSENT_STORAGE_KEY);
    } catch {
      return null;
    }
  }

  private notify(): void {
    for (const listener of this.listeners) {
      try {
        listener(this.consent);
      } catch {
        /* ignore */
      }
    }
  }
}

function requestIdFor(event: AnalyticsEvent): string | null {
  if (event.name === "food_request_submitted" || event.name === "whatsapp_handoff_opened") {
    return event.properties.requestId;
  }
  return null;
}
