import type { Metadata } from "next";
import type { CatalogueAdapter, CookPublic, Dish } from "@/domain";

export function isUsingMockCatalogue(adapter: CatalogueAdapter, mock: CatalogueAdapter): boolean {
  return adapter === mock;
}

export function shouldIndexCataloguePage(input: { appEnv: string | undefined; usingMockCatalogue: boolean; dishAvailable?: boolean }): boolean {
  if (input.dishAvailable === false) return false;
  if (input.usingMockCatalogue) return false;
  return input.appEnv === "production";
}

export function canonicalUrl(siteUrl: string, path: string): string {
  const base = siteUrl.replace(/\/+$/, "");
  const suffix = path.startsWith("/") ? path : `/${path}`;
  return `${base}${suffix}`;
}

function robotsFor(index: boolean): Metadata["robots"] {
  return index ? { index: true, follow: true } : { index: false, follow: false };
}

export function homeMetadata(input: {
  siteUrl: string;
  appEnv: string | undefined;
  usingMockCatalogue: boolean;
  title: string;
  description: string;
}): Metadata {
  const index = shouldIndexCataloguePage(input);
  const canonical = canonicalUrl(input.siteUrl, "/");
  return {
    title: input.title,
    description: input.description,
    alternates: { canonical },
    robots: robotsFor(index),
    openGraph: {
      title: input.title,
      description: input.description,
      url: canonical,
      locale: "pt_PT",
      type: "website",
    },
  };
}

export function dishMetadata(input: {
  dish: Dish;
  cook: CookPublic;
  siteUrl: string;
  appEnv: string | undefined;
  usingMockCatalogue: boolean;
  /** Size variants point at the main dish of their group, so one URL per dish gets indexed. */
  canonicalDishId?: string;
}): Metadata {
  const title = `${input.dish.name.pt} · ${input.cook.displayName}`;
  const description = input.dish.description.pt.trim() || input.dish.name.pt;
  const index = shouldIndexCataloguePage({
    appEnv: input.appEnv,
    usingMockCatalogue: input.usingMockCatalogue,
    dishAvailable: input.dish.available,
  });
  const canonical = canonicalUrl(input.siteUrl, `/dishes/${input.canonicalDishId ?? input.dish.id}`);
  return {
    title,
    description,
    alternates: { canonical },
    robots: robotsFor(index),
    openGraph: {
      title,
      description,
      url: canonical,
      locale: "pt_PT",
      type: "website",
    },
  };
}

export function cookMetadata(input: { cook: CookPublic; siteUrl: string; appEnv: string | undefined; usingMockCatalogue: boolean }): Metadata {
  const title = `${input.cook.displayName} · ${input.cook.neighborhood}`;
  const description = input.cook.bio.pt.trim() || input.cook.displayName;
  const index = shouldIndexCataloguePage({
    appEnv: input.appEnv,
    usingMockCatalogue: input.usingMockCatalogue,
  });
  const canonical = canonicalUrl(input.siteUrl, `/cooks/${input.cook.id}`);
  return {
    title,
    description,
    alternates: { canonical },
    robots: robotsFor(index),
    openGraph: {
      title,
      description,
      url: canonical,
      locale: "pt_PT",
      type: "website",
    },
  };
}
