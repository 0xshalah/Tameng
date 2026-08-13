alter table public.generation_log
  add column if not exists ip_hash text;

create index if not exists idx_generation_log_ip_time
  on public.generation_log (ip_hash, created_at);

create table if not exists public.downloads (
  id uuid primary key default gen_random_uuid(),
  generation_log_id uuid references public.generation_log (id),
  email text not null,
  files jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.downloads enable row level security;

create policy "downloads anon insert"
  on public.downloads
  for insert
  to anon
  with check (true);
