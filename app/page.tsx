import { WaitlistForm } from "./waitlist-form";

const buildPackTree = `buildpack/
├─ PRD.md                  # spesifikasi produk
├─ rules/
│  ├─ CLAUDE.md            # aturan keamanan (Claude Code)
│  └─ .cursorrules         # aturan keamanan (Cursor)
├─ prompt-lovable.md       # mega-prompt siap tempel
├─ schema.sql              # skema DB + RLS policies
├─ tasks.md                # checklist + Security Pass
└─ CHECKLIST-UU-PDP.md     # kepatuhan data pribadi`;

const redlineSample = `WAJIB:
- Password: bcrypt/argon2, jangan pernah plain text
- Query DB: parameterized only, no string concat
- Supabase: RLS AKTIF di SEMUA tabel
- Validasi semua input di server
- Secrets di .env, tidak boleh masuk git`;

const stats = [
  {
    value: "98%",
    chip: "RENAN",
    chipType: "pink" as const,
    label:
      "app hasil AI yang dipindai peneliti punya minimal satu celah keamanan",
  },
  {
    value: "6x",
    chip: "LONJAKAN",
    chipType: "pink" as const,
    label: "CVE yang bersumber dari kode AI, hanya dalam dua bulan (2026)",
  },
  {
    value: "2%",
    chip: "DENDA",
    chipType: "pink" as const,
    label:
      "dari pendapatan tahunan — sanksi maksimal pelanggaran UU PDP Indonesia",
  },
];

const features = [
  {
    title: "PRD yang bisa dieksekusi AI",
    body: "Ide mentah jadi spesifikasi terstruktur: user stories, prioritas MoSCoW, skema data. Bukan dokumen pajangan — kontrak kerja untuk AI agent kamu.",
  },
  {
    title: "Security rules tertanam",
    body: "Aturan OWASP + Supabase RLS ditanamkan langsung ke CLAUDE.md, .cursorrules, dan prompt Lovable. AI kamu bekerja dengan standar — bukan asal jadi.",
  },
  {
    title: "Checklist UU PDP",
    body: "App kamu menyimpan data orang Indonesia? Checklist consent, hak hapus, dan notifikasi 72 jam — dalam bahasa yang kamu pahami.",
  },
];

const steps = [
  {
    n: "01",
    title: "Ceritakan idemu",
    body: "Satu paragraf cukup. Tameng bertanya balik seperti product manager.",
  },
  {
    n: "02",
    title: "Jawab security interview",
    body: "Empat toggle: ada login? data pribadi? pembayaran? file upload? Aturan menyesuaikan otomatis.",
  },
  {
    n: "03",
    title: "Tempel dan build",
    body: "Download Build Pack, tempel ke tool favoritmu, dan mulai coding dengan standar keamanan sejak baris pertama.",
  },
];

