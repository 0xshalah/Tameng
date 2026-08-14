import type { SecurityToggles } from "@/lib/ai/types";

export interface RuleBlock {
  id: string;
  claude: string;
  cursor: string;
  lovable: string;
}

const baseline: RuleBlock = {
  id: "baseline",
  claude: `## Aturan Dasar — selaras OWASP Top 10:2025 (berlaku selalu)

### A01 Broken Access Control — deny by default
1. Setiap endpoint dan aksi memverifikasi SIAPA yang meminta dan APA haknya di sisi server, per request. Jangan pernah mengandalkan state UI.
2. Akses data selalu dicek kepemilikannya (anti-IDOR): user A tidak boleh bisa membaca/mengubah data user B lewat manipulasi ID.
3. Default-nya menolak; akses diberikan hanya lewat aturan eksplisit.

### A05 Injection
4. Semua query database memakai API terparameterisasi atau ORM. DILARANG merangkai string SQL dari input user.
5. Semua output yang berasal dari user di-escape saat dirender. DILARANG \`eval()\`, \`new Function()\`, atau \`innerHTML\` dengan konten dari user.

### A02 Security Misconfiguration
6. Security headers aktif di produksi: CSP, HSTS, X-Frame-Options, X-Content-Type-Options.
7. Tidak ada kredensial default, fitur debug, atau endpoint tak terpakai yang ikut terdeploy.

### A03 Software Supply Chain
8. Versi dependency dikunci lewat lockfile; sebelum menambah package baru, verifikasi keberadaannya di registry resmi (risiko slopsquatting).
9. Jalankan audit dependency sebelum deploy; tolak temuan critical/high yang belum ditangani.

### A04 Cryptographic Failures
10. Secrets tidak pernah ditulis di kode; hanya lewat environment variable. File \`.env\` wajib masuk \`.gitignore\`.
11. Semua trafik lewat HTTPS; jangan simpan data sensitif dalam bentuk plain text.

### A09 Logging & Alerting Failures
12. Catat kejadian keamanan penting (login gagal, penolakan akses, perubahan data sensitif). DILARANG menulis secret atau data pribadi ke log.

### A10 Mishandling of Exceptional Conditions
13. Pesan error ke pengguna harus generik; stack trace dan detail teknis hanya di log server.
14. Kegagalan tidak boleh membuka akses lebih luas atau membocorkan data (fail secure).`,
  cursor: `- Deny by default: verify identity + ownership server-side on every request (anti-IDOR); never trust UI state (A01).
- Parameterized queries / ORM only; escape all user-derived output; no eval()/innerHTML with user content (A05).
- Security headers on in production: CSP, HSTS, X-Frame-Options, nosniff (A02).
- Lockfile pinned; verify package existence before installing (anti-slopsquatting); run dependency audit before deploy (A03).
- Secrets via environment variables only; .env gitignored; HTTPS everywhere; no plaintext-sensitive storage (A04).
- Log security events (failed login, denied access); never log secrets or personal data (A09).
- Generic user-facing errors; stack traces in server logs only; failures must never widen access (A10).`,
  lovable: `Apply OWASP Top 10:2025 baseline across the whole app: deny-by-default access control with server-side ownership checks on every request (anti-IDOR); all database queries parameterized and all user-derived output escaped (no eval/innerHTML); security headers enabled (CSP, HSTS, X-Frame-Options); dependencies pinned via lockfile and audited before deploy; secrets only via environment variables; log security events without secrets or personal data; generic error messages to users with stack traces kept server-side.`,
};

const nextjs: RuleBlock = {
  id: "nextjs",
  claude: `## Aturan Khusus Next.js

1. Secrets hanya boleh disentuh di Server Components, Server Actions, dan route handlers. DILARANG menaruh secret di variabel berprefix \`NEXT_PUBLIC_\`.
2. Semua input ke Server Actions divalidasi di server (mis. dengan Zod) sebelum dipakai — jangan percaya FormData mentah.
3. Server actions dan route handlers yang mengubah data WAJIB memverifikasi autentikasi ulang; jangan andalkan "halaman sudah dilindungi UI".
4. DILARANG \`dangerouslySetInnerHTML\` dengan konten apa pun yang bisa dipengaruhi pengguna.
5. Halaman terproteksi dicek ulang di server (redirect bila tidak berhak) — bukan hanya disembunyikan di client.`,
  cursor: `- Next.js: secrets only in Server Components / Server Actions / route handlers; never in NEXT_PUBLIC_ variables.
- Validate every Server Action input server-side (e.g. Zod) before use.
- Mutating server actions re-verify auth themselves; never rely on UI-level protection.
- No dangerouslySetInnerHTML with user-influenced content.
- Re-check access on the server for protected pages (redirect if unauthorized).`,
  lovable: `Next.js rules: keep every secret out of the browser bundle (no NEXT_PUBLIC_ secrets); validate all inputs server-side; re-verify auth inside every mutating action; never use dangerouslySetInnerHTML with user content.`,
};

