create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  props jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists events_name_created_idx
  on public.events (name, created_at);

alter table public.events enable row level security;

create policy "events anon insert"
  on public.events
  for insert
  to anon
  with check (true);
