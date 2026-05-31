-- ─────────────────────────────────────────────────────────────
-- PainGTM — Supabase schema
-- Run this in the Supabase SQL editor. Optional: the app works with an
-- in-memory store when these env vars are absent. Add Supabase for
-- persistence across deploys / serverless invocations.
-- ─────────────────────────────────────────────────────────────

-- Each outbound run is stored as one row; the full pipeline state (profile,
-- market map, leads, sequences, step progress) lives in the JSONB `data`
-- column. Top-level columns are duplicated for cheap listing/filtering.
create table if not exists public.runs (
  id          text primary key,
  user_id     uuid references auth.users(id) on delete cascade,
  url         text not null,
  company     text,
  status      text not null default 'queued',
  created_at  timestamptz not null default now(),
  data        jsonb not null
);

create index if not exists runs_created_at_idx on public.runs (created_at desc);
create index if not exists runs_user_id_idx on public.runs (user_id);

-- ── Row Level Security ───────────────────────────────────────
-- The server uses the SERVICE ROLE key (bypasses RLS). These policies scope
-- access for the browser/anon + authenticated clients once you wire up
-- Supabase Auth (multi-tenant).
alter table public.runs enable row level security;

drop policy if exists "owners read their runs" on public.runs;
create policy "owners read their runs"
  on public.runs for select
  using (auth.uid() = user_id);

drop policy if exists "owners write their runs" on public.runs;
create policy "owners write their runs"
  on public.runs for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ── Settings (email signature, sending limits, custom instructions) ──
create table if not exists public.settings (
  user_id             uuid primary key references auth.users(id) on delete cascade,
  email_signature     text,
  daily_send_limit    int not null default 50,
  custom_instructions text,
  from_email          text,
  updated_at          timestamptz not null default now()
);

alter table public.settings enable row level security;

drop policy if exists "owners manage settings" on public.settings;
create policy "owners manage settings"
  on public.settings for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
