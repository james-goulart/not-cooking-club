/**
 * @vitest-environment jsdom
 */
import { createElement } from "react";
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { MOCK_COOKS } from "@/data/mock/cooks";
import { MOCK_DISHES } from "@/data/mock/dishes";
import { CartProvider } from "@/features/cart";
import { emptyCart } from "@/features/cart/plan";
import { commitCart } from "@/features/cart/store";
import { LocaleProvider } from "@/features/i18n";
import { commitLocale } from "@/features/i18n/locale-store";
import { CookProfile } from "@/features/cooks/cook-profile";
import { cookMessages } from "@/features/cooks/i18n";

describe("cook profile", () => {
  beforeEach(() => {
    localStorage.clear();
    commitLocale("pt");
    commitCart(emptyCart("1970-01-01T00:00:00.000Z"));
  });

  afterEach(() => {
    cleanup();
  });

  it("shows the public kitchen and only that cook menu", () => {
    const marta = MOCK_COOKS[0];
    const menu = MOCK_DISHES.filter((dish) => dish.cookId === marta.id);
    const other = MOCK_DISHES.find((dish) => dish.cookId !== marta.id);
    if (!other) throw new Error("missing other dish");
    render(
      createElement(
        LocaleProvider,
        null,
        createElement(CartProvider, null, createElement(CookProfile, { cook: marta, dishes: [...menu, other] })),
      ),
    );

    expect(screen.getByRole("heading", { level: 1, name: "Vita Gnevko" })).toBeTruthy();
    expect(screen.getByText("Private chef cooking gluten-free and dairy-free food from whole ingredients")).toBeTruthy();
    expect(screen.getByText("Gluten-free and dairy-free")).toBeTruthy();
    expect(screen.getByText(cookMessages.pt.pickupIn.replace("{area}", "Cascais"))).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: cookMessages.pt.story })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: cookMessages.pt.dishesBy.replace("{name}", "Vita") })).toBeTruthy();
    expect(screen.getByRole("img", { name: "Vita Gnevko" })).toBeTruthy();
    expect(screen.queryByText(cookMessages.pt.fixture)).toBeNull();
    expect(screen.queryByText(other.name.pt)).toBeNull();
    expect(screen.getAllByRole("link").some((link) => link.getAttribute("href") === "/dishes/dish_buckwheat")).toBe(true);
    expect(screen.queryByRole("heading", { name: "Panettone" })).toBeNull();

    const pudim = screen.getByRole("heading", { name: "Buckwheat bread" }).closest("article");
    expect(pudim).toBeTruthy();
    expect(within(pudim as HTMLElement).queryByRole("button", { name: "Adicionar" })).toBeNull();
    expect(document.body.textContent).not.toContain("+351");
    expect(document.body.textContent?.toLowerCase()).not.toContain("whatsapp");
  });

  it("shows an empty menu without borrowing another cook", () => {
    render(
      createElement(
        LocaleProvider,
        null,
        createElement(CartProvider, null, createElement(CookProfile, { cook: MOCK_COOKS[1], dishes: [] })),
      ),
    );
    expect(screen.getByText(cookMessages.pt.menuEmpty)).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Adicionar" })).toBeNull();
  });
});