const polaApi: RuleBlock = {
  id: "pola-api",
  claude: `## Pola API Production-Ready (berlaku selalu)

### Pagination & Listing
1. Endpoint daftar TIDAK BOLEH mengembalikan semua baris tanpa batas. Wajib pagination (limit/offset atau cursor) dengan batas maksimum limit di server (mis. 100).
2. Nilai pagination dari client divalidasi; offset melewati ujung data mengembalikan daftar kosong dengan struktur yang sama — bukan error.

### Sorting & Filtering
3. Kolom dan arah sorting harus lewat WHITELIST di server; parameter di luar whitelist ditolak atau diabaikan — jangan pernah meneruskan nama kolom mentah ke query (risiko injeksi & kebocoran struktur).
4. Filter dari client dipetakan eksplisit ke kondisi query yang diizinkan; tidak ada "filter bebas" ke kolom sembarangan.

### Kontrak Error
5. Semua endpoint API mengembalikan error dalam satu bentuk konsisten: \`{ "error": { "code": "...", "message": "..." } }\` dengan status HTTP yang benar (400 input, 401/403 akses, 404 tidak ada, 409 konflik, 422 validasi, 429 rate limit, 500 server).
6. DILARANG mengembalikan stack trace atau detail internal ke client, di environment apa pun.

### Caching (bila perlu)
7. Boleh pakai caching (Redis/Upstash/Cloudflare) untuk data read-heavy, tapi wajib ada strategi invalidasi yang jelas; data per-user di-cache dengan key per-user — jangan pernah menyajikan cache lintas pengguna untuk data pribadi.`,
  cursor: `- List endpoints must paginate (server-enforced max limit, e.g. 100); never return unbounded rows.
- Offset past the end returns an empty list with the same shape, not an error.
- Sorting uses a server-side whitelist of columns/directions; unknown values rejected; never pass raw column names into queries.
- Client filters map only to explicitly allowed conditions.
- All API errors use one consistent shape { error: { code, message } } with proper HTTP status codes (400/401/403/404/409/422/429/500).
- No stack traces or internal details in responses.
- Cache only with explicit invalidation; per-user data uses per-user cache keys.`,
  lovable: `Production API patterns: every list endpoint paginates with a server-enforced maximum limit; sorting restricted to a server-side whitelist of columns; filters limited to explicit allowed fields; all errors use a single consistent JSON shape with proper status codes and no stack traces; caching only with clear invalidation and per-user keys for personal data.`,
};

const polaData: RuleBlock = {
  id: "pola-data",
  claude: `## Pola Desain Database (berlaku selalu)

### Index
1. Setiap kolom yang sering dipakai di WHERE/JOIN/ORDER BY WAJIB punya index — terutama foreign key (mis. \`user_id\`) dan kolom filter utama. Tanpa index, query melambat drastis seiring data tumbuh.

### UUID & Timestamps
2. Primary key memakai \`uuid default gen_random_uuid()\`. DILARANG ID berurutan (1,2,3) untuk resource yang bisa diakses publik — mudah ditebak dan membocorkan skala bisnis.
3. Setiap tabel punya \`created_at\` dan \`updated_at\` (dengan trigger) — dasar audit, sorting newest-first, dan debugging.

### Soft Delete (untuk konten buatan pengguna)
4. Untuk data yang dibuat pengguna (postingan, pesanan, tiket), gunakan soft delete: tandai dengan \`deleted_at timestamptz\`, jangan \`delete\` fisik — supaya bisa dipulihkan dan jejaknya utuh (pola Gmail Trash / Amazon order history).
5. Semua query baca WAJIB memfilter \`deleted_at is null\`; policy RLS pun harus menyertakan kondisi ini.
6. Pengecualian penting: bila pengguna memakai HAK HAPUS data pribadi (UU PDP), data tersebut justru harus dihapus FISIK permanen.

### Audit Trail (WAJIB bila ada pembayaran atau data sensitif)
7. Perubahan penting (status pembayaran, perubahan data pribadi, perubahan role) dicatat ke tabel audit: siapa, kapan, entity apa, nilai lama → nilai baru.
8. Tabel audit hanya boleh INSERT — tidak boleh di-UPDATE atau di-DELETE oleh aplikasi.

### Counter (bila ada like/follow/view)
9. Jangan hitung \`COUNT(*)\` per request untuk angka populer; simpan counter terdenormalisasi (mis. \`likes_count\`) dan update secara atomik (\`set likes_count = likes_count + 1\`) atau lewat trigger.

### Status
10. Kolom status diberi check constraint berisi nilai yang diizinkan (mis. \`check (status in ('pending','paid','failed','refunded'))\`) — jangan biarkan string bebas masuk.`,
  cursor: `- Index every foreign key and primary filter column; no unindexed hot columns.
- UUIDs (gen_random_uuid) for public-facing primary keys; never sequential IDs.
- Every table has created_at + updated_at (trigger-maintained).
- User-generated content uses soft delete (deleted_at); all reads and RLS policies filter deleted_at is null; the UU PDP right-to-erasure still requires physical deletion.
- Payments/sensitive changes log to an insert-only audit table (who, when, entity, old → new).
- Popular counts use denormalized counters with atomic increments, not COUNT(*) per request.
- Status columns carry a check constraint of allowed values.`,
  lovable: `Database design patterns: index every foreign key and main filter column; use UUID primary keys and created_at/updated_at on every table; use soft delete (deleted_at) for user-generated content with deleted_at filtered everywhere (except physical deletion for UU PDP erasure requests); log payment/sensitive-data changes to an insert-only audit table; denormalize popular counters instead of COUNT per request; constrain status columns with check constraints.`,
};

