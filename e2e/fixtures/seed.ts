import { DEV_AUTH_HEADER, DEV_AUTH_HEADER_VALUE, DEV_AUTH_USER } from "../../src/domain/auth";
import { CART_STORAGE_KEY } from "../../src/domain/limits";
import { MOCK_COOKS } from "../../src/data/mock/cooks";
import { MOCK_DISHES } from "../../src/data/mock/dishes";

/** Mirrors the server-only mock contacts. Not imported from that file. */
export const SEED_WHATSAPP_E164: Record<string, string> = {
  vita: "+351910000001",
  keer: "+351910000002",
  cook_nonno: "+351966524280",
  anna: "+351910000004",
};

export const stubHeaders = {
  [DEV_AUTH_HEADER]: DEV_AUTH_HEADER_VALUE,
} as const;

export { CART_STORAGE_KEY, DEV_AUTH_USER, MOCK_COOKS, MOCK_DISHES };

export function dishById(id: string) {
  const dish = MOCK_DISHES.find((item) => item.id === id);
  if (!dish) throw new Error(`Missing seed dish ${id}`);
  return dish;
}

export function cookById(id: string) {
  const cook = MOCK_COOKS.find((item) => item.id === id);
  if (!cook) throw new Error(`Missing seed cook ${id}`);
  return cook;
}
