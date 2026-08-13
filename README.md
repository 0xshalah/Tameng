# Tameng

PRD + security Build Pack generator untuk app bikinan AI. Ide → PRD terstruktur + aturan keamanan siap tempel untuk Cursor, Claude Code, dan Lovable + checklist UU PDP.

Dokumen penting: `PRD.md` (spek produk, source of truth fitur) dan `DESIGN.md` (design system, source of truth visual). Baca keduanya sebelum mengubah kode.

## Setup

```bash
npm install
cp .env.example .env.local   # isi kredensial Supabase
npm run dev
```

Jalankan `supabase/migrations/0001_waitlist.sql` di SQL editor project Supabase kamu (tabel dibuat dengan RLS aktif; hanya anon INSERT yang diizinkan).

## Fase

- Phase 1 (sekarang): landing page + waitlist (FR-001, FR-002)
- Phase 2: generator core — clarification chat + PRD (FR-003, FR-004)
- Phase 3–7: lihat PRD.md §12

## Konvensi

Aturan pengembangan ada di PRD.md §13. Next.js 16: baca `node_modules/next/dist/docs/` sebelum menyentuh pola framework (lihat AGENTS.md).
