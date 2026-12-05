import { DEFAULT_LOCALE, isLocale, LOCALE_STORAGE_KEY, type Locale } from "@/domain";

const CHANGE_EVENT = "ntec-locale-change";

let snapshot: Locale = DEFAULT_LOCALE;
let hydrated = false;

function ensureClientSnapshot(): Locale {
  if (!hydrated) {
    const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    snapshot = stored && isLocale(stored) ? stored : DEFAULT_LOCALE;
    hydrated = true;
  }
  return snapshot;
}

export function subscribeLocale(onStoreChange: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, onStoreChange);
  return () => window.removeEventListener(CHANGE_EVENT, onStoreChange);
}

export function getLocaleSnapshot(): Locale {
  return ensureClientSnapshot();
}

export function getServerLocaleSnapshot(): Locale {
  return DEFAULT_LOCALE;
}

export function commitLocale(next: Locale): void {
  snapshot = next;
  hydrated = true;
  window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
  document.documentElement.lang = next;
  window.dispatchEvent(new Event(CHANGE_EVENT));
}
