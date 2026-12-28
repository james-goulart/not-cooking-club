import type {
  AuthUser,
  CatalogueAdapter,
  CookContactLookup,
  CreateFoodRequestResult,
  FoodRequestSnapshot,
  FoodRequestStore,
  PriceChange,
} from "@/domain";
import {
  checkoutFailure,
  createFoodRequestBodySchema,
  lineTotalCents,
  snapshotToResponse,
} from "@/domain";
import { areOrdersClosed } from "@/lib/orders-closed";
import { CheckoutCommitError } from "@/services/checkout/commit-error";
import { buildWhatsAppMessage, buildWhatsAppUrl } from "@/services/checkout/whatsapp";

export interface CreateFoodRequestDependencies {
  catalogue: CatalogueAdapter;
  contacts: CookContactLookup;
  store: FoodRequestStore;
  now: () => string;
  createId: () => string;
}

export async function createFoodRequest(
  input: { body: unknown; customer: AuthUser | null },
  deps: CreateFoodRequestDependencies,
): Promise<CreateFoodRequestResult> {
  const parsed = createFoodRequestBodySchema.safeParse(input.body);
  if (!parsed.success) {
    return checkoutFailure("validation", "The request body is invalid.");
  }

  const dishIds = parsed.data.lines.map((line) => line.dishId);
  if (new Set(dishIds).size !== dishIds.length) {
    return checkoutFailure("validation", "Each dish can only appear once.");
  }

  if (!input.customer) {
    return checkoutFailure("unauthenticated", "Sign in with Google before sending a request.");
  }

  if (areOrdersClosed(deps.now())) {
    return checkoutFailure("orders_closed", "Orders are closed until 5 January 2027.");
  }

  const resolved = await Promise.all(
    parsed.data.lines.map(async (line) => ({
      line,
      dish: await deps.catalogue.getDish(line.dishId),
    })),
  );

  const unavailable = resolved
    .filter((item) => !item.dish || !item.dish.available)
    .map((item) => item.line.dishId);
  if (unavailable.length > 0) {
    return checkoutFailure("unavailable", "Some dishes are no longer available.", {
      dishIds: unavailable,
    });
  }

  const dishes = resolved.map((item) => {
    if (!item.dish) throw new Error("Unavailable dishes are handled above.");
    return { line: item.line, dish: item.dish };
  });

  const cookIds = new Set(dishes.map((item) => item.dish.cookId));
  if (cookIds.size !== 1) {
    return checkoutFailure("mixed_cooks", "A request can only include dishes from one chef.");
  }

  const cookId = dishes[0]?.dish.cookId;
  if (!cookId) return checkoutFailure("validation", "The request body is invalid.");

  const cook = await deps.catalogue.getCook(cookId);
  if (!cook?.active) {
    return checkoutFailure("unavailable", "This chef is not accepting requests.", {
      dishIds: dishes.map((item) => item.dish.id),
    });
  }

  const priceChanges: PriceChange[] = dishes
    .filter((item) => item.line.expectedUnitPriceCents !== item.dish.priceCents)
    .map((item) => ({
      dishId: item.dish.id,
      expectedUnitPriceCents: item.line.expectedUnitPriceCents,
      currentUnitPriceCents: item.dish.priceCents,
    }));
  if (priceChanges.length > 0) {
    return checkoutFailure("price_changed", "Some prices changed. Review the cart and try again.", {
      priceChanges,
    });
  }

  const contact = await deps.contacts.getContact(cookId);
  if (!contact) {
    return checkoutFailure("cook_unreachable", "This chef cannot receive WhatsApp requests.");
  }

  const lines = dishes.map((item) => ({
    dishId: item.dish.id,
    quantity: item.line.quantity,
    unitPriceCents: item.dish.priceCents,
    lineTotalCents: lineTotalCents(item.dish.priceCents, item.line.quantity),
    name: item.dish.name,
  }));
  const totalCents = lines.reduce((sum, line) => sum + line.lineTotalCents, 0);
  const note = parsed.data.note?.trim() ? parsed.data.note.trim() : null;
  const snapshotBase = {
    id: deps.createId(),
    locale: parsed.data.locale,
    note,
    totalCents,
    lines,
  };
  const customerName = input.customer.displayName?.trim() || input.customer.email;
  const message = buildWhatsAppMessage({
    ...snapshotBase,
    cookName: cook.displayName,
    customerName,
  });
  const snapshot: FoodRequestSnapshot = {
    ...snapshotBase,
    customerId: input.customer.id,
    cookId,
    currency: "EUR",
    status: "submitted",
    createdAt: deps.now(),
    whatsappUrl: buildWhatsAppUrl(contact.whatsappE164, message),
  };

  try {
    await deps.store.save(snapshot);
  } catch (error) {
    if (error instanceof CheckoutCommitError) {
      return checkoutFailure(error.code, error.message, error.details);
    }
    return checkoutFailure("persistence_unavailable", "The request could not be saved.");
  }

  return { ok: true, status: 201, body: snapshotToResponse(snapshot) };
}
