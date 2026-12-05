import type { Allergen } from "@/domain";

const PUBLIC_IMAGE = /^(https:\/\/|\/)/;

export function publicImageSrc(imagePath: string | null): string | null {
  if (!imagePath) return null;
  if (!PUBLIC_IMAGE.test(imagePath)) return null;
  return imagePath;
}

export function allergenSummary(
  allergens: readonly Allergen[],
  labels: Record<Allergen, string>,
  missing: string,
): string {
  if (allergens.length === 0) return missing;
  return allergens.map((code) => labels[code] ?? code).join(", ");
}

export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""));
}
