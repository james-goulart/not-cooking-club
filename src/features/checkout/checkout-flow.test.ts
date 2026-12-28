// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { AuthNotConfiguredError, type CartLine } from "@/domain";
import { CheckoutForm } from "@/features/checkout/checkout-form";
import { resetIdempotencyForTests } from "@/features/checkout/idempotency";

const line: CartLine = {
  dishId: "dish_01",
  cookId: "cook_marta",
  quantity: 2,
  name: { pt: "Caldo verde", en: "Kale soup" },
  unitPriceCents: 750,
};

const auth = {
  status: "authenticated" as "authenticated" | "anonymous" | "loading",
  userId: "usr_a",
};

const cartActions = {
  clear: vi.fn(),
  addDish: vi.fn(() => ({ status: "added" as const })),
  removeDish: vi.fn(),
};

const signIn = vi.fn();

vi.mock("@/features/auth", () => ({
  useAuth: () => ({
    state:
      auth.status === "authenticated"
        ? {
            status: "authenticated" as const,
            user: { id: auth.userId, email: "a@example.com", displayName: "A", avatarUrl: null },
          }
        : { status: auth.status, user: null },
    signInWithGoogle: signIn,
    signInWithEmail: vi.fn(),
    signOut: vi.fn(),
  }),
}));

vi.mock("@/features/cart", () => ({
  useCart: () => ({
    cart: { cookId: "cook_marta", lines: [line], updatedAt: "2026-01-01T00:00:00.000Z" },
    ready: true,
    totalCents: 1500,
    pendingReplacement: null,
    addDish: cartActions.addDish,
    confirmReplaceCook: vi.fn(),
    cancelReplaceCook: vi.fn(),
    updateQuantity: vi.fn(),
    removeDish: cartActions.removeDish,
    clear: cartActions.clear,
  }),
}));

vi.mock("@/features/i18n", () => ({
  useLocale: () => ({ locale: "en" as const, ready: true, setLocale: () => undefined }),
}));

const ordersClosed = vi.hoisted(() => ({ value: false }));

vi.mock("@/lib/orders-closed", () => ({
  areOrdersClosed: () => ordersClosed.value,
}));

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

function headerKey(callIndex: number): string {
  const init = vi.mocked(fetch).mock.calls[callIndex]?.[1];
  const headers = init && typeof init === "object" ? (init as RequestInit).headers : undefined;
  if (!headers || typeof headers !== "object" || headers instanceof Headers) return "";
  return String((headers as Record<string, string>)["idempotency-key"] ?? "");
}

