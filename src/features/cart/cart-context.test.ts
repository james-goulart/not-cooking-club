// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createElement } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MOCK_DISHES } from "@/data/mock/dishes";
import { CART_STORAGE_KEY } from "@/domain";
import { CartProvider, useCart } from "@/features/cart/cart-context";
import { resetCartStoreForTests } from "@/features/cart/store";
import { LocaleProvider } from "@/features/i18n";

const caldo = MOCK_DISHES.find((dish) => dish.id === "dish_lasagna_bolognese");
const karaage = MOCK_DISHES.find((dish) => dish.id === "dish_kimchi");

function Harness() {
  const { cart, addDish, updateQuantity } = useCart();
  if (!caldo || !karaage) return null;
  return createElement(
    "div",
    null,
    createElement("button", { type: "button", onClick: () => addDish(caldo, 1) }, "add-caldo"),
    createElement("button", { type: "button", onClick: () => addDish(karaage, 2) }, "add-karaage"),
    createElement("button", { type: "button", onClick: () => updateQuantity(caldo.id, 25) }, "cap-caldo"),
    createElement("button", { type: "button", onClick: () => updateQuantity(caldo.id, 0) }, "drop-caldo"),
    createElement("output", null, cart.cookId ?? "none"),
    createElement("output", null, cart.lines.map((item) => `${item.dishId}:${item.quantity}`).join(",")),
  );
}

afterEach(() => {
  cleanup();
});

beforeEach(() => {
  localStorage.clear();
  resetCartStoreForTests();
});

describe("cart provider", () => {
  it("keeps the cart when a second cook is cancelled and replaces it when confirmed", () => {
    render(createElement(LocaleProvider, null, createElement(CartProvider, null, createElement(Harness))));
    fireEvent.click(screen.getByRole("button", { name: "add-caldo" }));
    expect(screen.getByText("dish_lasagna_bolognese:1")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "add-karaage" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.getByText("dish_lasagna_bolognese:1")).toBeTruthy();
    expect(localStorage.getItem(CART_STORAGE_KEY)).toContain("dish_lasagna_bolognese");
    expect(localStorage.getItem(CART_STORAGE_KEY)).not.toContain("dish_kimchi");

    fireEvent.click(screen.getByRole("button", { name: "add-karaage" }));
    fireEvent.click(screen.getByRole("button", { name: "Replace" }));
    expect(screen.getByText("dish_kimchi:2")).toBeTruthy();
    expect(screen.getByText("anna")).toBeTruthy();
  });

  it("caps quantity and removes the cook with the last line", () => {
    render(createElement(LocaleProvider, null, createElement(CartProvider, null, createElement(Harness))));
    fireEvent.click(screen.getByRole("button", { name: "add-caldo" }));
    fireEvent.click(screen.getByRole("button", { name: "cap-caldo" }));
    expect(screen.getByText("dish_lasagna_bolognese:20")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "drop-caldo" }));
    expect(screen.getByText("none")).toBeTruthy();
  });
});
