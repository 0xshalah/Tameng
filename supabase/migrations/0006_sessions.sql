create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  state jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists sessions_user_updated_idx
  on public.sessions (user_id, updated_at desc);

alter table public.sessions enable row level security;

create policy "sessions: baca milik sendiri"
  on public.sessions for select
  using (auth.uid() = user_id);

create policy "sessions: buat milik sendiri"
  on public.sessions for insert
  with check (auth.uid() = user_id);

create policy "sessions: ubah milik sendiri"
  on public.sessions for update
  using (auth.uid() = user_id);

create policy "sessions: hapus milik sendiri"
  on public.sessions for delete
  using (auth.uid() = user_id);
