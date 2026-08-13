create table if not exists public.generation_log (
  id uuid primary key default gen_random_uuid(),
  email text,
  idea_hash text not null,
  provider text not null default 'mock',
  security_profile jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.generation_log enable row level security;

create policy "generation_log anon insert"
  on public.generation_log
  for insert
  to anon
  with check (true);
