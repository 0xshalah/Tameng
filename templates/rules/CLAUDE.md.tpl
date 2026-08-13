# Aturan Development — {{project_name}}

File ini dibaca otomatis oleh Claude Code. Semua aturan di bawah WAJIB
dipatuhi selama menulis kode untuk proyek ini.

## Konteks Proyek

Ide aplikasi: {{idea_summary}}

Fitur inti versi pertama: {{core_feature}}
Pengguna utama: {{target_user}}

{{security_blocks}}

## Sebelum Menyelesaikan Fitur Apa Pun

1. Konfirmasi tidak ada secret di diff yang akan di-commit.
2. Konfirmasi setiap tabel baru punya RLS aktif + policy yang benar.
3. Jalankan pengecekan keamanan pada checklist di tasks.md (Security Pass).
