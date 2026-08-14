create table if not exists public.plans (
  id text primary key,
  name text not null,
  price_idr integer not null,
  interval text not null default 'once',
  features jsonb not null default '[]'::jsonb,
  active boolean not null default true
);

create table if not exists public.user_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  plan_id text not null references public.plans (id),
  provider text,
  provider_ref text,
  status text not null default 'active',
  started_at timestamptz not null default now(),
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists user_plans_user_status_idx
  on public.user_plans (user_id, status);

alter table public.plans enable row level security;

create policy "plans: katalog publik read-only"
  on public.plans for select
  to anon, authenticated
  using (true);

alter table public.user_plans enable row level security;

create policy "user_plans: baca milik sendiri"
  on public.user_plans for select
  using (auth.uid() = user_id);

insert into public.plans (id, name, price_idr, interval, features) values
  ('free', 'Gratis', 0, 'once',
   '["Security Pack baseline", "Generator PRD", "3 Build Pack per 24 jam"]'::jsonb),
  ('single', 'Satu Paket', 29000, 'once',
   '["Build Pack penuh 7 file", "PRD oleh AI sungguhan", "schema.sql + RLS otomatis", "Checklist UU PDP per aplikasi"]'::jsonb),
  ('monthly', 'Langganan', 79000, 'monthly',
   '["Build Pack tanpa batas", "Semua fitur Satu Paket", "Prioritas akses fitur baru", "Support prioritas"]'::jsonb)
on conflict (id) do nothing;
