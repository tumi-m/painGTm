// ─────────────────────────────────────────────────────────────
// Storage layer.
// Uses Supabase when SUPABASE env vars are present, otherwise falls
// back to an in-process memory store so the app runs with zero setup
// (great for local `npm run dev` and demos). Runs are stored as a single
// JSON document per row, which keeps the schema simple for an MVP.
// ─────────────────────────────────────────────────────────────

import { createClient, SupabaseClient } from "@supabase/supabase-js";
import type { Run, RunSummary } from "./types";

const HAS_SUPABASE =
  !!process.env.NEXT_PUBLIC_SUPABASE_URL &&
  !!(process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

export function supabaseConfigured(): boolean {
  return HAS_SUPABASE;
}

let _client: SupabaseClient | null = null;
function db(): SupabaseClient {
  if (!_client) {
    _client = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { auth: { persistSession: false } }
    );
  }
  return _client;
}

// ── In-memory fallback (persists for the life of the server process) ──
// Stored on globalThis so Next.js hot-reload doesn't wipe it between edits.
const g = globalThis as unknown as { __paingtm_runs?: Map<string, Run> };
const mem: Map<string, Run> = g.__paingtm_runs ?? (g.__paingtm_runs = new Map());

// ── Public API ───────────────────────────────────────────────

export async function saveRun(run: Run): Promise<void> {
  if (HAS_SUPABASE) {
    const { error } = await db()
      .from("runs")
      .upsert({
        id: run.id,
        url: run.url,
        company: run.profile?.company_name ?? null,
        status: run.status,
        created_at: run.created_at,
        data: run,
      });
    if (error) throw new Error(`saveRun: ${error.message}`);
    return;
  }
  mem.set(run.id, run);
}

export async function getRun(id: string): Promise<Run | null> {
  if (HAS_SUPABASE) {
    const { data, error } = await db()
      .from("runs")
      .select("data")
      .eq("id", id)
      .maybeSingle();
    if (error) throw new Error(`getRun: ${error.message}`);
    return (data?.data as Run) ?? null;
  }
  return mem.get(id) ?? null;
}

export async function listRuns(limit = 50): Promise<RunSummary[]> {
  if (HAS_SUPABASE) {
    const { data, error } = await db()
      .from("runs")
      .select("id, url, company, status, created_at, data")
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error) throw new Error(`listRuns: ${error.message}`);
    return (data ?? []).map((r) => ({
      id: r.id as string,
      url: r.url as string,
      company: (r.company as string) ?? undefined,
      status: r.status as RunSummary["status"],
      created_at: r.created_at as string,
      lead_count: ((r.data as Run)?.leads ?? []).length,
    }));
  }
  return Array.from(mem.values())
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, limit)
    .map((r) => ({
      id: r.id,
      url: r.url,
      company: r.profile?.company_name,
      status: r.status,
      created_at: r.created_at,
      lead_count: r.leads.length,
    }));
}