const rbac: RuleBlock = {
  id: "rbac",
  claude: `## RBAC — Otorisasi Berbasis Peran (A01 Broken Access Control)

1. Autentikasi menjawab "siapa kamu"; otorisasi menjawab "apa yang boleh kamu lakukan" — keduanya dicek terpisah, di server, per request.
2. Role disimpan di database (kolom \`role\` pada profiles), BUKAN hanya di token atau state client. Keputusan otorisasi dibaca dari database/sumber terpercaya.
3. Setiap route/aksi khusus peran (mis. admin) WAJIB memverifikasi role di server sebelum menyentuh data — jangan andalkan UI yang menyembunyikan tombol.
4. Deny-by-default: jika role tidak dikenal atau kosong, tolak.
5. DILARANG ada endpoint yang menerima nilai role dari request body/query lalu mempercayainya (anti role-escalation). Perubahan role hanya lewat alur admin yang sah.
6. Uji selalu: akun pengguna biasa tidak boleh bisa memanggil endpoint admin, membaca data semua pengguna, atau mengubah role-nya sendiri.`,
  cursor: `- Authentication = who you are; authorization = what you may do; verify both server-side on every request (A01).
- Roles live in the database (profiles.role), never decided from client state or token claims alone.
- Every role-gated route re-checks the role on the server before touching data; hiding UI is not protection.
- Deny by default for unknown/empty roles; never accept role values from request payloads (anti role-escalation).
- Always test: a normal user cannot hit admin endpoints, read other users' data, or change their own role.`,
  lovable: `RBAC: store roles in the database (profiles.role); verify role server-side on every protected action; hide-UI is not a security control; never accept role values from the client; deny-by-default; test that a normal user cannot call admin endpoints or escalate their own role.`,
};

const auth: RuleBlock = {
  id: "auth",
  claude: `## Autentikasi (A07 Authentication Failures)

1. Password di-hash dengan bcrypt atau argon2id. DILARANG plain text, MD5, atau SHA-1.
2. Endpoint login diberi rate limiting; pertimbangkan lockout bertahap setelah percobaan berulang.
3. Pesan gagal login harus identik antara email yang terdaftar dan yang tidak (anti-enumeration).
4. Session memakai cookie httpOnly + Secure (atau mekanisme resmi framework seperti Supabase Auth).
5. Verifikasi email diaktifkan; aksi sensitif (ubah email, pembayaran) hanya terbuka untuk akun yang sudah terverifikasi.
6. Logout benar-benar memutus session di server.
7. Jika aplikasi memegang data sensitif, tawarkan/wajibkan MFA.`,
  cursor: `- Hash passwords with bcrypt/argon2id; plain text/MD5/SHA-1 forbidden.
- Rate-limit auth endpoints; add progressive lockout after repeated failures.
- Login errors must be identical whether or not the account exists (anti-enumeration).
- Sessions via httpOnly + Secure cookies or the framework's official auth (A07).
- Enable email verification; keep sensitive actions (change email, payments) limited to verified accounts only.
- Logout invalidates the session server-side; MFA for sensitive data.`,
  lovable: `Authentication hardening: bcrypt/argon2id password hashing only; rate-limited login with progressive lockout; identical generic error messages whether an account exists or not; secure httpOnly sessions; server-side logout invalidation.`,
};

