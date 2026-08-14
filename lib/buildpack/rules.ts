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
14. Kegagalan tidak boleh membuka akses lebih luas atau membocorkan data (fail secure).

### Anti Mass-Assignment, SSRF, & Sumber Tak Terpercaya (OWASP API 2023)
15. Setiap endpoint hanya menerima FIELD yang diizinkan (whitelist, mis. via skema validasi). DILARANG mem-bind body mentah langsung ke database — client tidak boleh menulis field terlarang seperti role/is_admin (anti mass-assignment / BOPLA).
16. DILARANG melakukan fetch server-side ke URL yang berasal dari input pengguna tanpa validasi ketat/allowlist (anti-SSRF).
17. Data yang datang dari API pihak ketiga diperlakukan sebagai INPUT TAK TERPERCAYA — validasi sama seperti input pengguna sebelum disimpan/dipakai.`,
  cursor: `- Server-side ownership/authorization checks on every request (A01); deny-by-default (no trust of UI state).
- Parameterized queries / ORM only; escape all user-derived output; no eval()/innerHTML with user content (A05).
- Every endpoint accepts only whitelisted fields (schema-validated); never bind raw body to the database (anti mass-assignment/BOPLA).
- No server-side fetch of user-supplied URLs without strict validation (SSRF).
- Third-party API data is untrusted input; validate before use.
- Security headers on in production: CSP, HSTS, X-Frame-Options, nosniff (A02).
- Lockfile pinned; verify package existence before installing (anti-slopsquatting); run dependency audit before deploy (A03).
- Secrets via environment variables only; .env gitignored; HTTPS everywhere; no plaintext-sensitive storage (A04).
- Log security events (failed login, denied access); never log secrets or personal data (A09).
- Generic user-facing errors; stack traces in server logs only; failures must never widen access (A10).`,
  lovable: `Apply OWASP Top 10:2025 plus API security essentials across the whole app: deny-by-default access control with server-side ownership checks; parameterized queries and escaped output (no eval/innerHTML); whitelisted request fields only (never bind raw body to the database); never fetch user-supplied URLs server-side; treat third-party API data as untrusted; security headers enabled; pinned dependencies; env-only secrets; security event logging without PII; generic error responses with stack traces kept server-side.`,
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

### Pagination & Listing
1. Endpoint daftar TIDAK BOLEH mengembalikan semua baris tanpa batas. Wajib pagination dengan batas maksimum limit di server (mis. 100).
2. Pilih pola per jenis daftar: OFFSET untuk daftar sederhana/jarang berubah; CURSOR untuk feed atau daftar besar yang sering berubah (stabil, tanpa duplikat/lompat). Konsisten per endpoint — jangan campur aduk.
3. Nilai pagination dari client divalidasi; offset melewati ujung data mengembalikan daftar kosong dengan struktur yang sama — bukan error.

### Sorting & Filtering
4. Kolom dan arah sorting harus lewat WHITELIST di server; parameter di luar whitelist ditolak atau diabaikan — jangan pernah meneruskan nama kolom mentah ke query (risiko injeksi & kebocoran struktur).
5. Filter dari client dipetakan eksplisit ke kondisi query yang diizinkan; tidak ada "filter bebas" ke kolom sembarangan.

### Kontrak Error — RFC 9457 Problem Details
6. Semua endpoint API yang gagal mengembalikan Problem Details sesuai **RFC 9457** (penerus RFC 7807): media type \`application/problem+json\` dengan field \`type\` (URI kelas error), \`title\` (ringkasan singkat), \`status\` (kode HTTP), dan \`detail\` (penjelasan kejadian ini). Contoh: \`{ "type": "https://app.example/errors/insufficient-funds", "title": "Saldo tidak cukup", "status": 422, "detail": "..." }\`.
7. Gunakan status HTTP yang benar (400 input, 401/403 akses, 404 tidak ada, 409 konflik, 422 validasi, 429 rate limit, 500 server). DILARANG mengembalikan stack trace atau detail internal di \`detail\`, di environment apa pun.

### Versioning & Kontrak
8. API untuk pihak lain diberi versi di URL (\`/v1/...\`); perubahan breaking = versi baru — jangan mengubah skema diam-diam. Untuk API internal cukup sepakati satu bentuk kontrak dan jaga konsistensinya.

### Caching (bila perlu)
9. Boleh pakai caching (Redis/Upstash/Cloudflare) untuk data read-heavy, tapi wajib ada strategi invalidasi yang jelas; data per-user di-cache dengan key per-user — jangan pernah menyajikan cache lintas pengguna untuk data pribadi.`,
  cursor: `- List endpoints must paginate (server-enforced max limit); offset for simple lists, cursor for feeds/large volatile lists; never unbounded rows; offset past the end returns an empty list with the same shape.
- Sorting uses a server-side whitelist of columns/directions; filters map only to explicitly allowed conditions; never pass raw column names into queries.
- All API errors follow RFC 9457 Problem Details (application/problem+json: type/title/status/detail) with correct HTTP status codes (400/401/403/404/409/422/429/500); no stack traces in responses.
- Versioned APIs (/v1/...) for anything consumed by others; breaking changes bump the version.
- Cache only with explicit invalidation; per-user data uses per-user cache keys.`,
  lovable: `Production API patterns: every list endpoint paginates with a server-enforced maximum limit (offset for simple lists, cursor for feeds/large volatile lists); sorting restricted to a server-side whitelist; filters limited to explicitly allowed fields; all errors follow RFC 9457 Problem Details (application/problem+json with type/title/status/detail) with correct status codes and no stack traces; versioned paths for external APIs; caching only with clear invalidation and per-user keys.`,
};

