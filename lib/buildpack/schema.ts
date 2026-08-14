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

function profilesTable(hasLogin: boolean, hasRoles: boolean): string {
  const intro = hasLogin
    ? "-- Profil pengguna, terhubung ke Supabase Auth."
    : "-- Tabel data pengguna (tanpa login; sesuaikan bila auth ditambahkan).";
  const roleColumn = hasRoles
    ? `
  role text not null default 'user'
    constraint profiles_role_valid check (role in ('user', 'admin')),`
    : "";
  return `
${intro}
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,${roleColumn}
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
${
  hasRoles
    ? `
-- PENTING (RBAC): tidak ada policy yang memungkinkan pengguna mengubah
-- kolom role-nya sendiri. Naikkan role hanya lewat SQL manual / jalur admin
-- yang sah:
--   update public.profiles set role = 'admin' where email = '<email kamu>';

-- Helper cek admin (aman dipakai di policy lain):
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;
`
    : ""
}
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

create index if not exists attachments_user_idx
  on public.attachments (user_id);
`;
}

function paymentsTable(): string {
  return `
-- Catatan transaksi. Status HANYA boleh berubah lewat webhook gateway
-- yang terverifikasi signature-nya (jalur server, bukan anon) — jangan
-- pernah dari client.
-- Perubahan status WAJIB ikut tercatat di tabel audit (lihat aturan
-- Audit Trail pada file rules).
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  amount bigint not null,
  currency text not null default 'IDR',
  status text not null default 'pending'
    constraint payments_status_valid
    check (status in ('pending', 'paid', 'failed', 'refunded')),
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

create index if not exists payments_user_idx
  on public.payments (user_id);

create trigger payments_updated_at
  before update on public.payments
  for each row execute function public.set_updated_at();

-- Idempotensi (pola Stripe): dedup request berside-effect.
-- Klaim key dengan INSERT ... ON CONFLICT DO NOTHING di dalam transaksi
-- yang sama dengan operasi bisnisnya; jangan SELECT-then-INSERT (race).
create table if not exists public.idempotency_keys (
  key text primary key,
  response jsonb,
  status text not null default 'processing'
    constraint idempotency_status_valid
    check (status in ('processing', 'completed')),
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create index if not exists idempotency_keys_created_idx
  on public.idempotency_keys (created_at);

-- Bersihkan key lama secara berkala (jangan biarkan tumbuh tanpa batas):
--   delete from public.idempotency_keys
--   where created_at < now() - interval '24 hours';
`;
}

function coreTableHint(coreFeature: string, hasRoles: boolean): string {
  const adminHint = hasRoles
    ? `\n-- RBAC: bila admin boleh mengelola data semua pengguna, tambah policy terpisah:
--   create policy "...: admin baca semua" on public.<tabel> for select
--     to authenticated using (public.is_admin());
-- Jangan pernah membuat policy 'select untuk semua authenticated' tanpa filter\n-- kepemilikan kecuali memang data publik.\n`
    : "";
  return `
-- TODO: tabel inti untuk fitur "${coreFeature}".
-- Aturan Tameng:
--   create table ... (id uuid pk default gen_random_uuid(), user_id uuid not null, ...,
--     created_at timestamptz not null default now(),
--     updated_at timestamptz not null default now());
--   alter table ... enable row level security;  (WAJIB, migration yang sama)
--   policy: to authenticated using ((select auth.uid()) = user_id);
--   trigger updated_at (pakai public.set_updated_at seperti tabel lain).
-- Jangan pernah meninggalkan tabel tanpa policy — tanpa policy, akses ditolak penuh (deny by default).
--
-- WAJIB: index di kolom FK / filter utama, contoh:
--   create index <tabel>_user_idx on public.<tabel> (user_id);
--
-- Konkurensi (anti double-booking / over-selling):
--   1) unique constraint sebagai pertahanan pertama, contoh:
--      constraint <tabel>_slot_unik unique (resource_id, slot_time)
--   2) perubahan status kritis di dalam transaksi; kunci baris bila perlu:
--      select ... for update; update ...; commit; (jaga agar tetap singkat)
--   3) alternatif traffic tinggi: kolom version + update kondisional
--      (update ... set version = version + 1 where id = ... and version = ...;
--       rowcount 0 = ada yang mendahului -> retry/informasikan)
--   4) update kuantitas selalu atomik: set sisa = sisa - 1 where sisa > 0
--      (jangan read-modify-write — dua request paralel bisa over-selling)
--
-- Soft delete (bila data dibuat pengguna, mis. postingan/pesanan):
--   tambah kolom deleted_at timestamptz — tandai, jangan drop;
--   semua query & policy menyertakan: deleted_at is null.
--   Catatan: permintaan HAPUS data pribadi (UU PDP) tetap hapus fisik.
--
-- Audit trail (bila ada pembayaran / data sensitif):
--   create table <entity>_audit (
--     id uuid pk default gen_random_uuid(),
--     actor uuid references auth.users (id),
--     entity_id uuid not null,
--     old_value jsonb, new_value jsonb,
--     created_at timestamptz not null default now());
--   RLS: insert-only, tanpa update/delete.
${adminHint}`;
}

export function generateSchemaSql(
  toggles: SecurityToggles,
  idea: string,
  coreFeature: string,
): string {
  const parts = [header(idea)];

  if (toggles.hasLogin || toggles.hasPersonalData || toggles.hasRoles) {
    parts.push(profilesTable(toggles.hasLogin, toggles.hasRoles));
  }
  parts.push(coreTableHint(coreFeature, toggles.hasRoles));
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
