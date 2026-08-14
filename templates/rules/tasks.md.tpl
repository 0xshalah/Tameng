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
- [ ] Tes RBAC (bila ada role): akun user biasa memanggil endpoint admin — harus 403; user tidak bisa menaikkan role-nya sendiri.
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

### Pola API Production-Ready
- [ ] Pagination: limit di atas maksimum dipotong ke batas server; offset melewati ujung data mengembalikan daftar kosong, bukan error.
- [ ] Sorting/filtering: parameter di luar whitelist ditolak/diabaikan; tidak ada nama kolom mentah diteruskan ke query.
- [ ] Kontrak error: semua endpoint gagal mengembalikan `{ "error": { "code", "message" } }` dengan status HTTP yang benar (400/401/403/404/409/429/500).
- [ ] Verifikasi email aktif (bila ada login): aksi sensitif tidak bisa dipakai akun yang belum terverifikasi.
- [ ] Caching (bila dipakai): invalidasi teruji; data per-user tidak pernah tersaji ke user lain lewat cache.

### Pola Database
- [ ] Index: semua kolom FK dan filter utama punya index (cek via daftar index skema).
- [ ] Kolom status punya check constraint nilai yang valid — coba tulis status di luar daftar, harus ditolak database.
- [ ] Audit trail (bila ada pembayaran/data sensitif): perubahan penting tercatat (siapa, kapan, lama → baru); tabel audit tidak bisa di-update/delete lewat aplikasi.
- [ ] Soft delete (bila dipakai): data yang ditandai hapus tidak muncul di query biasa dan policy RLS; permintaan hak hapus UU PDP tetap menghapus fisik.
- [ ] Tidak ada resource publik ber-ID urut yang bisa ditebak (semua UUID).

### Keandalan & Standar Internasional
- [ ] Idempotensi: POST berside-effect dikirim dua kali dengan Idempotency-Key sama → hasil kedua identik (bukan duplikat); key berstatus processing → 409.
- [ ] Webhook (bila ada): event dengan timestamp > 5 menit → ditolak; event-ID duplikat → diproses sekali saja; signature dihitung dari raw body sebelum parse.
- [ ] Konkurensi: dua request paralel memperebutkan slot/stok terakhir → hanya SATU yang menang; tidak ada nilai negatif atau over-selling.
- [ ] Bentuk error semua endpoint mengikuti RFC 9457 (application/problem+json dengan type/title/status/detail) dan kode status HTTP benar.
- [ ] Mass assignment: client mengirim field terlarang (mis. role/is_admin) di body → field itu tidak tersimpan.
- [ ] Produksi: /health dan /health/ready menjawab; log terstruktur tanpa PII/secret; seluruh konfigurasi lewat env; tidak ada endpoint debug/usang yang terbuka.

### UI/UX & Notifikasi (Heuristics Nielsen + WCAG 4.1.3)
- [ ] Setiap aksi penting punya umpan balik ≤100ms; tidak ada alur buntu tanpa jalan keluar (batal/undo/kembali).
- [ ] Navigasi utama 3–5 item; satu CTA primer per layar; target sentuh primer ≥44×44px di mobile.
- [ ] Empty state menjelaskan langkah pertama + tombol aksi; tidak ada layar kosong polos.
- [ ] Toast hanya untuk konfirmasi ringan (bukan error kritis); durasi sesuai rumus (min 2 detik, max 7 detik); satu per layar; toast beraksi tidak auto-dismiss.
- [ ] Toast terjangkau screen reader: role="status" (polite) untuk rutin, role="alert" hanya error urgent; live region ada di DOM sebelum pesan ditulis; toast interaktif menjadi dialog dengan focus management.
- [ ] Dark patterns: tidak ada urgency palsu, consent pre-checked, alur batal yang dipersulit, atau confirmshaming; pembatalan semudah pendaftaran.
- [ ] Ukur: task success rate alur kritis (target ≥80%); bila memungkinkan uji SUS (target ≥68).

### Frontend & Aksesibilitas (WCAG 2.2 AA)
- [ ] Keyboard: seluruh fungsi bisa dipakai tanpa mouse (Tab/Enter/Space/Escape); indikator fokus terlihat jelas.
- [ ] Label: semua input punya label terhubung (bukan placeholder saja); pesan error terhubung ke field.
- [ ] Kontras teks minimal 4.5:1 — cek di mode terang DAN gelap (bila ada dark mode).
- [ ] Target sentuh semua elemen interaktif ≥ 24×24px dengan jarak antar target.
- [ ] Skip-link ke konten utama ada dan berfungsi; tidak ada interaksi yang hanya bisa drag.
- [ ] State lengkap terdesain: loading (skeleton meniru layout akhir), empty (pesan + aksi), error (alasan + retry); tidak ada spinner abadi; double-submit tercegah.
- [ ] Budget Core Web Vitals: LCP ≤ 2,5 detik, INP ≤ 200ms, CLS ≤ 0,1 (ukur di device/mobile sungguhan).

## Fase 4 — Checklist UU PDP

- [ ] Selesaikan seluruh item di `CHECKLIST-UU-PDP.md` sebelum menerima pengguna nyata.
