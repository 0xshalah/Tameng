# Aturan Development — {{project_name}}

File ini dibaca otomatis oleh Claude Code. Semua aturan di bawah WAJIB
dipatuhi selama menulis kode untuk proyek ini. Standarnya: **OWASP Top
10:2025** — aturan bertanda MUST tidak boleh dilanggar dalam bentuk apa pun.

## Konteks Proyek

Ide aplikasi: {{idea_summary}}

Fitur inti versi pertama: {{core_feature}}
Pengguna utama: {{target_user}}

{{security_blocks}}

## Sebelum Menyelesaikan Fitur Apa Pun

1. Verifikasi acceptance criteria PRD.md untuk requirement yang sedang dikerjakan — lewat tes nyata, bukan klaim.
2. Konfirmasi tidak ada secret di diff yang akan di-commit.
3. Konfirmasi setiap tabel baru punya RLS aktif + policy yang benar.
4. Jalankan Security Pass pada tasks.md sebelum fitur dianggap selesai.