export default function Home() {
  return (
    <>
      <header className="border-b border-hairline bg-night/80">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <a
            href="#"
            className="font-display text-xl font-bold tracking-tight text-white"
          >
            TAMENG<span className="text-lime">.</span>
          </a>
          <nav className="hidden items-center gap-6 text-[15px] font-medium text-muted-dark sm:flex">
            <a href="#fitur" className="transition-colors hover:text-white">
              Fitur
            </a>
            <a href="#kenapa" className="transition-colors hover:text-white">
              Kenapa Tameng
            </a>
            <a
              href="#waitlist"
              className="rounded-lg bg-white px-4 py-2 text-sm font-bold uppercase tracking-[0.2px] text-ink transition-colors hover:bg-cloud"
            >
              Gabung Waitlist
            </a>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="bg-starfield bg-ink">
          <div className="mx-auto max-w-6xl px-6 py-24 lg:py-32">
            <p className="text-[15px] font-medium uppercase tracking-[0.2px] text-viol-mid">
              PRD + Security Build Pack untuk AI Coding
            </p>
            <h1 className="mt-6 max-w-3xl font-display text-5xl font-bold leading-[1.1] tracking-tight sm:text-6xl lg:text-7xl">
              App bikinan AI bisa jalan. Tapi sudah{" "}
              <span className="rounded bg-lime px-3 text-ink">AMAN</span>?
            </h1>
            <p className="mt-8 max-w-2xl text-lg leading-10 text-muted-dark">
              Tameng mengubah ide aplikasimu menjadi PRD lengkap plus Build
              Pack: aturan keamanan siap tempel untuk Cursor, Claude Code, dan
              Lovable. Standar keamanan tertanam sejak planning — sebelum satu
              baris kode ditulis.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <a
                href="#waitlist"
                className="rounded-lg bg-white px-6 py-3 text-sm font-bold uppercase tracking-[0.2px] text-ink transition-colors hover:bg-cloud"
              >
                Gabung Waitlist
              </a>
              <a
                href="#fitur"
                className="rounded-lg bg-white/[0.08] px-6 py-3 text-sm font-medium uppercase tracking-[0.2px] text-white transition-colors hover:bg-white/15"
              >
                Lihat Isi Build Pack
              </a>
            </div>
            <div className="mt-16 grid gap-6 lg:grid-cols-2">
              <div className="rounded-lg border border-hairline bg-night p-5">
                <p className="mb-3 font-mono text-xs text-viol-mid">
                  tameng-buildpack.zip
                </p>
                <pre className="overflow-x-auto font-mono text-[13px] leading-6 text-muted-dark">
                  <code>{buildPackTree}</code>
                </pre>
              </div>
              <div className="rounded-lg border border-hairline bg-night p-5">
                <p className="mb-3 font-mono text-xs text-viol-mid">
                  rules/CLAUDE.md (cuplikan)
                </p>
                <pre className="overflow-x-auto font-mono text-[13px] leading-6 text-muted-dark">
                  <code>{redlineSample}</code>
                </pre>
              </div>
            </div>
          </div>
        </section>

        <section id="kenapa" className="bg-night">
          <div className="mx-auto max-w-6xl px-6 py-24">
            <h2 className="max-w-2xl font-display text-4xl font-medium leading-[1.1] tracking-tight">
              AI meng-generate aplikasimu. Tapi tidak meng-generate{" "}
              <span className="rounded bg-pink px-3 text-ink">KEAMANANNYA</span>
            </h2>
            <div className="mt-14 grid gap-6 sm:grid-cols-3">
              {stats.map((s) => (
                <div
                  key={s.value}
                  className="rounded-lg border border-hairline bg-ink p-8"
                >
                  <p className="font-display text-6xl font-bold tracking-tight">
                    {s.value}
                  </p>
                  <span
                    className={`mt-4 inline-block rounded px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.25px] text-ink ${
                      s.chipType === "pink" ? "bg-pink" : "bg-lime"
                    }`}
                  >
                    {s.chip}
                  </span>
                  <p className="mt-3 text-[15px] leading-relaxed text-muted-dark">
                    {s.label}
                  </p>
                </div>
              ))}
            </div>
            <p className="mt-8 text-sm text-muted-dark">
              Sumber: scan Symbiotic Sec terhadap 1.072 app vibe coding (Jun
              2026); Vibe Security Radar, Georgia Tech (Mar 2026); UU No. 27
              Tahun 2022 tentang Pelindungan Data Pribadi.
            </p>
          </div>
        </section>

        <section id="fitur" className="bg-starfield bg-ink">
          <div className="mx-auto max-w-6xl px-6 py-24">
            <p className="text-[15px] font-medium uppercase tracking-[0.2px] text-viol-mid">
              Isi Build Pack
            </p>
            <h2 className="mt-4 max-w-2xl font-display text-4xl font-medium leading-[1.1] tracking-tight">
              Satu paket, semua yang dibutuhkan AI agentmu
            </h2>
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {features.map((f) => (
                <div
                  key={f.title}
                  className="rounded-2xl border border-hairline bg-night p-8"
                >
                  <h3 className="font-display text-xl font-medium">{f.title}</h3>
                  <p className="mt-3 leading-8 text-muted-dark">{f.body}</p>
                </div>
              ))}
            </div>
            <div className="mt-20 grid gap-6 md:grid-cols-3">
              {steps.map((s) => (
                <div key={s.n} className="flex gap-4">
                  <span className="font-mono text-sm text-lime">{s.n}</span>
                  <div>
                    <h3 className="text-lg font-semibold">{s.title}</h3>
                    <p className="mt-2 leading-relaxed text-muted-dark">
                      {s.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="waitlist" className="bg-white">
          <div className="mx-auto max-w-6xl px-6 py-24">
            <div className="mx-auto max-w-2xl">
              <p className="text-[15px] font-medium uppercase tracking-[0.2px] text-viol">
                Early Access
              </p>
              <h2 className="mt-4 font-display text-4xl font-medium leading-[1.1] tracking-tight text-ink">
                Jadilah yang pertama{" "}
                <span className="rounded bg-lime px-2 text-ink">MEMAGARI</span>{" "}
                aplikasimu
              </h2>
              <p className="mt-6 text-lg leading-relaxed text-muted-light">
                Tameng sedang dibangun. Tinggalkan emailmu — kami kirim akses
                awal dan Build Pack keamanan gratis begitu launch.
              </p>
              <div className="mt-8">
                <WaitlistForm />
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-night">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-12 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-display text-lg font-bold tracking-tight">
            TAMENG<span className="text-lime">.</span>
          </p>
          <p className="text-sm text-muted-dark">
            Standar keamanan tertanam sejak planning. Dibuat di Indonesia.
          </p>
        </div>
      </footer>
    </>
  );
}
