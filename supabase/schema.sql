-- Open When: run this once in the Supabase SQL editor (Dashboard > SQL Editor > New query).
-- One table holds sent letters, drafts and collections as JSON, one row per item.
create table if not exists public.items (
  owner text not null,
  kind text not null check (kind in ('sent', 'draft', 'collection')),
  id text not null,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (owner, kind, id)
);

alter table public.items enable row level security;

-- Prototype: one shared demo account, so the anon key may read and write the demo rows only.
drop policy if exists "demo rows are readable" on public.items;
drop policy if exists "demo rows are writable" on public.items;
create policy "demo rows are readable" on public.items for select to anon using (owner = 'demo');
create policy "demo rows are writable" on public.items for all to anon using (owner = 'demo') with check (owner = 'demo');
