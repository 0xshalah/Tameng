import type { SecurityToggles } from "@/lib/ai/types";

function header(idea: string): string {
  return `-- Tameng Build Pack — schema.sql
-- Dibuat otomatis oleh Tameng. Setiap tabel WAJIB punya RLS aktif.
-- Pola policy: ((select auth.uid()) = user_id) — lebih aman & lebih cepat.
-- Ide aplikasi: ${idea.slice(0, 120)}

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
`;
}

function profilesTable(hasLogin: boolean): string {
  const intro = hasLogin
    ? "-- Profil pengguna, terhubung ke Supabase Auth."
    : "-- Tabel data pengguna (tanpa login; sesuaikan bila auth ditambahkan).";
  return `
${intro}
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles: baca milik sendiri"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "profiles: ubah milik sendiri"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id);

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();
`;
}

function attachmentsTable(): string {
  return `
-- Metadata file yang diunggah user. File fisiknya di Supabase Storage;
-- tabel ini mencatat kepemilikan supaya RLS bisa bekerja.
-- Bucket storage: buat PRIVATE + policy storage.objects per bucket.
create table if not exists public.attachments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  storage_path text not null,
  file_name text not null,
  mime_type text not null,
  size_bytes bigint not null,
  created_at timestamptz not null default now()
);

alter table public.attachments enable row level security;

create policy "attachments: baca milik sendiri"
  on public.attachments for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "attachments: tambah milik sendiri"
  on public.attachments for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "attachments: hapus milik sendiri"
  on public.attachments for delete
  to authenticated
  using ((select auth.uid()) = user_id);
`;
}

function paymentsTable(): string {
  return `
-- Catatan transaksi. Status HANYA boleh berubah lewat webhook gateway
-- yang terverifikasi signature-nya (jalur server, bukan anon) — jangan
-- pernah dari client.
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  amount bigint not null,
  currency text not null default 'IDR',
  status text not null default 'pending',
  gateway_reference text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.payments enable row level security;

create policy "payments: baca milik sendiri"
  on public.payments for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "payments: buat milik sendiri"
  on public.payments for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create trigger payments_updated_at
  before update on public.payments
  for each row execute function public.set_updated_at();
`;
}

function coreTableHint(coreFeature: string): string {
  return `
-- TODO: tabel inti untuk fitur "${coreFeature}".
-- Aturan Tameng:
--   create table ... (id uuid pk default gen_random_uuid(), user_id uuid not null, ...);
--   alter table ... enable row level security;  (WAJIB, migration yang sama)
--   policy: to authenticated using ((select auth.uid()) = user_id);
-- Jangan pernah meninggalkan tabel tanpa policy — tanpa policy, akses ditolak penuh (deny by default).
`;
}

export function generateSchemaSql(
  toggles: SecurityToggles,
  idea: string,
  coreFeature: string,
): string {
  const parts = [header(idea)];

  if (toggles.hasLogin || toggles.hasPersonalData) {
    parts.push(profilesTable(toggles.hasLogin));
  }
  parts.push(coreTableHint(coreFeature));
  if (toggles.hasFileUploads) parts.push(attachmentsTable());
  if (toggles.hasPayments) parts.push(paymentsTable());

  parts.push(`
-- Sebelum deploy, jalankan pengecekan ini di SQL editor:
--   select tablename, rowsecurity from pg_tables
--   where schemaname = 'public';
-- Semua tabel harus rowsecurity = true.
-- Lalu uji sebagai anon: select harus menghasilkan 0 baris.
`);

  return parts.join("\n");
}
