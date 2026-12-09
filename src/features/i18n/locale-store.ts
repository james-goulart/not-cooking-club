import { LOCALE_STORAGE_KEY, type Locale } from "@/domain";

const CHANGE_EVENT = "ntec-locale-change";

let snapshot: Locale = "en";
let hydrated = false;

function ensureClientSnapshot(): Locale {
  if (!hydrated) {
    snapshot = "en";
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
  return "en";
}

export function commitLocale(next: Locale): void {
  snapshot = next;
  hydrated = true;
  window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
  document.documentElement.lang = next;
  window.dispatchEvent(new Event(CHANGE_EVENT));
}
