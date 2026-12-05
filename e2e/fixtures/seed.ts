import { DEV_AUTH_HEADER, DEV_AUTH_HEADER_VALUE, DEV_AUTH_USER } from "../../src/domain/auth";
import { CART_STORAGE_KEY } from "../../src/domain/limits";
import { MOCK_COOKS } from "../../src/data/mock/cooks";
import { MOCK_DISHES } from "../../src/data/mock/dishes";

/** Fictional seed numbers. Mirrors the server-only mock; not imported from it. */
export const SEED_WHATSAPP_E164: Record<string, string> = {
  cook_marta: "+351910000001",
  cook_kenji: "+351910000002",
  cook_aisha: "+351910000003",
  cook_rui: "+351910000004",
  cook_ines: "+351910000005",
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
