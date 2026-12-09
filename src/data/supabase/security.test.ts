import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { MOCK_DISHES } from "@/data/mock/dishes";
import { buildSeedSql } from "@/data/supabase/seed-sql";

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) return walk(full);
    return full.endsWith(".ts") || full.endsWith(".tsx") ? [full] : [];
  });
}

describe("database access contract", () => {
  it("matches the fixture seed and keeps the production opt-in commented", () => {
    const seed = readFileSync("supabase/seed.sql", "utf8").replace(/\r\n/g, "\n");
    expect(seed).toBe(buildSeedSql().replace(/\r\n/g, "\n"));
    expect(seed).toContain("-- select set_config('ntec.allow_fixture_seed', 'on', true);");
    expect(seed.match(/dish_/g)?.length).toBe(MOCK_DISHES.length);
    expect(seed).toContain("dish_buckwheat");
    expect(seed).toContain("false");
    expect(seed).not.toContain("\nselect set_config");
  });

  it("denies direct request writes and keeps sold-out dishes readable", () => {
    const sql = readFileSync("supabase/migrations/0002_checkout_security.sql", "utf8");
    expect(sql).toContain("drop policy if exists food_requests_insert_own");
    expect(sql).toContain("revoke all on public.food_requests from anon, authenticated");
    expect(sql).toContain("revoke all on public.food_request_lines from anon, authenticated");
    expect(sql).toContain("revoke all on public.dishes from anon, authenticated");
    expect(sql).toContain("revoke all on public.cooks from anon, authenticated");
    expect(sql).not.toMatch(/grant\s+(all|insert|update|delete)[^;]*food_requests[^;]*authenticated/i);
    expect(sql).toContain("using (public.cook_is_active(cook_id))");
    expect(sql).not.toMatch(/dishes_public_read[\s\S]*available = true/);
    expect(sql).toContain("security definer");
    expect(sql).toContain("set search_path = public");
    expect(sql).toContain("grant execute on function public.create_food_request(text, uuid, text, text, text, text, jsonb)");
    expect(sql).toContain("to service_role");
    expect(sql).toContain("from public, anon, authenticated");
    expect(sql).toContain("pg_advisory_xact_lock");
    expect(sql).toContain("for update");
    expect(sql).toContain("idempotency_conflict");
    expect(sql).toContain("bucket_id = 'catalogue'");
    expect(sql).not.toMatch(/create policy catalogue_[^ ]+ on storage\.objects\s+for (insert|update|delete)/i);
    const cookReader = sql.slice(sql.indexOf("function public.read_cook_public"), sql.indexOf("revoke all on function public.read_cook_public"));
    expect(cookReader).not.toMatch(/whatsapp/i);
  });

  it("does not mention the service role key in client components", () => {
    const roots = ["src/features", "src/components", "src/app"];
    const clients = roots.flatMap(walk).filter((file) => readFileSync(file, "utf8").includes('"use client"'));
    for (const file of clients) {
      expect(readFileSync(file, "utf8")).not.toContain("SUPABASE_SERVICE_ROLE_KEY");
    }
  });
});