const polaKeandalan: RuleBlock = {
  id: "pola-keandalan",
  claude: `## Pola Keandalan — Idempotensi, Webhook, Retries (berlaku selalu)

### Idempotency (wajib untuk POST berside-effect: pesanan, pembayaran, email)
1. Endpoint yang memicu efek samping menerima header \`Idempotency-Key\` (UUID v4 dari client).
2. Simpan key di tabel dedup yang punya unique constraint; klaim key dengan \`INSERT ... ON CONFLICT DO NOTHING\` DI DALAM transaksi yang sama dengan operasi bisnisnya ("first writer wins" — tanpa race SELECT-then-INSERT).
3. Jika key sudah ada dan statusnya \`completed\`: kembalikan respons yang tersimpan (jangan proses ulang). Jika masih \`processing\`: kembalikan 409 agar client menunggu/polling — jangan dieksekusi dua kali.
4. Bersihkan key lama secara berkala (mis. TTL 24 jam) — tabel dedup bukan log abadi.

### Webhook (menerima notifikasi gateway pembayaran, dll.)
5. Verifikasi signature WAJIB memakai SDK resmi provider (mis. \`constructEvent\`) — DILARANG meracik HMAC manual.
6. Signature dihitung dari RAW BODY sebelum JSON di-parse; parse hanya setelah signature valid.
7. Tolak event dengan timestamp lebih lama dari 5 menit (anti-replay).
8. Simpan event-ID yang sudah diproses (tabel \`webhook_log\` unique); event duplikat → jawab 200 tanpa memproses ulang (provider memakai at-least-once delivery).
9. Endpoint webhook tetap diberi rate limiting; jalur webhook dikecualikan dari CSRF middleware (keamanannya dari signature).
10. Secret webhook hanya lewat env; saat rotasi, terima dua secret berbarengan selama masa transisi.

### Retries & Background Jobs
11. Panggilan eksternal yang gagal transient di-retry dengan exponential backoff + jitter; bedakan error transient (retry) vs permanen (jangan retry).
12. Setiap background job HARUS idempoten — queue itu at-least-once; job bisa jalan dua kali tanpa kesalahan siapa pun.
13. Pesan yang gagal berulang dikirim ke dead-letter (DLQ) untuk diselidiki — jangan biarkan memblokir antrean utama.`,
  cursor: `- Endpoints with side effects require an Idempotency-Key header; claim keys atomically via INSERT ... ON CONFLICT DO NOTHING inside the same transaction; completed keys replay the stored response; processing keys return 409; TTL ~24h.
- Webhooks: verify via the provider SDK (never hand-rolled HMAC); verify against the raw body before parsing; reject timestamps older than 5 minutes; dedupe by event ID (respond 200 to duplicates); rate-limit the endpoint; exclude from CSRF middleware; secrets env-only with overlapping rotation.
- Retries use exponential backoff + jitter; distinguish transient vs permanent failures.
- Every background job is idempotent (queues deliver at-least-once); poison messages go to a dead-letter queue, never blocking the main queue.`,
  lovable: `Reliability patterns: side-effect endpoints require Idempotency-Key headers with an atomic dedupe insert inside the business transaction (replay stored responses for completed keys, 409 while processing); webhooks verified with the provider SDK against the raw body, rejecting events older than 5 minutes and deduplicating by event ID; retries use exponential backoff with jitter and distinguish transient from permanent failures; background jobs are idempotent with a dead-letter queue for poison messages.`,
};

