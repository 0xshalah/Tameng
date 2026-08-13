# Security Rules — Tameng Baseline Pack

Taruh file ini di root project kamu. Claude Code membacanya otomatis dan
mengikuti aturan di bawah selama menulis kode.

Versi: 1.0 (2026) — dibagikan gratis oleh Tameng.

## Golden Rules (tidak boleh ditawar)

1. Secrets tidak pernah ditulis di kode. API key, token, dan password hanya
   lewat environment variable (`.env`).
2. `.env` wajib masuk `.gitignore`. Jangan pernah commit file berisi secret.
3. Semua query database menggunakan API terparameterisasi atau ORM.
   DILARANG menggabung string SQL dengan input user.
4. Semua input user divalidasi di server. Jangan pernah percaya data dari
   client.
5. DILARANG memakai `eval()`, `new Function()`, atau `innerHTML` dengan
   konten yang berasal dari user.
6. Error yang ditampilkan ke user harus generik. Stack trace hanya di log
   server.

## Authentication

- Password di-hash dengan bcrypt atau argon2id. DILARANG menyimpan plain
  text, MD5, atau SHA-1.
- Session memakai mekanisme resmi framework/library (cookie httpOnly).
- Pesan gagal login tidak boleh membocorkan apakah email terdaftar.
- Endpoint login wajib dipakaikan rate limiting.

## Supabase (jika dipakai)

- Setiap tabel baru langsung diikuti
  `alter table <nama> enable row level security;` pada migration yang sama.
- Setiap tabel berisi data user harus punya policy yang membatasi
  read/write hanya untuk pemiliknya (`auth.uid()`).
- DILARANG mematikan RLS "supaya gampang di-dev".
- Service role key hanya dipakai di sisi server, tidak pernah dikirim ke
  browser.

## API & Input

- Validasi tipe, panjang, dan format semua input di server sebelum dipakai.
- Jawaban error memakai pesan generik; detail teknis hanya di log.
- Upload file: validasi tipe + ukuran maksimum, simpan dengan nama unik,
  dan jangan pernah dieksekusi sebagai kode.
- Semua endpoint publik yang menulis data diberi rate limiting.

## Dependencies

- Versi dependency dikunci lewat lockfile; jangan update otomatis tanpa
  review.
- Jangan menginstal package yang namanya hanya "disarankan" AI tanpa
  mengecek keberadaannya di registry resmi (risiko slopsquatting).
- Jalankan audit dependency sebelum deploy.

## Security Pass — checklist sebelum launch

- [ ] Semua tabel database punya RLS aktif + policy yang benar
- [ ] Tidak ada secret di kode atau di riwayat git (cari dengan gitleaks)
- [ ] Tes IDOR: coba akses data user lain memakai akun berbeda — harus gagal
- [ ] Login endpoint di-rate-limit
- [ ] Audit dependency dijalankan dan bersih dari temuan kritis

---

Pack ini adalah baseline. Untuk spec lengkap yang menyesuaikan arsitektur
aplikasimu (PRD + schema + rules per tool), ikuti waitlist Tameng.
