const LISBON = "Europe/Lisbon";

/** First Lisbon calendar day orders are closed (inclusive). */
export const ORDERS_CLOSED_FROM = "2026-12-28";
/** Last Lisbon calendar day orders are closed (inclusive). Reopens the next day. */
export const ORDERS_CLOSED_UNTIL = "2027-01-05";

export const ORDERS_CLOSED_NOTICE_KEY = "ntec.orders-closed.v1";
export const ORDERS_CLOSED_NOTICE_EVENT = "ntec:orders-closed-notice";

function toMillis(now: Date | number | string): number {
  if (typeof now === "number") return now;
  if (typeof now === "string") return Date.parse(now);
  return now.getTime();
}

function lisbonYmd(ms: number): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: LISBON,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(ms));
}

export function areOrdersClosed(now: Date | number | string = Date.now()): boolean {
  const ymd = lisbonYmd(toMillis(now));
  return ymd >= ORDERS_CLOSED_FROM && ymd <= ORDERS_CLOSED_UNTIL;
}

export function isOrdersClosedNoticeDismissed(): boolean {
  if (typeof sessionStorage === "undefined") return true;
  return sessionStorage.getItem(ORDERS_CLOSED_NOTICE_KEY) === "1";
}

export function isOrdersClosedNoticeOpen(): boolean {
  return areOrdersClosed() && !isOrdersClosedNoticeDismissed();
}

export function dismissOrdersClosedNotice(): void {
  sessionStorage.setItem(ORDERS_CLOSED_NOTICE_KEY, "1");
  window.dispatchEvent(new Event(ORDERS_CLOSED_NOTICE_EVENT));
}

export function subscribeOrdersClosedNotice(listener: () => void): () => void {
  window.addEventListener(ORDERS_CLOSED_NOTICE_EVENT, listener);
  return () => window.removeEventListener(ORDERS_CLOSED_NOTICE_EVENT, listener);
}