const polaKonkurensi: RuleBlock = {
  id: "pola-konkurensi",
  claude: `## Pola Konkurensi — Anti Double-Booking & Race Condition (berlaku selalu)

1. Sumber daya yang diperebutkan (slot booking, stok, kursi, kuota) WAJIB punya unique constraint di database sebagai pertahanan pertama — mis. unik per pasangan (resource_id, slot_time).
2. Perubahan status kritis hanya terjadi dalam transaksi. Bila perlu mengunci baris: \`SELECT ... FOR UPDATE\` lalu update lalu commit — semuanya satu transaksi; jangan tahan kunci sambil melakukan pekerjaan berat.
3. Untuk traffic tinggi, alternatif yang lebih skalabel: optimistic locking — tambah kolom \`version\`, update dengan \`UPDATE ... SET version = version + 1 WHERE id = ... AND version = ...\`; jika rowcount 0 berarti ada yang mendahului → retry sekali atau beri tahu pengguna.
4. Update kuantitas selalu atomik: \`SET sisa = sisa - 1 WHERE sisa > 0\`. DILARANG pola read-modify-write (baca → hitung di aplikasi → tulis): dua request paralel akan sama-sama membaca nilai lama dan menyebabkan over-selling.
5. Uji dengan dua request paralel yang memperebutkan unit terakhir — hanya satu yang boleh menang.`,
  cursor: `- Contended resources (booking slots, stock, seats) must have a unique constraint as the first line of defense.
- Critical status changes happen inside transactions; lock rows with SELECT ... FOR UPDATE when needed and keep locked sections tiny.
- For high traffic use optimistic locking (version column + conditional UPDATE; rowcount 0 = retry or inform).
- Quantity updates are atomic (SET sisa = sisa - 1 WHERE sisa > 0); never read-modify-write.
- Test with two parallel requests fighting over the last unit — exactly one must win.`,
  lovable: `Concurrency safety: unique constraints on contended resources (slots, stock, seats); critical status changes inside transactions with SELECT ... FOR UPDATE where needed; optimistic locking with a version column for high-traffic paths; atomic quantity updates (SET sisa = sisa - 1 WHERE sisa > 0) and never read-modify-write; verify with parallel-request tests that exactly one booking wins.`,
};

