/**
 * @vitest-environment jsdom
 */
import { createElement, type ReactNode } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CheckoutBar } from "@/features/cart/checkout-bar";
import { CartProvider } from "@/features/cart";
import { commitCart } from "@/features/cart/store";
import { emptyCart } from "@/features/cart/plan";
import { LocaleProvider } from "@/features/i18n";
import { commitLocale } from "@/features/i18n/locale-store";

const path = vi.hoisted(() => ({ name: "/" }));
const closed = vi.hoisted(() => ({ value: false }));

vi.mock("next/navigation", () => ({
  usePathname: () => path.name,
}));

vi.mock("@/lib/orders-closed", () => ({
  areOrdersClosed: () => closed.value,
}));

function tree(children: ReactNode) {
  return createElement(LocaleProvider, null, createElement(CartProvider, null, children));
}

describe("checkout bar", () => {
  afterEach(() => {
    cleanup();
    localStorage.clear();
    path.name = "/";
    closed.value = false;
  });

  it("offers checkout after a dish is in the cart and hides it on checkout", () => {
    commitLocale("en");
    commitCart(emptyCart("2026-01-01T00:00:00.000Z"));
    const { rerender } = render(tree(createElement(CheckoutBar)));
    expect(screen.queryByRole("link", { name: "Send request" })).toBeNull();

    commitCart({
      cookId: "cook_nonno",
      updatedAt: "2026-01-01T00:00:00.000Z",
      lines: [
        {
          dishId: "dish_lasagna_bolognese",
          cookId: "cook_nonno",
          quantity: 1,
          name: { pt: "Lasanha", en: "Lasagna" },
          unitPriceCents: 1800,
        },
      ],
    });
    rerender(tree(createElement(CheckoutBar)));
    const link = screen.getByRole("link", { name: "Send request" });
    expect(link.getAttribute("href")).toBe("/checkout");

    path.name = "/checkout";
    rerender(tree(createElement(CheckoutBar)));
    expect(screen.queryByRole("link", { name: "Send request" })).toBeNull();
  });
});
