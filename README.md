# Tameng

PRD + security Build Pack generator untuk app bikinan AI. Ide → PRD terstruktur + aturan keamanan siap tempel untuk Cursor, Claude Code, dan Lovable + checklist UU PDP.

Dokumen penting: `PRD.md` (spek produk) dan `DESIGN.md` (design system). Baca keduanya sebelum mengubah kode.

## Status

Semua phase PRD §12 selesai (1–7): landing + waitlist, generator (mock provider), Build Pack 7-file dengan schema.sql + RLS, gerbang email + rate limit, analytics event tanpa cookie, OG image, sitemap/robots, security headers.

## Setup

```bash
npm install
cp .env.example .env.local   # isi kredensial Supabase + DATABASE_URL + ADMIN_*
npm run dev
```

Migration: `node scripts/apply-migrations.mjs` (butuh env `DB_PASSWORD`; runner memakai tabel `schema_migrations` sehingga aman dijalankan ulang).

## Rute

| Rute | Fungsi |
|------|--------|
| `/` | Landing page + waitlist |
| `/generate` | Wizard: ide → klarifikasi → security interview → PRD → download Build Pack |
| `/admin` | Dashboard internal (passcode dari `ADMIN_PASSCODE`) |
| `/api/security-pack` | Lead magnet ZIP gratis |
| `/api/buildpack` | POST: Build Pack lengkap (gerbang email + rate limit 3/IP/24 jam) |

## Env

- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` — project Supabase
- `DATABASE_URL` — koneksi Postgres langsung (server-only, untuk admin & rate limit)
- `ADMIN_PASSCODE`, `ADMIN_SALT` — proteksi /admin
- `NEXT_PUBLIC_SITE_URL` — domain produksi (untuk sitemap/OG/robots)
- LLM: `GROQ_API_KEY` / `GEMINI_API_KEY` — pasang untuk provider asli (lihat `lib/ai/provider.ts`); tanpa itu generator memakai mock

## Konvensi

Aturan pengembangan ada di PRD.md §13. Next.js 16: baca `node_modules/next/dist/docs/` sebelum menyentuh pola framework (lihat AGENTS.md).

## Deploy (Vercel)

1. Push repo ke GitHub.
2. Import project di Vercel (framework terdeteksi otomatis).
3. Isi semua env di atas di Vercel → Project Settings → Environment Variables.
4. Set `NEXT_PUBLIC_SITE_URL` = domain Vercel kamu.
5. Deploy; jalankan ulang migration bila ada yang baru.