function requestBody(callIndex: number): { lines: Array<{ expectedUnitPriceCents: number }>; note?: string } {
  const init = vi.mocked(fetch).mock.calls[callIndex]?.[1];
  const raw = init && typeof init === "object" ? (init as RequestInit).body : "{}";
  return JSON.parse(String(raw)) as { lines: Array<{ expectedUnitPriceCents: number }>; note?: string };
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

beforeEach(() => {
  auth.status = "authenticated";
  auth.userId = "usr_a";
  cartActions.clear.mockClear();
  cartActions.addDish.mockClear();
  cartActions.removeDish.mockClear();
  signIn.mockReset();
  resetIdempotencyForTests();
  sessionStorage.clear();
  ordersClosed.value = false;
  vi.restoreAllMocks();
});

describe("checkout form", () => {
  it("shows Google sign-in while anonymous and keeps the cart", async () => {
    auth.status = "anonymous";
    render(createElement(CheckoutForm));
    expect(screen.queryByRole("button", { name: "Prepare WhatsApp request" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Continue with Google" }));
    expect(signIn).toHaveBeenCalledWith("/checkout");
    expect(cartActions.clear).not.toHaveBeenCalled();
  });

  it("shows the auth configuration error without clearing the cart", async () => {
    auth.status = "anonymous";
    signIn.mockRejectedValue(new AuthNotConfiguredError());
    render(createElement(CheckoutForm));
    fireEvent.click(screen.getByRole("button", { name: "Continue with Google" }));
    expect((await screen.findByRole("alert")).textContent).toMatch(/not configured/i);
    expect(cartActions.clear).not.toHaveBeenCalled();
  });

  it("ignores a second click while the first request is in flight", async () => {
    let resolveFetch: (response: Response) => void = () => undefined;
    vi.stubGlobal(
      "fetch",
      vi.fn(
        () =>
          new Promise<Response>((resolve) => {
            resolveFetch = resolve;
          }),
      ),
    );
    const open = vi.spyOn(window, "open").mockImplementation(() => null);
    render(createElement(CheckoutForm));
    const button = screen.getByRole("button", { name: "Prepare WhatsApp request" });
    fireEvent.click(button);
    fireEvent.click(button);
    expect(fetch).toHaveBeenCalledTimes(1);
    resolveFetch(jsonResponse(503, { error: { code: "persistence_unavailable", message: "down" } }));
    expect((await screen.findByRole("alert")).textContent).toMatch(/could not be saved/i);
    expect(cartActions.clear).not.toHaveBeenCalled();
    expect(open).toHaveBeenCalledWith("about:blank", "_blank");
    expect(open.mock.calls.some((call) => String(call[0]).includes("wa.me"))).toBe(false);
  });

  it("reuses the idempotency key for the same request and rotates it when the note changes", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(jsonResponse(503, { error: { code: "persistence_unavailable", message: "down" } }))
        .mockResolvedValueOnce(jsonResponse(503, { error: { code: "persistence_unavailable", message: "down" } }))
        .mockResolvedValueOnce(jsonResponse(503, { error: { code: "persistence_unavailable", message: "down" } })),
    );
    render(createElement(CheckoutForm));
    const button = screen.getByRole("button", { name: "Prepare WhatsApp request" });
    fireEvent.click(button);
    await screen.findByRole("alert");
    fireEvent.click(button);
    await screen.findByRole("alert");
    expect(headerKey(0)).toBeTruthy();
    expect(headerKey(1)).toBe(headerKey(0));
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "no onion" } });
    fireEvent.click(button);
    await screen.findByRole("alert");
    expect(headerKey(2)).not.toBe(headerKey(0));
    expect(requestBody(2).note).toBe("no onion");
    expect(cartActions.clear).not.toHaveBeenCalled();
  });

  it("requires a second confirmation after a price change and then sends the server price", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(
          jsonResponse(409, {
            error: {
              code: "price_changed",
              message: "changed",
              priceChanges: [{ dishId: "dish_01", expectedUnitPriceCents: 750, currentUnitPriceCents: 800 }],
            },
          }),
        )
        .mockResolvedValueOnce(jsonResponse(503, { error: { code: "persistence_unavailable", message: "down" } })),
    );
    const open = vi.spyOn(window, "open").mockImplementation(() => null);
    render(createElement(CheckoutForm));
    fireEvent.click(screen.getByRole("button", { name: "Prepare WhatsApp request" }));
    expect(await screen.findByRole("button", { name: "Accept the new prices" })).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Open WhatsApp" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Accept the new prices" }));
    expect(await screen.findByText(/prepare it again/i)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Prepare WhatsApp request" }));
    await screen.findByRole("alert");
    expect(requestBody(1).lines[0]?.expectedUnitPriceCents).toBe(800);
    expect(headerKey(1)).not.toBe(headerKey(0));
    expect(open.mock.calls.some((call) => String(call[0]).includes("wa.me"))).toBe(false);
    expect(cartActions.clear).not.toHaveBeenCalled();
  });

  it("blocks submit for unavailable dishes and does not open WhatsApp", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        jsonResponse(409, { error: { code: "unavailable", message: "gone", dishIds: ["dish_01"] } }),
      ),
    );
    render(createElement(CheckoutForm));
    fireEvent.click(screen.getByRole("button", { name: "Prepare WhatsApp request" }));
    expect(await screen.findByText(/remove the unavailable dishes/i)).toBeTruthy();
    expect((screen.getByRole("button", { name: "Prepare WhatsApp request" }) as HTMLButtonElement).disabled).toBe(true);
    expect(screen.queryByRole("link", { name: "Open WhatsApp" })).toBeNull();
    expect(cartActions.clear).not.toHaveBeenCalled();
  });

  it("shows the server message and clears the cart only after a valid wa.me link", async () => {
    const message = "Reference req_1. This request is not confirmed yet.";
    const whatsappUrl = `https://wa.me/351910000001?text=${encodeURIComponent(message)}`;
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        jsonResponse(201, {
          requestId: "req_1",
          status: "submitted",
          cookId: "cook_marta",
          locale: "en",
          currency: "EUR",
          totalCents: 1600,
          lines: [],
          whatsappUrl,
        }),
      ),
    );
    const popup = { closed: false, location: { replace: vi.fn() }, close: vi.fn() };
    vi.spyOn(window, "open").mockReturnValue(popup as unknown as Window);
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    render(createElement(CheckoutForm));
    fireEvent.click(screen.getByRole("button", { name: "Prepare WhatsApp request" }));
    const link = await screen.findByRole("link", { name: "Open WhatsApp" });
    expect(link.getAttribute("href")).toContain("https://wa.me/351910000001");
    expect(screen.getByDisplayValue(message)).toBeTruthy();
    expect(screen.getByText("req_1")).toBeTruthy();
    expect(screen.getByText(/press Send/i)).toBeTruthy();
    expect(screen.queryByText(/order sent/i)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Copy message" }));
    await vi.waitFor(() => expect(writeText).toHaveBeenCalledWith(message));
    expect(cartActions.clear).toHaveBeenCalledTimes(1);
    expect(popup.location.replace).toHaveBeenCalledWith(expect.stringContaining("https://wa.me/351910000001"));
    expect(popup.close).not.toHaveBeenCalled();
  });

  it("keeps the cart when the returned link is not wa.me", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        jsonResponse(201, {
          requestId: "req_2",
          status: "submitted",
          cookId: "cook_marta",
          locale: "en",
          currency: "EUR",
          totalCents: 1500,
          lines: [],
          whatsappUrl: "https://example.com/send",
        }),
      ),
    );
    render(createElement(CheckoutForm));
    fireEvent.click(screen.getByRole("button", { name: "Prepare WhatsApp request" }));
    expect((await screen.findByRole("alert")).textContent).toMatch(/wa\.me/i);
    expect(cartActions.clear).not.toHaveBeenCalled();
    expect(screen.queryByRole("link", { name: "Open WhatsApp" })).toBeNull();
  });

  it("does not call the API while orders are closed", () => {
    ordersClosed.value = true;
    vi.stubGlobal("fetch", vi.fn());
    render(createElement(CheckoutForm));
    expect(screen.queryByRole("button", { name: "Prepare WhatsApp request" })).toBeNull();
    expect(screen.getByText(/not sending WhatsApp requests until 5 January/i)).toBeTruthy();
    expect(fetch).not.toHaveBeenCalled();
    expect(cartActions.clear).not.toHaveBeenCalled();
  });

  it("does not call the API while offline", () => {
    vi.stubGlobal("fetch", vi.fn());
    Object.defineProperty(navigator, "onLine", { configurable: true, get: () => false });
    render(createElement(CheckoutForm));
    fireEvent.click(screen.getByRole("button", { name: "Prepare WhatsApp request" }));
    expect(fetch).not.toHaveBeenCalled();
    expect(screen.getByRole("alert").textContent).toMatch(/offline/i);
    Object.defineProperty(navigator, "onLine", { configurable: true, get: () => true });
  });

  it("drops a typed note when the account changes", () => {
    const view = render(createElement(CheckoutForm));
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "leave at the door" } });
    auth.userId = "usr_b";
    view.rerender(createElement(CheckoutForm));
    expect(screen.queryByDisplayValue("leave at the door")).toBeNull();
    expect(cartActions.clear).not.toHaveBeenCalled();
  });

  it("drops the handoff when the account changes", async () => {
    const message = "Reference req_9. This request is not confirmed yet.";
    const whatsappUrl = `https://wa.me/351910000001?text=${encodeURIComponent(message)}`;
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        jsonResponse(201, {
          requestId: "req_9",
          status: "submitted",
          cookId: "cook_marta",
          locale: "en",
          currency: "EUR",
          totalCents: 1500,
          lines: [],
          whatsappUrl,
        }),
      ),
    );
    const view = render(createElement(CheckoutForm));
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "leave at the door" } });
    fireEvent.click(screen.getByRole("button", { name: "Prepare WhatsApp request" }));
    expect(await screen.findByRole("link", { name: "Open WhatsApp" })).toBeTruthy();
    auth.userId = "usr_b";
    view.rerender(createElement(CheckoutForm));
    expect(screen.queryByRole("link", { name: "Open WhatsApp" })).toBeNull();
  });
});
