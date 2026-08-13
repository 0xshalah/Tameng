import { Logo } from "./logo";
import { Mascot } from "./mascot";
import { NavUser } from "./components/nav-user";
import { WaitlistForm } from "./waitlist-form";
import Link from "next/link";

const stats = [
  {
    value: "98%",
    chip: "RENTAN",
    label:
      "app bikinan AI ternyata punya minimal satu celah keamanan. Iya, sebanyak itu.",
  },
  {
    value: "6x",
    chip: "LONJAKAN",
    label:
      "CVE yang berasal dari kode AI, cuma dalam dua bulan (data 2026).",
  },
  {
    value: "2%",
    chip: "DENDA",
    label:
      "dari pendapatan tahunan kalau kena kasus UU PDP. Serius, nggak lucu.",
  },
];

const beforeItems = [
  "RLS Supabase mati — data pelanggan bisa diintip siapa aja",
  "API key nyelip di kode client, siap dipungut orang",
  "Password dibandingin plain text. Ya gitu deh",
  "Endpoint login bebas tanpa rate limiting",
];

const afterItems = [
  "RLS nyala di semua tabel + policy khusus empunya data",
  "Secrets aman di .env, kecek sebelum setiap commit",
  "Password di-hash bcrypt/argon2, nggak disimpen mentah",
  "Login & endpoint publik dipasangin rate limiting",
  "Checklist Security Pass sebelum launch, tinggal centang",
];

const features = [
  {
    n: "01",
    title: "PRD yang beneran bisa dieksekusi AI",
    body: "Ceritain idemu, nanti jadi spesifikasi rapi: user stories, prioritas, skema data. Bukan dokumen buat dipajang — tapi kontrak kerja buat AI agent kamu.",
  },
  {
    n: "02",
    title: "Aturan keamanan langsung tertanam",
    body: "Rules OWASP + RLS Supabase otomatis masuk ke CLAUDE.md, .cursorrules, dan prompt Lovable. Jadi AI kamu ngoding pakai standar, bukan asal jalan.",
  },
  {
    n: "03",
    title: "Checklist UU PDP, versi manusia",
    body: "App kamu nyimpen data orang Indonesia? Tenang — ada checklist consent, hak hapus data, dan notifikasi 72 jam, ditulis pakai bahasa yang kamu ngerti.",
  },
];

const steps = [
  {
    n: "01",
    title: "Ceritain idemu",
    body: "Satu paragraf cukup. Nanti Tameng nanya-nanya balik, kayak lagi ngobrol sama PM.",
  },
  {
    n: "02",
    title: "Jawab 4 pertanyaan security",
    body: "Ada login? Nyimpen data pribadi? Ada pembayaran? Ada upload file? Aturannya nyesuaikan sendiri, kamu tinggal lanjut.",
  },
  {
    n: "03",
    title: "Tempel, terus build",
    body: "Download Build Pack, tempel ke tool favoritmu, lanjut ngoding dengan standar keamanan dari baris pertama.",
  },
];

