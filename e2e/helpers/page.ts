import { expect, type Page } from "@playwright/test";
import type { Cart } from "../../src/domain/cart";
import { CART_STORAGE_KEY } from "../fixtures/seed";
import { ORDERS_CLOSED_NOTICE_KEY } from "../../src/lib/orders-closed";

export async function useDesktop(page: Page) {
  await page.setViewportSize({ width: 1280, height: 900 });
}

export async function skipHolidayNotice(page: Page) {
  await page.addInitScript((key) => {
    sessionStorage.setItem(key, "1");
  }, ORDERS_CLOSED_NOTICE_KEY);
}

export function dishArticle(page: Page, name: string) {
  return page.getByRole("article").filter({
    has: page.getByRole("heading", { name, exact: true }),
  });
}

export function cartLink(page: Page, count: number) {
  return page.getByRole("link", { name: `Cart, ${count}` });
}

export async function installStoredValue(page: Page, key: string, raw: string) {
  await page.addInitScript(
    ({ storageKey, value }) => {
      localStorage.setItem(storageKey, value);
    },
    { storageKey: key, value: raw },
  );
}

export async function installCart(page: Page, cart: Cart) {
  await installStoredValue(page, CART_STORAGE_KEY, JSON.stringify(cart));
}

export async function expectNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(1);
}

export async function expectTapTarget(locator: ReturnType<Page["locator"]>) {
  const box = await locator.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.width).toBeGreaterThanOrEqual(44);
  expect(box!.height).toBeGreaterThanOrEqual(44);
}

export function attachSeriousErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (error) => {
    errors.push(error.message);
  });
  page.on("console", (message) => {
    if (message.type() !== "error") return;
    const text = message.text();
    if (text.includes("favicon.ico")) return;
    if (text.includes("Download the React DevTools")) return;
    if (text.includes("_next/hmr") || text.includes("WebSocket connection")) return;
    errors.push(text);
  });
  return errors;
}

export async function decodedLinkText(page: Page, name: string) {
  const href = await page.getByRole("link", { name }).getAttribute("href");
  expect(href).toBeTruthy();
  const url = new URL(href!);
  return { href, url, text: url.searchParams.get("text") ?? "" };
}