const produksi: RuleBlock = {
  id: "produksi",
  claude: `## Standar Produksi — 12-Factor (berlaku selalu)

1. Semua konfigurasi lewat environment variable — tidak ada URL/credential/config yang di-hardcode di kode.
2. Proses aplikasi stateless: state hidup di database/cache, bukan di memori proses — supaya aman direstart dan diskalakan.
3. Log ditulis ke stdout dalam format terstruktur (JSON) dan TIDAK memuat PII atau secret; penyimpanan/rotasi log urusan platform.
4. Sediakan endpoint kesehatan: \`/health\` (liveness) dan \`/health/ready\` (readiness — mengecek koneksi penting seperti database).
5. Aplikasi berhenti dengan anggun (graceful shutdown): hentikan menerima request baru, selesaikan yang sedang berjalan, baru keluar — jangan memotong transaksi di tengah.
6. Lingkungan dev/staging/prod harus sedekat mungkin (parity); satu-satunya perbedaan antar lingkungan adalah nilai env.
7. Bila aplikasi membuka API untuk pihak ketiga: dokumentasikan kontraknya dengan OpenAPI (contract-first: kontrak disepakati dulu, kode menyusul) dan jangan tinggalkan endpoint usang/debug yang tak terdokumentasi.`,
  cursor: `- All configuration via environment variables; nothing hardcoded.
- Stateless processes: state lives in the database/cache, never in process memory.
- Structured JSON logs to stdout with no PII or secrets.
- Provide /health (liveness) and /health/ready (readiness with dependency checks).
- Graceful shutdown: stop accepting new work, finish in-flight requests, then exit.
- Dev/prod parity; environments differ only by env values.
- Public APIs documented with OpenAPI (contract-first); no undocumented legacy/debug endpoints.`,
  lovable: `Production standards (12-factor): env-only configuration; stateless processes; structured JSON logs to stdout without PII or secrets; /health and /health/ready endpoints; graceful shutdown; dev/prod parity; OpenAPI documentation for any externally consumed API and no undocumented endpoints.`,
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

const polaFrontend: RuleBlock = {
  id: "pola-frontend",
  claude: `## Pola Frontend — Standar Internasional (berlaku selalu)

### Arsitektur Rendering (Next.js App Router)
1. Server Components adalah DEFAULT; tulis \`"use client"\` hanya di komponen yang benar-benar butuh interaktivitas/state/browser API. Komponen client diposisikan sebagai LEAF (ujung pohon), bukan pembungkus halaman.
2. Data diambil di Server Components; komponen client hanya menerima props yang serializable.
3. Mutasi lewat Server Actions (form); endpoint publik (webhook, API eksternal) lewat Route Handlers.

### State Management
4. Pisahkan jenis state: data dari server = urusan caching/server (jangan disimpan di store client); state UI lokal = useState/useReducer; state yang bisa dibookmark = URL (searchParams); form = form library + Zod.
5. DILARANG menduplikasi data server ke store client lalu sinkronisasi manual (sumber data basi paling umum).
6. DILARANG fetch data awal lewat \`useEffect\` bila bisa dilakukan di Server Component/action.

### Form
7. Setiap form divalidasi dengan skema Zod yang SAMA di client dan di server (Server Action memvalidasi ulang — jangan percaya client).
8. Error ditampilkan per-field dengan pesan spesifik, input punya label nyata (bukan placeholder saja), dan tombol submit dicegah dari double-submit (disabled saat pending).

### Loading, Empty, & Error (semua wajib didesain)
9. Decision tree umpan balik: < 1 detik = tanpa loader (maksimal state tombol); 1–3 detik = spinner kecil + label; 3–10 detik = skeleton atau progress; > 10 detik = progress + opsi cancel.
10. Skeleton meniru bentuk layout akhir (dimensi sama) supaya tidak ada layout shift; jangan flash loader untuk aksi yang selesai dalam milidetik.
11. Hasil kosong punya empty state yang menjelaskan + aksi berikutnya; kegagalan punya pesan jelas + tombol retry; tidak ada spinner abadi tanpa jalan keluar.
12. Optimistic update hanya untuk aksi berisiko rendah (like, toggle) dan WAJIB rollback otomatis bila server menolak.

### Aksesibilitas — WCAG 2.2 AA (standar internasional; wajib hukum di beberapa yurisdiksi)
13. Semantic HTML dulu (button asli, bukan div yang diklik; heading berurutan; landmark header/main/footer); atribut \`lang\` di html.
14. Setiap input punya label yang terhubung; pesan error terhubung ke field; navigasi keyboard penuh dengan indikator fokus yang terlihat.
15. Target sentuh minimal 24×24px dengan jarak antar target; kontras teks minimal 4.5:1 (cek mode terang DAN gelap).
16. Sediakan skip-link ke konten utama; jangan buat interaksi yang hanya bisa drag (beri alternatif klik/tap); hormati \`prefers-reduced-motion\`.

### Performa — Budget Core Web Vitals
17. LCP ≤ 2,5 detik: preload aset hero, font \`display=swap\`, gambar dioptimasi (next/image, ukuran sesuai, format modern), konten utama dirender server.
18. INP ≤ 200ms: JavaScript secukupnya; komponen berat dibuat lazy; jangan blokir main thread dengan kerja panjang.
19. CLS ≤ 0,1: semua media punya dimensi eksplisit; konten dinamis (skeleton, banner, iklan) diberi ruang sejak awal; font tidak menyebabkan lompatan.

### Design System
20. Warna/spacing/radius/elevasi memakai token semantik (\`--color-surface-primary\`, bukan nilai mentah) — supaya dark/light mode tinggal menukar token, bukan stylesheet terpisah.
21. Jika ada dark mode: jangan sekadar membalik warna; verifikasi kontras di kedua mode dan transisi mode 200–300ms (tanpa animasi saat load awal, hormati reduced-motion).`,
  cursor: `- Server Components by default; "use client" only for interactive leaf components; serializable props; data fetched server-side.
- State taxonomy: server data stays in server/caching layer (never duplicated into client stores); local UI state = useState/useReducer; shareable state = URL; forms = form library + Zod; no initial fetch in useEffect.
- Forms validate with one Zod schema on BOTH client and server; per-field error messages; real labels; submit disabled while pending.
- Loading feedback ladder: <1s none; 1-3s inline spinner+label; 3-10s skeleton/progress; 10s+ progress+cancel; skeletons mirror final layout; empty states explain + offer next action; errors include retry; optimistic updates only for low-risk actions with automatic rollback.
- WCAG 2.2 AA: semantic HTML and real buttons; every input labeled; full keyboard navigation with visible focus; touch targets >= 24x24px; text contrast >= 4.5:1 in both themes; skip-link; no drag-only interactions; respect prefers-reduced-motion.
- Core Web Vitals budget: LCP <= 2.5s (preload hero, font swap, optimized images, server-rendered main content); INP <= 200ms (lazy heavy components, lean JS); CLS <= 0.1 (explicit media dimensions, reserved space for dynamic content).
- Semantic design tokens for color/spacing/radius/elevation; dark mode swaps tokens only; verify contrast in both modes with 200-300ms mode transitions.`,
  lovable: `Frontend standards: server-render the main content and keep client components interactive leaves; never duplicate server data into client state; validate every form with one shared Zod schema on both client and server with per-field errors and no double submits; design every loading state (skeletons mirroring final layout), empty state (message + next action), and error state (clear message + retry), using optimistic updates only for low-risk actions with rollback; meet WCAG 2.2 AA (semantic HTML, labeled inputs, keyboard navigation with visible focus, >=24px touch targets, 4.5:1 contrast in both themes, skip-link, reduced-motion support); stay within Core Web Vitals budgets (LCP <=2.5s, INP <=200ms, CLS <=0.1) via preloads, font swap, optimized images, explicit media dimensions; use semantic design tokens so dark mode only swaps token values.`,
};

const polaUiux: RuleBlock = {
  id: "pola-uiux",
  claude: `## Pola UI/UX — Heuristics, Kognitif, Toast, & Anti Dark Patterns (berlaku selalu)

### Heuristics Nielsen (versi actionable)
1. Setiap aksi mendapat umpan balik jelas dalam ≤100ms (state tombol, indikator proses, hasil).
2. Konsisten: istilah, warna, posisi, dan perilaku elemen sama di seluruh aplikasi.
3. Pengguna selalu punya jalan keluar (batal, undo, kembali) — tidak ada alur buntu.
4. Error dicegah sebelum terjadi: konfirmasi aksi destruktif, batasan input, default aman.
5. Recognition, bukan recall: tampilkan pilihan (dropdown, saran, riwayat) — jangan paksa menghafal.
6. Satu layar = satu tujuan; setiap elemen harus melayani tujuan itu, sisanya hapus (minimalisme fungsional).
7. Pesan error menjelaskan APA yang salah dan CARA memperbaikinya — bukan kode teknis.
8. Pengguna mahir dapat shortcut tanpa mengganggu pemula.
9. Bantuan kontekstual dekat titik bingung (tooltip/hint), bukan terkubur di halaman bantuan.
10. Bahasa sistem = bahasa pengguna, bukan jargon internal.

### Hukum Kognitif
11. Navigasi utama maksimal 3–5 item (Miller's Law); sisanya di menu sekunder.
12. Satu CTA primer per layar (Hick's Law); aksi lain menjadi secondary/ghost.
13. Target sentuh aksi primer minimal 44×44px di mobile (batas bawah WCAG 24×24px) dengan jarak antar target yang cukup.
14. Progressive disclosure sebagai default alur kompleks: tampilkan yang relevan untuk langkah sekarang, sisanya on-demand. Untuk produk AI: tampilkan output dulu, reasoning kemudian, kontrol terakhir.

### Onboarding & Empty State
15. Nilai produk harus terlihat dalam 10 detik pertama; minta izin/data hanya setelah nilai terbukti.
16. Empty state = ajakan aksi (jelaskan + tombol langkah pertama), bukan layar kosong.

### Toast / Notifikasi Ringan
17. Toast hanya untuk konfirmasi ringan dan status proses (tersimpan, ekspor selesai) — DILARANG untuk error kritis atau keputusan penting; untuk itu pakai pesan inline yang tidak hilang, banner, atau dialog.
18. Durasi: rumus ≈ 50ms × jumlah karakter, minimum 2 detik, maksimum 7 detik; pesan >140 karakter tidak boleh auto-dismiss. Animasi masuk 200–400ms, keluar 700–1500ms. Toast beraksi (Undo/Retry) tidak auto-dismiss; toast negatif tidak auto-fade.
19. Satu toast per layar (yang baru mengganti); desktop bottom-right, mobile top-center atau bottom full-width; jangan menutupi konten penting atau navigasi.
20. Aksesibilitas (WCAG 4.1.3 Status Messages): toast diumumkan lewat ARIA live region TANPA memindah fokus — rutin pakai \`role="status"\`/\`aria-live="polite"\`, hanya error urgent yang \`role="alert"\`. Live region harus sudah ada di DOM sebelum pesan ditulis. Toast berisi tombol/link bukan live region — jadikan dialog dengan focus management.

### Anti Dark Patterns (wajib — risiko hukum EU DFA/FTC bila dilanggar)
21. DILARANG: urgency/scarcity palsu, consent pre-checked (harus opt-in), alur pembatalan yang dipersulit (roach motel), confirmshaming, forced continuity, iklan yang disamarkan sebagai konten.
22. Membatalkan harus semudah mendaftarkan; harga dan syarat ditampilkan SEBELUM pembayaran, bukan setelahnya.

### Metrik UX (ukur, jangan klaim)
23. Target: task success rate ≥80% pada alur kritis; SUS ≥68 (ideal >75); error rate turun dari waktu ke waktu. Ukur lewat uji sederhana sebelum mengklaim "user-friendly".`,
  cursor: `- Nielsen: feedback <=100ms on every action; consistent terms/colors/placement; always an exit (cancel/undo/back); prevent errors with confirmations + safe defaults; recognition over recall; one goal per screen; errors state what went wrong and how to fix; power-user shortcuts; contextual help; user's language, no jargon.
- Cognitive: max 3-5 primary nav items (Miller); one primary CTA per screen (Hick); primary touch targets >=44x44px mobile (WCAG floor 24px); progressive disclosure by default (AI products: output first, reasoning next, controls last).
- Onboarding shows value within 10 seconds; permissions only after value; empty states prompt the first action.
- Toasts for light confirmations only; never for critical errors/decisions (use inline/banner/dialog); duration ~50ms per character (min 2s, max 7s; >140 chars never auto-dismiss); enter 200-400ms / exit 700-1500ms; one toast at a time (new replaces); desktop bottom-right, mobile top-center/bottom full-width; toasts with actions never auto-dismiss; negative toasts don't auto-fade.
- WCAG 4.1.3: announce toasts via ARIA live regions without moving focus; role="status"/polite routine, role="alert" urgent only; live region in DOM before text; interactive toasts become dialogs with focus management.
- Dark patterns banned (EU DFA/FTC legal risk): fake urgency/scarcity, pre-checked consent, roach-motel cancellation, confirmshaming, forced continuity, disguised ads; cancel as easy as subscribe; terms shown before payment.
- UX targets: task success >=80% critical flows; SUS >=68; measure before claiming usability.`,
  lovable: `UI/UX standards: every action gets feedback within 100ms; consistent terms, colors and placement everywhere; every flow has an exit (cancel/undo/back); prevent errors with confirmations and safe defaults; recognition over recall; one goal and one primary CTA per screen; nav limited to 3-5 items; primary touch targets >=44px on mobile; progressive disclosure (AI outputs shown first, reasoning then controls); value visible within 10 seconds; empty states prompt the first action. Toasts only for light confirmations — never critical errors (inline/banner/dialog instead) — with duration ~50ms/character (min 2s max 7s), one at a time, bottom-right on desktop / top-center on mobile, never auto-dismissing toasts with actions, announced via role="status"/polite live regions (role="alert" for urgent errors only, region mounted before text). Dark patterns banned: no fake urgency, no pre-checked consent, no hard-to-cancel flows, no confirmshaming; cancellation as easy as signup; terms before payment. Measure task success >=80% on critical flows before claiming usability.`,
};

export function collectBlocks(toggles: SecurityToggles): RuleBlock[] {
  const blocks: RuleBlock[] = [
    baseline,
    nextjs,
    polaApi,
    polaKonkurensi,
    polaKeandalan,
    polaData,
    produksi,
    polaFrontend,
    polaUiux,
  ];
  if (toggles.hasLogin) blocks.push(auth);
  if (toggles.hasRoles) blocks.push(rbac);
  if (toggles.hasPersonalData) blocks.push(pii);
  if (toggles.hasPayments) blocks.push(payments);
  if (toggles.hasFileUploads) blocks.push(uploads);
  return blocks;
}