const faqs = [
  {
    q: "Emang AI nggak bisa bikin kode aman sendiri?",
    a: "Jujur aja, nggak bisa diandalkan. AI itu ngejar kode yang jalan, bukan yang aman. Kalau nggak diarahin, RLS sering kelewat, validasi lupa, secret malah ditulis di kode. Riset 2026 nemu 98% app AI punya minimal satu celah. Tameng kasih standarnya sebelum kamu mulai ngetik.",
  },
  {
    q: "Bedanya sama rules bawaan Cursor atau Claude Code apa?",
    a: "Rules bawaan itu generik — dia nggak tahu app kamu nyimpen data apa, ada pembayaran atau nggak, kena regulasi apa. Tameng nyesuaikan aturan sama arsitektur app kamu, sampai ke policy RLS per tabel dan checklist UU PDP.",
  },
  {
    q: "Ini bisa gantiin audit security atau pentest?",
    a: "Nggak, dan kami nggak bakal klaim gitu. Tameng itu pencegahan dari tahap planning + standar selama development. Kalau app kamu udah produksi dengan data sensitif atau pembayaran, audit profesional tetap perlu. Kami mending jujur dari awal.",
  },
  {
    q: "Tool apa aja yang didukung?",
    a: "Cursor dan Claude Code (lewat file rules), Lovable dan Bolt (lewat prompt pack). Stack andalan: Next.js + Supabase — combo paling umum buat para vibe coder.",
  },
  {
    q: "Ide app-ku disimpan nggak?",
    a: "Waitlist cuma nyimpen email kamu. Nanti waktu generatornya jalan, idemu diproses jadi spec dan nggak disimpen mentah di database kami. Sama kayak aturan yang kami wajibin ke app yang kamu bangun: data secukupnya aja.",
  },
  {
    q: "Berapa harganya?",
    a: "Security Pack baseline? Gratis, selamanya. Generator Build Pack nanti pakai model freemium waktu launch — yang join waitlist dapat akses duluan, gratis.",
  },
];

const plans = [
  {
    name: "Gratis",
    price: "Rp0",
    period: "selamanya",
    tagline: "Buat ngerasain dulu",
    features: [
      "Security Pack baseline (CLAUDE.md + .cursorrules)",
      "Generator PRD — lihat hasilnya dulu",
      "3 Build Pack per 24 jam",
    ],
    cta: "Ambil Gratis",
    href: "#gratis",
    featured: false,
  },
  {
    name: "Satu Paket",
    price: "Rp29.000",
    period: "sekali bayar",
    tagline: "Sekali bayar, milikmu selamanya",
    features: [
      "Build Pack penuh 7 file — PRD oleh AI sungguhan",
      "schema.sql + RLS policies otomatis",
      "Checklist UU PDP per aplikasimu",
      "Rules ikut update versi terbaru",
    ],
    cta: "Join Waitlist",
    href: "#waitlist",
    featured: true,
  },
  {
    name: "Langganan",
    price: "Rp79.000",
    period: "per bulan",
    tagline: "Buat yang serius shipping",
    features: [
      "Build Pack tanpa batas",
      "Semua fitur tier Satu Paket",
      "Prioritas akses fitur baru",
      "Support prioritas",
    ],
    cta: "Join Waitlist",
    href: "#waitlist",
    featured: false,
  },
];

const treeRows: { prefix: string; name: string; comment?: string }[] = [
  { prefix: "", name: "buildpack/" },
  { prefix: "├─ ", name: "PRD.md", comment: "# spesifikasi produk" },
  { prefix: "├─ ", name: "rules/" },
  {
    prefix: "│  ├─ ",
    name: "CLAUDE.md",
    comment: "# aturan keamanan (Claude Code)",
  },
  {
    prefix: "│  └─ ",
    name: ".cursorrules",
    comment: "# aturan keamanan (Cursor)",
  },
  {
    prefix: "├─ ",
    name: "prompt-lovable.md",
    comment: "# mega-prompt siap tempel",
  },
  {
    prefix: "├─ ",
    name: "schema.sql",
    comment: "# skema DB + RLS policies",
  },
  {
    prefix: "├─ ",
    name: "tasks.md",
    comment: "# checklist + Security Pass",
  },
  {
    prefix: "└─ ",
    name: "CHECKLIST-UU-PDP.md",
    comment: "# kepatuhan data pribadi",
  },
];

function WindowDots() {
  return (
    <span className="flex items-center gap-1.5" aria-hidden="true">
      <span className="h-2.5 w-2.5 rounded-full bg-pink" />
      <span className="h-2.5 w-2.5 rounded-full bg-lime" />
      <span className="h-2.5 w-2.5 rounded-full bg-viol-mid" />
    </span>
  );
}