const pii: RuleBlock = {
  id: "pii",
  claude: `## Data Pribadi & Supabase (A01/A04 + UU PDP)

1. Kumpulkan data pribadi seminimal mungkin (data minimization).
2. \`alter table ... enable row level security;\` WAJIB pada migration yang sama dengan \`create table\` — tidak ada tabel tanpa RLS.
3. Pola policy kepemilikan: \`using ((select auth.uid()) = user_id)\` — bentuk (select auth.uid()) lebih aman dan lebih cepat.
4. Policy ditujukan ke role \`authenticated\`, jangan biarkan \`anon\` mengandalkan RLS semata.
5. DILARANG mematikan RLS "supaya gampang di-dev".
6. Service role key hanya di sisi server; tidak pernah masuk bundle client atau \`NEXT_PUBLIC_\`.
7. Jangan pernah memakai \`user_metadata\` sebagai dasar keputusan otorisasi (bisa diubah pengguna).
8. Bucket storage bersifat private by default + policy per bucket; RPC/function database wajib punya pengecekan \`auth.uid()\`.
9. Batasi CORS di pengaturan Supabase hanya ke origin aplikasi.
10. Ikuti CHECKLIST-UU-PDP.md sebelum launch: consent, hak hapus, notifikasi 72 jam.`,
  cursor: `- Collect the minimum personal data necessary.
- Enable RLS in the same migration that creates each table; no table without RLS.
- Use the ownership pattern ((select auth.uid()) = user_id); target the authenticated role, never leave anon to RLS alone.
- Never disable RLS for development convenience.
- service_role key stays server-side; never in the client bundle or NEXT_PUBLIC_.
- Never base authorization decisions on user_metadata (user-controllable).
- Storage buckets private by default with per-bucket policies; database RPCs must check auth.uid(); restrict CORS to the app origin.
- Follow CHECKLIST-UU-PDP.md before launch.`,
  lovable: `Personal data + Supabase (UU PDP aware): minimize collected data; every table ships with Row Level Security in the same migration using the pattern ((select auth.uid()) = user_id) targeted at the authenticated role; never expose the service-role key to the client; never authorize based on user_metadata; storage buckets private by default; restrict CORS to the app origin; follow the UU PDP checklist before launch.`,
};

const payments: RuleBlock = {
  id: "payments",
  claude: `## Pembayaran (A08 Software/Data Integrity)

1. Pakai payment gateway resmi (mis. Midtrans/Mayar). DILARANG menyimpan data kartu sendiri.
2. Webhook pembayaran WAJIB diverifikasi signature-nya sebelum mengubah status apa pun.
3. Status pembayaran hanya berubah lewat webhook/callback terverifikasi — tidak pernah dari client.
4. Pakai idempotency key untuk operasi transaksi agar aman dari pemrosesan ganda.
5. Catat setiap perubahan status pembayaran di log audit.`,
  cursor: `- Use an official payment gateway (Midtrans/Mayar); never store card data.
- Verify webhook signatures before any state change.
- Payment status changes only via verified webhooks, never from the client (A08).
- Use idempotency keys for transaction operations; audit-log every status change.`,
  lovable: `Payments: official gateway only (Midtrans/Mayar), never store card data; verify webhook signatures; change payment status exclusively from verified webhooks; use idempotency keys and keep an audit log of status changes.`,
};

const uploads: RuleBlock = {
  id: "uploads",
  claude: `## Upload File

1. Validasi tipe (allowlist ekstensi/MIME) dan ukuran maksimum SEBELUM file disimpan.
2. Simpan dengan nama unik (UUID); jangan pakai nama asli dari user.
3. File yang diunggah tidak boleh bisa dieksekusi sebagai kode; sajikan dengan header yang aman (mis. \`Content-Disposition\`).
4. Jika ada budget, tambahkan pemindaian malware/basic sanity check untuk upload publik.`,
  cursor: `- Validate file type (allowlist) and max size before storing.
- Store uploads under unique generated names (UUID), never user-provided filenames.
- Serve uploads with safe headers so they cannot execute as code; consider malware scanning for public uploads.`,
  lovable: `File uploads: validate type and size before saving; store under UUID names; serve with headers that prevent execution; consider malware scanning for publicly served uploads.`,
};

export function collectBlocks(toggles: SecurityToggles): RuleBlock[] {
  const blocks: RuleBlock[] = [baseline, nextjs, polaApi, polaData];
  if (toggles.hasLogin) blocks.push(auth);
  if (toggles.hasRoles) blocks.push(rbac);
  if (toggles.hasPersonalData) blocks.push(pii);
  if (toggles.hasPayments) blocks.push(payments);
  if (toggles.hasFileUploads) blocks.push(uploads);
  return blocks;
}
