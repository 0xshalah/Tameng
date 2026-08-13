# Task Checklist — {{project_name}}

Kerjakan berurutan. Jangan loncat ke fase berikutnya sebelum fase
sebelumnya selesai dan terverifikasi.

## Fase 1 — Fondasi

- [ ] Jalankan `schema.sql` di SQL editor Supabase; pastikan semua tabel muncul dengan RLS aktif.
- [ ] Pasang file rules: `rules/CLAUDE.md` (Claude Code) dan/atau `rules/.cursorrules` (Cursor) di root proyek.
- [ ] Siapkan `.env` untuk semua secret; pastikan masuk `.gitignore`.

## Fase 2 — Fitur (dari PRD)

{{story_tasks}}

## Fase 3 — Security Pass (WAJIB sebelum launch)

- [ ] Semua tabel: `rowsecurity = true` + policy sesuai pemilik data.
- [ ] Tidak ada secret di kode atau riwayat git (scan dengan gitleaks atau cari manual).
- [ ] Tes IDOR: akses data user lain memakai akun berbeda — harus ditolak.
- [ ] Endpoint login / publik ter-rate-limit.
- [ ] Validasi input berjalan di server untuk semua form.
- [ ] Audit dependency bersih dari temuan kritis.
- [ ] Checklist UU PDP (`CHECKLIST-UU-PDP.md`) selesai.
