import type { SecurityToggles } from "@/lib/ai/types";

export interface RuleBlock {
  id: string;
  claude: string;
  cursor: string;
  lovable: string;
}

const baseline: RuleBlock = {
  id: "baseline",
  claude: `## Aturan Dasar (berlaku selalu)

1. Secrets tidak pernah ditulis di kode; hanya lewat environment variable.
2. File \`.env\` wajib masuk \`.gitignore\` — jangan pernah commit secret.
3. Semua query database memakai API terparameterisasi atau ORM. DILARANG merangkai string SQL dari input user.
4. Semua input user divalidasi di server: tipe, panjang, format.
5. DILARANG memakai \`eval()\`, \`new Function()\`, atau \`innerHTML\` dengan konten dari user.
6. Pesan error ke user harus generik; detail teknis hanya di log server.
7. Versi dependency dikunci lewat lockfile; sebelum menginstal package apa pun, verifikasi keberadaannya di registry resmi (risiko slopsquatting).`,
  cursor: `- Never write secrets in source code; environment variables only. Ensure .env files are gitignored.
- Parameterized queries / ORM only; never concatenate user input into SQL.
- Validate all user input on the server: type, length, format.
- No eval(), no new Function(), no innerHTML with user-generated content.
- Generic error messages to users; technical details in server logs only.
- Respect the lockfile; verify a package exists on the official registry before installing it.`,
  lovable: `Baseline security for the whole app: secrets only via environment variables; every database query parameterized; every user input validated on the server; no eval()/innerHTML with user content; generic error messages to users; dependencies pinned via lockfile.`,
};

const auth: RuleBlock = {
  id: "auth",
  claude: `## Autentikasi

1. Password di-hash dengan bcrypt atau argon2id. DILARANG plain text, MD5, atau SHA-1.
2. Endpoint login diberi rate limiting.
3. Pesan gagal login tidak boleh membocorkan apakah email terdaftar atau tidak.
4. Session memakai mekanisme resmi framework/library (mis. cookie httpOnly atau Supabase Auth).`,
  cursor: `- Hash passwords with bcrypt or argon2id; plain text/MD5/SHA-1 forbidden.
- Rate-limit authentication endpoints.
- Login errors must not reveal whether an email is registered.
- Use the framework's official session/auth mechanism (httpOnly cookies or Supabase Auth).`,
  lovable: `Authentication security: hash passwords with bcrypt/argon2id only; rate-limit the login endpoint; login error messages must be identical whether or not the account exists; use Supabase Auth for sessions.`,
};

const pii: RuleBlock = {
  id: "pii",
  claude: `## Data Pribadi & UU PDP

1. Kumpulkan data pribadi seminimal mungkin (data minimization).
2. \`alter table ... enable row level security;\` langsung pada migration yang sama dengan \`create table\`.
3. Setiap tabel berisi data user punya policy yang membatasi akses hanya untuk pemiliknya (\`auth.uid()\`).
4. DILARANG mematikan RLS "supaya gampang di-dev".
5. Service role key hanya dipakai di sisi server, tidak pernah dikirim ke browser.
6. Ikuti CHECKLIST-UU-PDP.md sebelum launch: consent, hak hapus, notifikasi 72 jam.`,
  cursor: `- Collect the minimum personal data necessary.
- Enable RLS in the same migration that creates each table.
- Every table holding user data must have owner-only policies (auth.uid()).
- Never disable RLS for development convenience.
- Service-role keys stay on the server; never shipped to the browser.
- Follow CHECKLIST-UU-PDP.md before launch.`,
  lovable: `Personal data handling (Indonesia UU PDP): minimize collected data; enable Row Level Security on every table and add owner-only policies using auth.uid(); never expose the service-role key to the client; follow the UU PDP checklist before launch.`,
};

const payments: RuleBlock = {
  id: "payments",
  claude: `## Pembayaran

1. Pakai payment gateway resmi (mis. Midtrans). DILARANG menyimpan data kartu sendiri.
2. Webhook pembayaran wajib diverifikasi dengan signature dari gateway.
3. Status pembayaran hanya berubah lewat webhook/callback terverifikasi, bukan dari client.`,
  cursor: `- Use an official payment gateway (e.g. Midtrans); never store card data.
- Verify webhook signatures from the gateway before processing.
- Payment status changes only via verified webhook/callback, never from the client.`,
  lovable: `Payments: integrate an official gateway (Midtrans) and never store card data; verify webhook signatures; update payment status only from verified webhook callbacks.`,
};

const uploads: RuleBlock = {
  id: "uploads",
  claude: `## Upload File

1. Validasi tipe dan ukuran maksimum file sebelum disimpan.
2. Simpan dengan nama unik (UUID); jangan pakai nama asli dari user.
3. File yang diunggah tidak boleh bisa dieksekusi sebagai kode.`,
  cursor: `- Validate file type and maximum size before storing uploads.
- Store uploads under unique generated names (UUID), never the user-provided filename.
- Uploaded files must never be executable as code.`,
  lovable: `File uploads: validate type and max size before saving; store under unique UUID names; serve uploads with headers that prevent execution.`,
};

export function collectBlocks(toggles: SecurityToggles): RuleBlock[] {
  const blocks: RuleBlock[] = [baseline];
  if (toggles.hasLogin) blocks.push(auth);
  if (toggles.hasPersonalData) blocks.push(pii);
  if (toggles.hasPayments) blocks.push(payments);
  if (toggles.hasFileUploads) blocks.push(uploads);
  return blocks;
}
