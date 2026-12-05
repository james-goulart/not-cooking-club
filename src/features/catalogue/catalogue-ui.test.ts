/**
 * @vitest-environment jsdom
 */
import { createElement, type ReactNode } from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { MOCK_COOKS } from "@/data/mock/cooks";
import { MOCK_DISHES } from "@/data/mock/dishes";
import { formatCents } from "@/domain";
import { CatalogueHome } from "@/features/catalogue/catalogue-home";
import { DishDetail } from "@/features/catalogue/dish-detail";
import { catalogueMessages } from "@/features/catalogue/i18n";
import { CartProvider } from "@/features/cart";
import { emptyCart } from "@/features/cart/plan";
import { commitCart, getCartSnapshot } from "@/features/cart/store";
import { LocaleProvider } from "@/features/i18n";
import { commitLocale } from "@/features/i18n/locale-store";

const cooks = [...MOCK_COOKS];
const dishes = [...MOCK_DISHES];

function tree(children: ReactNode) {
  return createElement(LocaleProvider, null, createElement(CartProvider, null, children));
}

function renderCatalogue(nextDishes = dishes) {
  return render(tree(createElement(CatalogueHome, { cooks, dishes: nextDishes })));
}

describe("catalogue home", () => {
  beforeEach(() => {
    localStorage.clear();
    commitLocale("pt");
    commitCart(emptyCart("1970-01-01T00:00:00.000Z"));
  });

  afterEach(() => {
    cleanup();
  });

  it("browses food first and resets combined filters", () => {
    renderCatalogue();
    expect(screen.getByRole("heading", { level: 1, name: "A comida primeiro." })).toBeTruthy();
    expect(screen.getByText("50 pratos")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Caldo verde" })).toBeTruthy();
    expect(screen.getAllByText(catalogueMessages.pt.fixture).length).toBeGreaterThan(0);

    fireEvent.change(screen.getByRole("searchbox", { name: "Procurar pratos ou cozinheiros" }), {
      target: { value: "arroz" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Kenji Okada" }));
    expect(screen.getByRole("link", { name: "Sopa de miso e arroz" })).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Arroz de pato" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Para partilhar" }));
    expect(screen.getByRole("status").textContent).toContain("Nada corresponde");

    fireEvent.click(screen.getByRole("button", { name: "Limpar filtros" }));
    expect(screen.getByText("50 pratos")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Arroz de pato" })).toBeTruthy();
  });

  it("hides the add action on an unavailable dish and explains no matches", () => {
    renderCatalogue();
    fireEvent.change(screen.getByRole("searchbox", { name: "Procurar pratos ou cozinheiros" }), {
      target: { value: "Pudim de pão" },
    });
    const card = screen.getByRole("heading", { name: "Pudim de pão" }).closest("article");
    expect(card).toBeTruthy();
    expect(within(card as HTMLElement).queryByRole("button", { name: "Adicionar" })).toBeNull();
    expect(within(card as HTMLElement).getByText("Esgotado")).toBeTruthy();

    fireEvent.change(screen.getByRole("searchbox", { name: "Procurar pratos ou cozinheiros" }), {
      target: { value: "não existe" },
    });
    expect(screen.getByRole("status").textContent).toContain("Nada corresponde");
  });

  it("uses the cart hook when a second cook needs confirmation", () => {
    renderCatalogue();
    fireEvent.change(screen.getByRole("searchbox", { name: "Procurar pratos ou cozinheiros" }), {
      target: { value: "Bento de karaage" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Adicionar" }));
    expect(screen.getByText("Adicionado ao pedido.")).toBeTruthy();
    expect(getCartSnapshot().cookId).toBe("cook_kenji");

    fireEvent.change(screen.getByRole("searchbox", { name: "Procurar pratos ou cozinheiros" }), {
      target: { value: "Caldo verde" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Adicionar" }));
    expect(screen.getByRole("heading", { name: "Trocar de cozinheiro?" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(screen.queryByRole("heading", { name: "Trocar de cozinheiro?" })).toBeNull();
    expect(getCartSnapshot().cookId).toBe("cook_kenji");

    fireEvent.click(screen.getByRole("button", { name: "Adicionar" }));
    fireEvent.click(screen.getByRole("button", { name: "Substituir" }));
    expect(screen.queryByRole("heading", { name: "Trocar de cozinheiro?" })).toBeNull();
    expect(getCartSnapshot().cookId).toBe("cook_marta");
    expect(getCartSnapshot().lines.map((line) => line.dishId)).toEqual(["dish_01"]);
  });

  it("shows an empty catalogue without inventing dishes", () => {
    renderCatalogue([]);
    expect(screen.getByText(catalogueMessages.pt.empty)).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Caldo verde" })).toBeNull();
  });
});

describe("dish detail", () => {
  beforeEach(() => {
    localStorage.clear();
    commitLocale("pt");
    commitCart(emptyCart("1970-01-01T00:00:00.000Z"));
  });

  afterEach(() => {
    cleanup();
  });

  it("shows price, portion, missing ingredients, and supplied allergens", () => {
    const bacalhau = dishes.find((dish) => dish.id === "dish_02");
    const marta = cooks.find((cook) => cook.id === "cook_marta");
    if (!bacalhau || !marta) throw new Error("missing fixture");
    render(tree(createElement(DishDetail, { dish: bacalhau, cook: marta })));
    expect(screen.getByRole("heading", { level: 1, name: "Bacalhau à Brás" })).toBeTruthy();
    expect(document.body.textContent?.replace(/\s/g, " ")).toContain(formatCents(bacalhau.priceCents, "pt").replace(/\s/g, " "));
    expect(screen.getByText("Prato para partilhar, 2 porções")).toBeTruthy();
    expect(screen.getByText(catalogueMessages.pt.ingredientsMissing)).toBeTruthy();
    expect(screen.getByText("peixe, ovos, leite")).toBeTruthy();
    expect(screen.getByText(catalogueMessages.pt.fixture)).toBeTruthy();
    expect(screen.getByRole("link", { name: "Marta Alves" }).getAttribute("href")).toBe("/cooks/cook_marta");
  });

  it("does not add a dish that is unavailable", () => {
    const pudim = dishes.find((dish) => dish.id === "dish_10");
    const marta = cooks.find((cook) => cook.id === "cook_marta");
    if (!pudim || !marta) throw new Error("missing fixture");
    render(tree(createElement(DishDetail, { dish: pudim, cook: marta })));
    expect(screen.queryByRole("button", { name: "Adicionar" })).toBeNull();
    expect(screen.getByText("Esgotado")).toBeTruthy();
    expect(screen.getByText("glúten, ovos, leite")).toBeTruthy();
  });

  it("says when allergens were not supplied", () => {
    const soup = dishes.find((dish) => dish.id === "dish_04");
    const marta = cooks.find((cook) => cook.id === "cook_marta");
    if (!soup || !marta) throw new Error("missing fixture");
    render(tree(createElement(DishDetail, { dish: soup, cook: marta })));
    expect(screen.getByText(catalogueMessages.pt.allergensMissing)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Adicionar" })).toBeTruthy();
  });
});