function CodePanelTitle({ children }: { children: string }) {
  return (
    <div className="flex items-center gap-3 border-b border-hairline px-5 py-3">
      <WindowDots />
      <p className="font-mono text-xs text-viol-mid">{children}</p>
    </div>
  );
}

function RuleLine({ lead, mark, rest }: {
  lead: string;
  mark?: string;
  rest?: string;
}) {
  return (
    <div className="whitespace-pre">
      <span className="text-cloud">{lead}</span>
      {mark ? <span className="font-bold text-lime">{mark}</span> : null}
      {rest ? <span className="text-cloud">{rest}</span> : null}
    </div>
  );
}

export default function Home() {
  return (
    <>
      <header className="sticky top-0 z-50 border-b border-hairline bg-night/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Logo />
          <nav className="flex items-center gap-6">
            <div className="hidden items-center gap-6 text-[15px] font-medium text-muted-dark sm:flex">
              <Link href="/generate" className="transition-colors hover:text-white">
                Generator
              </Link>
              <a href="#fitur" className="transition-colors hover:text-white">
                Fitur
              </a>
              <a href="#kenapa" className="transition-colors hover:text-white">
                Kenapa Tameng
              </a>
              <a href="#cara-kerja" className="transition-colors hover:text-white">
                Cara Kerja
              </a>
              <a href="#faq" className="transition-colors hover:text-white">
                FAQ
              </a>
            </div>
            <NavUser />
            <a
              href="#waitlist"
              className="rounded-md bg-white px-4 py-2 text-sm font-bold uppercase tracking-[0.2px] text-ink transition-all duration-200 hover:bg-cloud hover:shadow-[0_4px_16px_-4px_rgba(194,239,78,0.4)]"
            >
              Gabung
            </a>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="bg-starfield bg-ink">
          <div className="relative mx-auto max-w-6xl px-6 pb-24 pt-20 lg:pb-32 lg:pt-28">
            <Mascot className="pointer-events-none absolute -top-8 right-4 hidden w-28 rotate-6 lg:block" />
            <div className="max-w-4xl">
              <p className="text-[15px] font-medium uppercase tracking-[0.2px] text-viol-mid">
                PRD + Security Build Pack buat yang ngoding pakai AI
              </p>
              <h1 className="mt-6 font-display text-4xl font-bold leading-[1.35] tracking-normal sm:text-6xl lg:text-7xl">
                App bikinan AI emang bisa jalan. Tapi udah{" "}
                <span className="whitespace-nowrap rounded bg-lime px-3 py-1 text-ink">
                  AMAN
                </span>{" "}
                belum?
              </h1>
              <p className="mt-8 max-w-2xl text-lg leading-8 text-muted-dark sm:leading-10">
                Sini, Tameng bantu. Ide aplikasimu diubah jadi PRD lengkap
                plus Build Pack — aturan keamanan siap tempel buat Cursor,
                Claude Code, dan Lovable. Biar AI kamu ngoding dengan standar,
                bukan asal jadi.
              </p>
              <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
                <a
                  href="#waitlist"
                  className="animate-glow rounded-md bg-white px-6 py-3 text-center text-sm font-bold uppercase tracking-[0.2px] text-ink transition-colors hover:bg-cloud"
                >
                  Gabung Waitlist
                </a>
                <a
                  href="#fitur"
                  className="rounded-md bg-white/[0.08] px-6 py-3 text-center text-sm font-medium uppercase tracking-[0.2px] text-white transition-colors hover:bg-white/15"
                >
                  Kepoin Build Pack-nya
                </a>
              </div>
            </div>

            <div className="mt-16 grid gap-6 lg:grid-cols-2">
              <div className="flex flex-col rounded-lg border border-hairline bg-night">
                <CodePanelTitle>tameng-buildpack.zip</CodePanelTitle>
                <div className="flex-1 overflow-x-auto p-5 font-mono text-[13px] leading-6">
                  {treeRows.map((r, i) => (
                    <div key={i} className="whitespace-pre">
                      <span className="text-muted-dark">{r.prefix}</span>
                      <span className={r.prefix === "" ? "font-bold text-white" : "text-cloud"}>
                        {r.name}
                      </span>
                      {r.comment ? (
                        <span className="text-viol-mid"> {r.comment}</span>
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex flex-col rounded-lg border border-hairline bg-night">
                <CodePanelTitle>rules/CLAUDE.md (cuplikan)</CodePanelTitle>
                <div className="flex-1 overflow-x-auto p-5 font-mono text-[13px] leading-6">
                  <div className="whitespace-pre font-bold text-lime">
                    WAJIB:
                  </div>
                  <RuleLine
                    lead="- Password: "
                    mark="bcrypt/argon2"
                    rest=", jangan pernah plain text"
                  />
                  <RuleLine
                    lead="- Query DB: "
                    mark="parameterized only"
                    rest=", no string concat"
                  />
                  <RuleLine
                    lead="- Supabase: "
                    mark="RLS AKTIF"
                    rest=" di SEMUA tabel"
                  />
                  <RuleLine lead="- Validasi semua input di " mark="server" />
                  <RuleLine
                    lead="- Secrets di "
                    mark=".env"
                    rest=", tidak boleh masuk git"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="kenapa" className="border-t border-hairline bg-night">
          <div className="mx-auto max-w-6xl px-6 py-24">
            <div className="max-w-3xl">
              <p className="text-[15px] font-medium uppercase tracking-[0.2px] text-viol-mid">
                Kenapa harus kepikiran?
              </p>
              <h2 className="mt-4 font-display text-3xl font-medium leading-[1.35] tracking-normal sm:text-4xl">
                AI kamu ngodingnya ngebut. Mikirin{" "}
                <span className="whitespace-nowrap rounded bg-pink px-2 text-ink">
                  KEAMANANNYA
                </span>
                ? Nggak.
              </h2>
            </div>
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {stats.map((s) => (
                <div
                  key={s.value}
                  className="card-hover flex flex-col rounded-lg border border-hairline bg-ink p-8"
                >
                  <span className="self-start rounded bg-pink px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.25px] text-ink">
                    {s.chip}
                  </span>
                  <p className="mt-5 font-display text-6xl font-bold tracking-tight">
                    {s.value}
                  </p>
                  <p className="mt-4 leading-relaxed text-muted-dark">
                    {s.label}
                  </p>
                </div>
              ))}
            </div>
            <p className="mt-8 max-w-4xl text-sm leading-relaxed text-muted-dark/80">
              Sumber: scan Symbiotic Sec terhadap 1.072 app vibe coding (Juni
              2026); Vibe Security Radar, Georgia Tech (Maret 2026); UU No. 27
              Tahun 2022 tentang Pelindungan Data Pribadi.
            </p>
          </div>
        </section>

        <section
          id="fitur"
          className="border-t border-hairline bg-starfield bg-ink"
        >
          <div className="mx-auto max-w-6xl px-6 py-24">
            <div className="max-w-3xl">
              <p className="text-[15px] font-medium uppercase tracking-[0.2px] text-viol-mid">
                Isi Build Pack-nya
              </p>
              <h2 className="mt-4 font-display text-3xl font-medium leading-[1.12] tracking-tight sm:text-4xl">
                Satu paket, beres semua
              </h2>
            </div>
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {features.map((f) => (
                <div
                  key={f.n}
                  className="card-hover flex flex-col rounded-lg border border-hairline bg-night p-8"
                >
                  <span className="font-mono text-sm text-lime">{f.n}</span>
                  <h3 className="mt-4 font-display text-xl font-medium">
                    {f.title}
                  </h3>
                  <p className="mt-3 leading-8 text-muted-dark">{f.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="bukti" className="border-t border-hairline bg-night">
          <div className="mx-auto max-w-6xl px-6 py-24">
            <div className="max-w-3xl">
              <p className="text-[15px] font-medium uppercase tracking-[0.2px] text-viol-mid">
                Real-nya gimana?
              </p>
              <h2 className="mt-4 font-display text-3xl font-medium leading-[1.12] tracking-tight sm:text-4xl">
                Ide sama. Hasilnya? Beda jauh
              </h2>
            </div>
            <div className="mt-12 grid gap-6 lg:grid-cols-2">
              <div className="card-hover rounded-lg border border-hairline bg-ink p-8">
                <span className="inline-block rounded bg-pink px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.25px] text-ink">
                  Tanpa Tameng
                </span>
                <p className="mt-6 rounded-md bg-night p-4 font-mono text-[13px] leading-6 text-muted-dark">
                  &quot;Bikinkan app booking barbershop. Ada login dan
                  database pelanggan.&quot;
                </p>
                <ul className="mt-6 space-y-3">
                  {beforeItems.map((item) => (
                    <li
                      key={item}
                      className="flex gap-3 leading-relaxed text-muted-dark"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-1 font-mono text-sm text-pink"
                      >
                        ✕
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="card-hover rounded-lg border border-viol-deep bg-viol-deep/25 p-8">
                <span className="inline-block rounded bg-lime px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.25px] text-ink">
                  Pake Tameng
                </span>
                <p className="mt-6 rounded-md bg-night p-4 font-mono text-[13px] leading-6 text-muted-dark">
                  Ide yang sama + Build Pack Tameng
                </p>
                <ul className="mt-6 space-y-3">
                  {afterItems.map((item) => (
                    <li
                      key={item}
                      className="flex gap-3 leading-relaxed text-white"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-1 font-mono text-sm text-lime"
                      >
                        ✓
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section id="cara-kerja" className="border-t border-hairline bg-ink">
          <div className="mx-auto max-w-6xl px-6 py-24">
            <div className="max-w-3xl">
              <p className="text-[15px] font-medium uppercase tracking-[0.2px] text-viol-mid">
                Gampangnya gitu
              </p>
              <h2 className="mt-4 font-display text-3xl font-medium leading-[1.12] tracking-tight sm:text-4xl">
                3 langkah. Nggak perlu jadi security engineer
              </h2>
            </div>
            <ol className="mt-12 grid gap-6 md:grid-cols-3">
              {steps.map((s, i) => (
                <li
                  key={s.n}
                  className="card-hover relative rounded-lg border border-hairline bg-night p-8"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-viol-deep font-mono text-xs font-bold text-white">
                      {i + 1}
                    </span>
                    <h3 className="font-display text-lg font-medium">
                      {s.title}
                    </h3>
                  </div>
                  <p className="mt-4 leading-relaxed text-muted-dark">
                    {s.body}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section
          id="faq"
          className="relative border-t border-hairline bg-night"
        >
          <Mascot className="pointer-events-none absolute -top-14 right-10 hidden w-20 -rotate-6 md:block" />
          <div className="mx-auto max-w-6xl px-6 py-24">
            <div className="max-w-3xl">
              <p className="text-[15px] font-medium uppercase tracking-[0.2px] text-viol-mid">
                Tanya-tanya dulu, boleh
              </p>
              <h2 className="mt-4 font-display text-3xl font-medium leading-[1.12] tracking-tight sm:text-4xl">
                Yang sering ditanyain
              </h2>
            </div>
            <div className="mt-12 max-w-3xl">
              {faqs.map((f) => (
                <details
                  key={f.q}
                  className="group border-b border-hairline py-6"
                >
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <span
                      aria-hidden="true"
                      className="mt-0.5 shrink-0 font-mono text-lime transition-transform duration-200 group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <p className="mt-4 leading-relaxed text-muted-dark">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section
          id="pricing"
          className="border-t border-cloud bg-white"
        >
          <div className="mx-auto max-w-6xl px-6 py-24">
            <div className="max-w-3xl">
              <p className="text-[15px] font-medium uppercase tracking-[0.2px] text-viol">
                Harga
              </p>
              <h2 className="mt-4 font-display text-3xl font-medium leading-[1.2] tracking-tight text-ink sm:text-4xl">
                Lebih murah daripada kena breach
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-muted-light">
                Mulai gratis, bayar cuma kalau butuh yang penuh. Pembayaran
                aktif segera — anggota waitlist dapat akses awal plus harga
                early-bird.
              </p>
            </div>
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {plans.map((p) => (
                <div
                  key={p.name}
                  className={`card-hover flex flex-col rounded-2xl border p-8 ${
                    p.featured
                      ? "border-night bg-night text-white"
                      : "border-cloud bg-white text-ink"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-xl font-medium">
                      {p.name}
                    </h3>
                    {p.featured && (
                      <span className="rounded bg-lime px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.25px] text-ink">
                        Populer
                      </span>
                    )}
                  </div>
                  <p
                    className={`mt-2 text-sm ${p.featured ? "text-muted-dark" : "text-muted-light"}`}
                  >
                    {p.tagline}
                  </p>
                  <p className="mt-6 font-display text-4xl font-bold tracking-tight">
                    {p.price}
                    <span
                      className={`ml-2 text-sm font-normal ${p.featured ? "text-muted-dark" : "text-muted-light"}`}
                    >
                      {p.period}
                    </span>
                  </p>
                  <ul className="mt-6 flex-1 space-y-3">
                    {p.features.map((f) => (
                      <li
                        key={f}
                        className={`flex gap-3 text-sm leading-relaxed ${p.featured ? "text-muted-dark" : "text-muted-light"}`}
                      >
                        <span
                          aria-hidden="true"
                          className={`mt-0.5 font-mono text-sm ${p.featured ? "text-lime" : "text-viol"}`}
                        >
                          ✓
                        </span>
                        {f}
                      </li>
                    ))}
                  </ul>
                  <a
                    href={p.href}
                    className={`mt-8 rounded-md px-5 py-3 text-center text-sm font-bold uppercase tracking-[0.2px] transition-colors ${
                      p.featured
                        ? "bg-white text-ink hover:bg-cloud"
                        : "bg-night text-white hover:bg-ink"
                    }`}
                  >
                    {p.cta}
                  </a>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section
          id="pilihan"
          className="border-t border-hairline bg-night"
        >
          <div className="mx-auto max-w-6xl px-6 py-24">
            <div className="max-w-3xl">
              <p className="text-[15px] font-medium uppercase tracking-[0.2px] text-viol-mid">
                Sebelum lanjut
              </p>
              <h2 className="mt-4 font-display text-3xl font-medium leading-[1.35] tracking-normal sm:text-4xl">
                Ada dua tipe builder: yang pasang tameng duluan, dan yang
                viral karena datanya{" "}
                <span className="whitespace-nowrap rounded bg-pink px-2 text-ink">
                  BOCOR
                </span>
                .
              </h2>
              <p className="mt-8 font-display text-2xl font-medium text-white">
                Kamu tipe mana?
              </p>
              <p className="mt-3 leading-relaxed text-muted-dark">
                Yang tipe kedua biasanya baru sadar pas udah jadi headline.
              </p>
              <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
                <a
                  href="#waitlist"
                  className="animate-glow rounded-md bg-white px-6 py-3 text-center text-sm font-bold uppercase tracking-[0.2px] text-ink transition-colors hover:bg-cloud"
                >
                  Gas Jadi Tipe Aman
                </a>
                <a
                  href="/api/security-pack"
                  download
                  className="rounded-md bg-white/[0.08] px-6 py-3 text-center text-sm font-medium uppercase tracking-[0.2px] text-white transition-colors hover:bg-white/15"
                >
                  Ambil Pack Gratis Dulu
                </a>
              </div>
            </div>
          </div>
        </section>

        <section id="waitlist" className="border-t border-cloud bg-white">
          <div className="mx-auto max-w-6xl px-6 py-24">
            <div className="mx-auto max-w-2xl">
              <div className="rounded-2xl border border-cloud bg-soft px-8 py-12 shadow-[rgba(0,0,0,0.1)_0_10px_15px_-3px] sm:px-12">
                <p className="text-[15px] font-medium uppercase tracking-[0.2px] text-viol">
                  Duluan, yuk
                </p>
                <h2 className="mt-4 font-display text-3xl font-medium leading-[1.12] tracking-tight text-ink sm:text-4xl">
                  Jadi yang pertama{" "}
                  <span className="whitespace-nowrap rounded bg-lime px-2 text-ink">
                    MAGARIN
                  </span>{" "}
                  app kamu
                </h2>
                <p className="mt-6 text-lg leading-relaxed text-muted-light">
                  Tameng lagi dibangun. Kasih email kamu di sini — nanti kami
                  kabari akses awal plus Build Pack gratis begitu launch.
                  Nggak bakal spam, janji.
                </p>
                <div className="mt-8">
                  <WaitlistForm />
                </div>
              </div>

              <div
                id="gratis"
                className="mt-8 flex flex-col items-start gap-4 rounded-2xl border border-cloud bg-white px-8 py-8 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <span className="inline-block rounded-full bg-lime px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.25px] text-ink">
                    Gratisan
                  </span>
                  <p className="mt-3 text-base font-semibold text-ink">
                    Belum mau commit? Santuy, ambil gratisan dulu.
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-muted-light">
                    CLAUDE.md + .cursorrules siap pakai. Gratis, tanpa daftar,
                    tanpa drama.
                  </p>
                </div>
                <a
                  href="/api/security-pack"
                  download
                  className="shrink-0 rounded-md bg-night px-5 py-2.5 text-sm font-bold uppercase tracking-[0.2px] text-white transition-all duration-200 hover:bg-ink hover:shadow-[0_8px_20px_-8px_rgba(21,15,35,0.6)]"
                >
                  Ambil Pack-nya
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-hairline bg-night">
        <div className="mx-auto max-w-6xl px-6 py-14">
          <div className="grid gap-10 md:grid-cols-4">
            <div className="flex flex-col items-start gap-4 md:col-span-2">
              <div className="flex items-center gap-3">
                <Logo />
                <Mascot className="w-9 rotate-3" />
              </div>
              <p className="max-w-sm text-sm leading-relaxed text-muted-dark">
                Keamanan tertanam dari planning. Dibikin di Indonesia, buat
                para vibe coder.
              </p>
            </div>
            <div>
              <p className="text-[13px] font-semibold uppercase tracking-[0.2px] text-white">
                Produk
              </p>
              <ul className="mt-4 space-y-3 text-sm text-muted-dark">
                <li>
                  <Link href="/generate" className="transition-colors hover:text-white">
                    Generator PRD
                  </Link>
                </li>
                <li>
                  <a href="#fitur" className="transition-colors hover:text-white">
                    Isi Build Pack
                  </a>
                </li>
                <li>
                  <a href="#pricing" className="transition-colors hover:text-white">
                    Harga
                  </a>
                </li>
                <li>
                  <a href="#gratis" className="transition-colors hover:text-white">
                    Pack Gratis
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <p className="text-[13px] font-semibold uppercase tracking-[0.2px] text-white">
                Akun
              </p>
              <ul className="mt-4 space-y-3 text-sm text-muted-dark">
                <li>
                  <a href="/login" className="transition-colors hover:text-white">
                    Masuk
                  </a>
                </li>
                <li>
                  <a href="#waitlist" className="transition-colors hover:text-white">
                    Waitlist
                  </a>
                </li>
                <li>
                  <a href="#faq" className="transition-colors hover:text-white">
                    FAQ
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="mt-10 border-t border-hairline pt-6 text-sm text-muted-dark">
            © 2026 Tameng. Semua hak dilindungi.
          </div>
        </div>
      </footer>
    </>
  );
}
