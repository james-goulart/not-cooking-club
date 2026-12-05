export type CatalogueSource = "live" | "mock" | "empty";

export function catalogueSource(input: {
  hasPublicSupabase: boolean;
  appEnv: string | undefined;
}): CatalogueSource {
  if (input.hasPublicSupabase) return "live";
  if (input.appEnv === "production" || input.appEnv === "staging") return "empty";
  return "mock";
}
