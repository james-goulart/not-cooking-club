/**
 * @vitest-environment jsdom
 */
import { createElement, type ReactNode } from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { MOCK_COOKS } from "@/data/mock/cooks";
import { MOCK_DISHES } from "@/data/mock/dishes";
import { formatCents } from "@/domain";
import { menuCards } from "@/data/mock/holiday-menu";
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

  it("opens the New Year menu from a shared link and keeps the link in sync", () => {
    const newYear = menuCards(dishes.filter((dish) => dish.imagePath && dish.id.startsWith("dish_ny_")));
    window.history.replaceState(null, "", "/?menu=new-year");
    renderCatalogue();
    expect(screen.getByRole("button", { name: "New Year menu" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByText(`New Year menu · ${newYear.length}`)).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Honey cake with mandarin confit" })).toBeTruthy();
    expect(screen.queryByRole("heading", { name: "Lasagna Bolognese" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "All dishes" }));
    expect(window.location.search).toBe("");
    expect(screen.getByRole("heading", { name: "Lasagna Bolognese" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "New Year menu" }));
    expect(window.location.search).toBe("?menu=new-year");
    window.history.replaceState(null, "", "/");
  }, 15000);

  it("browses food first and resets combined filters", () => {
    const onTheMenu = menuCards(dishes.filter((dish) => dish.imagePath));
    renderCatalogue();
    expect(screen.getByRole("heading", { level: 1, name: "Let local chefs help with your holiday table" })).toBeTruthy();
    expect(screen.getByText(`All dishes · ${onTheMenu.length}`)).toBeTruthy();
    const lasagna = screen.getByRole("heading", { name: "Lasagna Bolognese" }).closest("article");
    expect(lasagna).toBeTruthy();
    expect(within(lasagna as HTMLElement).getByText("4 sizes")).toBeTruthy();
    expect(within(lasagna as HTMLElement).getByText("From €18")).toBeTruthy();
    expect(within(lasagna as HTMLElement).getByRole("link", { name: "Choose a size for Lasagna Bolognese" })).toBeTruthy();

    fireEvent.change(screen.getByRole("searchbox", { name: "Search dishes" }), {
      target: { value: "lasagna" },
    });
    fireEvent.change(screen.getByRole("combobox", { name: "All chefs" }), { target: { value: "cook_nonno" } });
    expect(screen.getByRole("link", { name: "Lasagna Bolognese" })).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Classic kimchi" })).toBeNull();
    fireEvent.change(screen.getByRole("combobox", { name: "All chefs" }), { target: { value: "vita" } });
    expect(screen.getByRole("status").textContent).toContain("No dishes match");

    fireEvent.change(screen.getByRole("combobox", { name: "All chefs" }), { target: { value: "" } });
    fireEvent.change(screen.getByRole("searchbox", { name: "Search dishes" }), { target: { value: "" } });
    expect(screen.getByText(`All dishes · ${onTheMenu.length}`)).toBeTruthy();
    expect(screen.getByRole("link", { name: "Classic kimchi" })).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Panettone" })).toBeNull();
  });

  it("hides the add action on an unavailable dish and explains no matches", () => {
    renderCatalogue();
    fireEvent.change(screen.getByRole("searchbox", { name: "Search dishes" }), {
      target: { value: "Buckwheat bread" },
    });
    const card = screen.getByRole("heading", { name: "Buckwheat bread" }).closest("article");
    expect(card).toBeTruthy();
    expect(within(card as HTMLElement).queryByRole("button", { name: "Add Buckwheat bread" })).toBeNull();
    expect(within(card as HTMLElement).getByText("Price coming soon")).toBeTruthy();

    fireEvent.change(screen.getByRole("searchbox", { name: "Search dishes" }), {
      target: { value: "não existe" },
    });
    expect(screen.getByRole("status").textContent).toContain("No dishes match");
  });

  it("uses the cart hook when a second cook needs confirmation", () => {
    renderCatalogue();
    fireEvent.change(screen.getByRole("searchbox", { name: "Search dishes" }), {
      target: { value: "Tkemali" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Add Tkemali" }));
    expect(screen.getByText("Adicionado ao pedido.")).toBeTruthy();
    expect(getCartSnapshot().cookId).toBe("keer");

    fireEvent.change(screen.getByRole("searchbox", { name: "Search dishes" }), {
      target: { value: "Involtini" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Add Involtini di Pollo" }));
    expect(screen.getByRole("heading", { name: "Trocar de chef?" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(screen.queryByRole("heading", { name: "Trocar de chef?" })).toBeNull();
    expect(getCartSnapshot().cookId).toBe("keer");

    fireEvent.click(screen.getByRole("button", { name: "Add Involtini di Pollo" }));
    fireEvent.click(screen.getByRole("button", { name: "Substituir" }));
    expect(screen.queryByRole("heading", { name: "Trocar de chef?" })).toBeNull();
    expect(getCartSnapshot().cookId).toBe("cook_nonno");
    expect(getCartSnapshot().lines.map((line) => line.dishId)).toEqual(["dish_involtini"]);
  });

  it("shows an empty catalogue without inventing dishes", () => {
    renderCatalogue([]);
    expect(screen.getByText(catalogueMessages.pt.empty)).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Lasagna Bolognese" })).toBeNull();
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

  it("shows price, sizes, allergens and the way back to the catalog", () => {
    const lasagna = dishes.find((dish) => dish.id === "dish_lasagna_bolognese");
    const nonno = cooks.find((cook) => cook.id === "cook_nonno");
    if (!lasagna || !nonno) throw new Error("missing fixture");
    const sizes = dishes.filter((dish) => dish.id.startsWith("dish_lasagna_bolognese"));
    render(tree(createElement(DishDetail, { dish: lasagna, cook: nonno, sizes })));
    expect(screen.getByRole("heading", { level: 1, name: "Lasagna Bolognese" })).toBeTruthy();
    expect(document.body.textContent?.replace(/\s/g, " ")).toContain(formatCents(lasagna.priceCents, "pt").replace(/\s/g, " "));
    expect(screen.getByRole("group", { name: "Escolha um tamanho" })).toBeTruthy();
    expect(screen.getByText(catalogueMessages.pt.allergensMissing)).toBeTruthy();
    expect(screen.getByRole("link", { name: /Mr\. Nonno/ }).getAttribute("href")).toBe("/cooks/cook_nonno");
    expect(screen.getByRole("link", { name: /Voltar ao catálogo/ }).getAttribute("href")).toBe("/");
  });

  it("does not add a dish that is unavailable", () => {
    const bread = dishes.find((dish) => dish.id === "dish_buckwheat");
    const vita = cooks.find((cook) => cook.id === "vita");
    if (!bread || !vita) throw new Error("missing fixture");
    render(tree(createElement(DishDetail, { dish: bread, cook: vita })));
    expect((screen.getByRole("button", { name: /Adicionar ao carrinho/ }) as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByText("Preço em breve")).toBeTruthy();
  });

  it("says when allergens were not supplied", () => {
    const lasagna = dishes.find((dish) => dish.id === "dish_lasagna_bolognese");
    const nonno = cooks.find((cook) => cook.id === "cook_nonno");
    if (!lasagna || !nonno) throw new Error("missing fixture");
    render(tree(createElement(DishDetail, { dish: lasagna, cook: nonno })));
    expect(screen.getByText(catalogueMessages.pt.allergensMissing)).toBeTruthy();
    expect((screen.getByRole("button", { name: /Adicionar ao carrinho/ }) as HTMLButtonElement).disabled).toBe(false);
  });
});
