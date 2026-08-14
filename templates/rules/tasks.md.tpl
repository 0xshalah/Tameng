# Task Checklist — {{project_name}}

Kerjakan berurutan per milestone di PRD.md. Jangan loncat ke fase berikutnya
sebelum fase sebelumnya lolos verifikasinya.

## Fase 1 — Fondasi

- [ ] Jalankan `schema.sql` di SQL editor Supabase; pastikan semua tabel muncul dengan RLS aktif.
- [ ] Pasang file rules: `rules/CLAUDE.md` (Claude Code) dan/atau `rules/.cursorrules` (Cursor) di root proyek.
- [ ] Siapkan `.env` untuk semua secret; pastikan masuk `.gitignore`.

## Fase 2 — Functional Requirements (dari PRD.md §5)

{{requirement_tasks}}

Setiap item hanya boleh dicentang setelah SEMUA acceptance criteria-nya
terverifikasi lewat pengujian nyata, bukan asumsi.

## Fase 3 — Security Pass (WAJIB sebelum launch) — selaras OWASP Top 10:2025

### A01 Broken Access Control
- [ ] Tes IDOR: pakai akun kedua untuk membaca/mengubah data akun pertama lewat manipulasi ID — harus DITOLAK.
- [ ] Semua tabel: `rowsecurity = true` + policy yang benar; akses sebagai anon harus menghasilkan data kosong.

### A05 Injection
- [ ] Masukkan payload XSS (`<script>`, event handler) dan SQL injection (`' OR 1=1--`) ke semua input — harus dinetralkan.

### A02 Misconfiguration
- [ ] Produksi mengirim headers: CSP, HSTS, X-Frame-Options, X-Content-Type-Options.
- [ ] Tidak ada kredensial default atau halaman debug yang ikut terdeploy.

### A03 Supply Chain
- [ ] Scan secrets di seluruh repo + riwayat git (mis. gitleaks) — 0 temuan.
- [ ] Audit dependency (mis. `npm audit`) — 0 temuan critical/high yang belum ditangani.

### A04 Cryptographic Failures
- [ ] Semua trafik lewat HTTPS; tidak ada data sensitif tersimpan plain text.

### A07 Authentication Failures
- [ ] Pesan gagal login identik untuk email terdaftar maupun tidak (anti-enumeration).
- [ ] Rate limiting terpasang di endpoint login/publik dan terbukti bekerja.

### A09 Logging & Alerting
- [ ] Kejadian keamanan penting tercatat di log; pastikan TIDAK ada secret/PII di log.

### A10 Exceptional Conditions
- [ ] Error yang dilihat pengguna generik; stack trace tidak bocor ke browser.

## Fase 4 — Checklist UU PDP

- [ ] Selesaikan seluruh item di `CHECKLIST-UU-PDP.md` sebelum menerima pengguna nyata.
