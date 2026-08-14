import { Logo } from "./logo";
import { Mascot } from "./mascot";
import { NavUserLazy } from "./components/nav-user-lazy";
import { Reveal } from "./components/reveal";
import { WaitlistFormLazy } from "./waitlist-form-lazy";
import Link from "next/link";

const STANDARDS = [
  "OWASP Top 10:2025",
  "RFC 9457",
  "12-Factor",
  "WCAG 2.2 AA",
  "Core Web Vitals",
  "UU PDP No. 27/2022",
  "Nielsen Heuristics",
  "No Dark Patterns",
];

const stats = [
  {
    value: "98%",
    chip: "RENTAN",
    label:
      "app hasil AI yang dipindai peneliti punya minimal satu celah keamanan.",
  },
  {
    value: "6x",
    chip: "LONJAKAN",
    label: "CVE yang bersumber dari kode AI, hanya dalam dua bulan (2026).",
  },
  {
    value: "2%",
    chip: "DENDA",
    label:
      "dari pendapatan tahunan — sanksi maksimal pelanggaran UU PDP Indonesia.",
  },
];

const features = [
  {
    n: "01",
    title: "PRD standar spec-driven",
    body: "PRD-nya bukan generik, lho. Requirement-nya bernomor (FR-ID), acceptance criteria-nya pakai pola EARS yang bisa dites, milestone-nya urut, dan bagian yang abu-abu ditandai [NEEDS CLARIFICATION] — jadi AI kamu nggak nebak-nebak sendiri.",
  },
  {
    n: "02",
    title: "Keamanan level MUST — OWASP Top 10:2025",
    body: "Semua aturan kami petakan ke kelas OWASP terbaru dan dikunci di level MUST — RBAC, RFC 9457, idempotency, webhook anti-replay, konkurensi anti race, sampai frontend berstandar WCAG 2.2 AA + budget Core Web Vitals. Bonusnya: Security Pass berisi tes konkret kayak IDOR, injection payload, sampai audit aksesibilitas.",
  },
  {
    n: "03",
    title: "Workspace ala ChatGPT",
    body: "Nggak ada form kaku. Kamu ngobrol sama Tameng kayak sama teman yang kebetulan jago security — PRD-nya muncul di panel artifact, sesi kesimpen otomatis, bisa dibuka lagi kapan aja.",
  },
  {
    n: "04",
    title: "Build Pack 7 file siap tempel",
    body: "Dari satu sesi, kamu dapat 7 file siap pakai: PRD.md, CLAUDE.md, .cursorrules, prompt Lovable, schema.sql + RLS, tasks.md, sampai checklist UU PDP. Tinggal tempel, langsung jalan.",
  },
  {
    n: "05",
    title: "Checklist UU PDP, versi manusia",
    body: "App kamu nyimpen data orang Indonesia? Tenang — ada checklist consent, hak hapus data, dan notifikasi 72 jam. Ditulis pakai bahasa manusia biasa, bukan bahasa pasal.",
  },
  {
    n: "06",
    title: "Akun Google/Email & riwayat tersimpan",
    body: "Masuk pakai Google atau email — semua sesi generate kamu kesinkron dan bisa dilanjut dari perangkat mana pun. Datamu? Bisa diekspor atau dihapus kapan aja — kamu pegang kendali.",
  },
];

const beforeItems = [
  "RLS Supabase mati — data pelanggan bisa diintip siapa saja",
  "API key nyelip di kode client",
  "Password dibandingin plain text",
  "Endpoint login bebas tanpa rate limiting",
];

const afterItems = [
  "RLS aktif di semua tabel + policy pemilik data (deny by default)",
  "Secrets di .env, kecek otomatis sebelum commit",
  "Password di-hash bcrypt/argon2",
  "Rate limiting di login & endpoint publik",
  "Security Pass berbasis OWASP Top 10:2025 sebelum launch",
];

const steps = [
  {
    n: "01",
    title: "Ceritakan idemu",
    body: "Ketik aja idemu di chat. Tameng bakal nanya-nanya balik kayak PM beneran — nggak asal tebak.",
  },
  {
    n: "02",
    title: "Jawab 5 pertanyaan keamanan",
    body: "Ada login? Data pribadi? Pembayaran? Upload file? Role admin? Cukup jawab itu — aturan dan schema-nya menyesuaikan sendiri.",
  },
  {
    n: "03",
    title: "Ambil PRD + Build Pack",
    body: "PRD muncul di panel artifact. Download Build Pack-nya, tempel ke Cursor, Claude Code, atau Lovable — mulai ngoding dengan tenang.",
  },
];

const faqs = [
  {
    q: "Emang AI nggak bisa bikin kode aman sendiri?",
    a: "Jujur aja, nggak bisa diandalkan. AI itu ngejar kode yang jalan, bukan yang aman. Kalau nggak diarahin, RLS sering kelewat, validasi lupa, secret malah ditulis di kode. Riset 2026 nemu 98% app AI punya minimal satu celah. Tameng kasih standarnya sebelum kamu mulai ngetik.",
  },
  {
    q: "Bedanya sama rules bawaan Cursor atau Claude Code apa?",
    a: "Rules bawaan itu generik — dia nggak tahu app kamu nyimpen data apa, ada pembayaran atau nggak, kena regulasi apa. Makanya Tameng nyusun aturan selaras OWASP Top 10:2025 dengan level MUST, disesuaikan arsitektur app kamu — sampai ke policy RLS per tabel, security headers, dan checklist UU PDP.",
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
    a: "Generate pertama bisa kamu coba tanpa login — dan idemu tidak kami simpan. Setelah itu perlu masuk (pakai Google atau email, gratis), dan sesi kamu tersimpan supaya bisa dibuka dan dilanjut lagi. Tetap kamu yang pegang kendali penuh: ekspor atau hapus datamu kapan aja lewat Pengaturan. Sama kayak aturan yang kami wajibin ke app yang kamu bangun: data secukupnya aja.",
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
    tagline: "Buat icip-icip dulu",
    features: [
      "1x coba penuh tanpa login — rasakan dulu sebelum daftar",
      "Workspace chat + generator PRD",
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
      "Build Pack penuh 7 file — PRD spec-driven",
      "Aturan keamanan level MUST (OWASP Top 10:2025)",
      "schema.sql + RLS policies otomatis",
      "Checklist UU PDP per aplikasimu",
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
  { prefix: "├─ ", name: "PRD.md", comment: "# spek spec-driven (FR-ID + EARS)" },
  { prefix: "├─ ", name: "rules/" },
  {
    prefix: "│  ├─ ",
    name: "CLAUDE.md",
    comment: "# aturan MUST (OWASP 2025)",
  },
  {
    prefix: "│  └─ ",
    name: ".cursorrules",
    comment: "# aturan MUST (Cursor)",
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
    comment: "# milestone + Security Pass",
  },
  {
    prefix: "└─ ",
    name: "CHECKLIST-UU-PDP.md",
    comment: "# kepatuhan data pribadi",
  },
];

function WorkspaceMockup() {
  return (
    <div className="flex flex-col rounded-lg border border-hairline bg-night">
      <div className="flex items-center gap-3 border-b border-hairline px-5 py-3">
        <span className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-pink" />
          <span className="h-2.5 w-2.5 rounded-full bg-lime" />
          <span className="h-2.5 w-2.5 rounded-full bg-viol-mid" />
        </span>
        <p className="font-mono text-xs text-viol-soft">tameng — workspace</p>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex justify-end">
          <p className="max-w-[85%] rounded-xl bg-viol-deep px-3 py-2 text-xs leading-relaxed text-white">
            App booking lapangan futsal, ada login pelanggan dan jadwal yang
            dikelola admin
          </p>
        </div>
        <div className="flex justify-start">
          <p className="max-w-[85%] rounded-xl border border-hairline bg-white/5 px-3 py-2 text-xs leading-relaxed text-cloud">
            Apa satu fitur paling inti di versi pertama?
          </p>
        </div>
        <div className="flex justify-end">
          <p className="max-w-[85%] rounded-xl bg-viol-deep px-3 py-2 text-xs leading-relaxed text-white">
            Booking slot lapangan secara online
          </p>
        </div>
        <div className="flex flex-wrap gap-2 pl-1">
          <span className="rounded-full border border-hairline bg-white/5 px-2.5 py-1 font-mono text-[10px] text-lime">
            login ✓
          </span>
          <span className="rounded-full border border-hairline bg-white/5 px-2.5 py-1 font-mono text-[10px] text-lime">
            data pribadi ✓
          </span>
          <span className="rounded-full border border-hairline bg-white/5 px-2.5 py-1 font-mono text-[10px] text-lime">
            pembayaran ✓
          </span>
          <span className="rounded-full border border-hairline bg-white/5 px-2.5 py-1 font-mono text-[10px] text-lime">
            upload file ✓
          </span>
          <span className="rounded-full border border-hairline bg-white/5 px-2.5 py-1 font-mono text-[10px] text-lime">
            role admin ✓
          </span>
        </div>
        <div className="mt-1 rounded-lg border border-viol-deep/60 bg-viol-deep/15 p-3">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[11px] font-bold text-white">
              Artifact: PRD — booking futsal
            </p>
            <span className="rounded bg-lime px-1.5 py-0.5 font-mono text-[9px] font-bold text-ink">
              SIAP
            </span>
          </div>
          <div className="mt-2 space-y-1.5 font-mono text-[10px] leading-relaxed text-cloud">
            <p>
              <span className="text-lime">FR-001</span> [P1] Sistem SHALL
              menyediakan booking slot...
            </p>
            <p>
              <span className="text-lime">FR-002</span> [P1] Autentikasi
              aman (anti-enumeration)...
            </p>
            <p>
              <span className="text-pink">?</span> [NEEDS CLARIFICATION]
              Metode login...
            </p>
          </div>
        </div>
      </div>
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
              <Link href="/generate" className="py-2 transition-colors hover:text-white">
                Generator
              </Link>
              <a href="#fitur" className="py-2 transition-colors hover:text-white">
                Fitur
              </a>
              <a href="#pricing" className="py-2 transition-colors hover:text-white">
                Harga
              </a>
              <a href="#faq" className="py-2 transition-colors hover:text-white">
                FAQ
              </a>
            </div>
            <NavUserLazy />
            <a
              href="#waitlist"
              className="rounded-md bg-white px-4 py-2 text-sm font-bold uppercase tracking-[0.2px] text-ink transition-all duration-200 hover:bg-cloud hover:shadow-[0_4px_16px_-4px_rgba(194,239,78,0.4)]"
            >
              Gabung
            </a>
          </nav>
        </div>
      </header>

      <main id="konten-utama" className="flex-1">
        <a
          href="#konten-utama"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-lime focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-ink"
        >
          Lewati ke konten utama
        </a>
        <section className="bg-starfield bg-ink">
          <div className="relative mx-auto max-w-6xl px-6 pb-24 pt-20 lg:pb-32 lg:pt-28">
            <Mascot className="pointer-events-none absolute -top-8 right-4 hidden w-28 rotate-6 lg:block" />
            <div className="max-w-4xl">
              <p className="text-[15px] font-medium uppercase tracking-[0.2px] text-viol-soft">
                PRD spec-driven + Security Build Pack buat kamu yang ngoding pakai AI
              </p>
              <h1 className="mt-6 font-display text-4xl font-bold leading-[1.35] tracking-normal sm:text-6xl lg:text-7xl">
                App bikinan AI emang bisa jalan. Tapi sudah{" "}
                <span className="whitespace-nowrap rounded bg-lime px-3 py-1 text-ink">
                  AMAN
                </span>
                ?
              </h1>
              <p className="mt-8 max-w-2xl text-lg leading-8 text-muted-dark sm:leading-10">
                Ceritain idemu, Tameng sulap jadi PRD standar spec-driven plus
                Build Pack: aturan keamanan level MUST (selaras OWASP Top
                10:2025) yang tinggal kamu tempel ke Cursor, Claude Code, atau
                Lovable. Simpel kan?
              </p>
              <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
                <a
                  href="#waitlist"
                  className="animate-glow rounded-md bg-white px-6 py-3 text-center text-sm font-bold uppercase tracking-[0.2px] text-ink transition-colors hover:bg-cloud"
                >
                  Gabung Waitlist
                </a>
                <Link
                  href="/generate"
                  className="rounded-md bg-white/[0.08] px-6 py-3 text-center text-sm font-medium uppercase tracking-[0.2px] text-white transition-colors hover:bg-white/15"
                >
                  Coba Generatornya
                </Link>
              </div>
              <ul className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2">
                {STANDARDS.map((s) => (
                  <li
                    key={s}
                    className="flex items-center gap-2 text-sm text-muted-dark"
                  >
                    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-lime" />
                    {s}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-16 grid gap-6 lg:grid-cols-2">
              <div className="flex flex-col rounded-lg border border-hairline bg-night">
                <div className="flex items-center gap-3 border-b border-hairline px-5 py-3">
                  <span className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="h-2.5 w-2.5 rounded-full bg-pink" />
                    <span className="h-2.5 w-2.5 rounded-full bg-lime" />
                    <span className="h-2.5 w-2.5 rounded-full bg-viol-mid" />
                  </span>
                  <p className="font-mono text-xs text-viol-soft">
                    tameng-buildpack.zip
                  </p>
                </div>
                <div className="flex-1 overflow-x-auto p-5 font-mono text-[13px] leading-6">
                  {treeRows.map((r, i) => (
                    <div key={i} className="whitespace-pre">
                      <span className="text-muted-dark">{r.prefix}</span>
                      <span className={r.prefix === "" ? "font-bold text-white" : "text-cloud"}>
                        {r.name}
                      </span>
                      {r.comment ? (
                        <span className="text-viol-soft"> {r.comment}</span>
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>
              <WorkspaceMockup />
            </div>
          </div>
        </section>

        <section id="kenapa" className="border-t border-hairline bg-night">
          <div className="mx-auto max-w-6xl px-6 py-24">
            <div className="max-w-3xl">
              <p className="text-[15px] font-medium uppercase tracking-[0.2px] text-viol-soft">
                Masalahnya
              </p>
              <h2 className="mt-4 font-display text-3xl font-medium leading-[1.2] tracking-tight sm:text-4xl">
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
                  className="card-hover flex h-full flex-col rounded-lg border border-hairline bg-ink p-8"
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
              <p className="text-[15px] font-medium uppercase tracking-[0.2px] text-viol-soft">
                Yang kamu dapat
              </p>
              <h2 className="mt-4 font-display text-3xl font-medium leading-[1.2] tracking-tight sm:text-4xl">
                Satu sesi, satu paket, standar industri
              </h2>
            </div>
            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {features.map((f, i) => (
                <Reveal key={f.n} delay={i * 60}>
                  <div className="card-hover flex h-full flex-col rounded-lg border border-hairline bg-night p-8">
                    <span className="font-mono text-sm text-lime">{f.n}</span>
                    <h3 className="mt-4 font-display text-xl font-medium">
                      {f.title}
                    </h3>
                    <p className="mt-3 leading-8 text-muted-dark">{f.body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="bukti" className="border-t border-hairline bg-night">
          <div className="mx-auto max-w-6xl px-6 py-24">
            <div className="max-w-3xl">
              <p className="text-[15px] font-medium uppercase tracking-[0.2px] text-viol-soft">
                Real-nya gimana?
              </p>
              <h2 className="mt-4 font-display text-3xl font-medium leading-[1.2] tracking-tight sm:text-4xl">
                Ide yang sama. Hasil yang beda bumi dan langit
              </h2>
            </div>
            <div className="mt-12 grid gap-6 lg:grid-cols-2">
              <Reveal>
                <div className="card-hover h-full rounded-lg border border-hairline bg-ink p-8">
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
              </Reveal>
              <Reveal delay={120}>
                <div className="card-hover h-full rounded-lg border border-viol-deep bg-viol-deep/25 p-8">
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
              </Reveal>
            </div>
          </div>
        </section>

        <section id="cara-kerja" className="border-t border-hairline bg-ink">
          <div className="mx-auto max-w-6xl px-6 py-24">
            <div className="max-w-3xl">
              <p className="text-[15px] font-medium uppercase tracking-[0.2px] text-viol-soft">
                Gampangnya gitu
              </p>
              <h2 className="mt-4 font-display text-3xl font-medium leading-[1.2] tracking-tight sm:text-4xl">
                Tiga langkah, tanpa perlu jadi security engineer
              </h2>
            </div>
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {steps.map((s, i) => (
                <Reveal key={s.n} delay={i * 70}>
                  <div className="card-hover relative h-full rounded-lg border border-hairline bg-night p-8">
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
                  </div>
                </Reveal>
              ))}
            </div>
            <p className="mt-8 text-sm leading-relaxed text-muted-dark">
              Oh ya — masuk pakai Google atau email biar riwayat sesimu
              kesimpen otomatis. Bisa dilanjut kapan pun, dari perangkat mana
              pun.
            </p>
          </div>
        </section>

        <section id="faq" className="border-t border-hairline bg-night">
          <div className="mx-auto max-w-6xl px-6 py-24">
            <div className="max-w-3xl">
              <p className="text-[15px] font-medium uppercase tracking-[0.2px] text-viol-soft">
                Tanya-tanya dulu, boleh
              </p>
              <h2 className="mt-4 font-display text-3xl font-medium leading-[1.2] tracking-tight sm:text-4xl">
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
                Mulai gratis, bayar cuma kalau kamu butuh yang penuh.
                Pembayaran aktif segera — yang join waitlist kebagian akses
                awal plus harga early-bird.
              </p>
            </div>
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {plans.map((p, i) => (
                <Reveal key={p.name} delay={i * 70}>
                  <div
                    className={`card-hover flex h-full flex-col rounded-2xl border p-8 ${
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
                </Reveal>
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
              <p className="text-[15px] font-medium uppercase tracking-[0.2px] text-viol-soft">
                Sebelum lanjut
              </p>
              <h2 className="mt-4 font-display text-3xl font-medium leading-[1.2] tracking-tight sm:text-4xl">
                Ada dua tipe builder: yang pasang tameng duluan, dan yang
                viral karena datanya{" "}
                <span className="whitespace-nowrap rounded bg-pink px-2 text-ink">
                  BOCOR
                </span>
                .
              </h2>
              <p className="mt-6 font-display text-2xl font-medium">
                Kamu tipe mana?
              </p>
              <p className="mt-3 leading-relaxed text-muted-dark">
                Yang tipe kedua biasanya baru sadar pas udah jadi headline.
              </p>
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
                <h2 className="mt-4 font-display text-3xl font-medium leading-[1.2] tracking-tight text-ink sm:text-4xl">
                  Jadi yang pertama{" "}
                  <span className="whitespace-nowrap rounded bg-lime px-2 text-ink">
                    MAGARIN
                  </span>{" "}
                  app kamu
                </h2>
                <p className="mt-6 text-lg leading-relaxed text-muted-light">
                  Fitur intinya sudah bisa kamu coba sekarang. Versi berbayar
                  menyusul — kasih email kamu di sini biar kebagian akses awal
                  plus harga early-bird.
                </p>
                <div className="mt-8">
                  <WaitlistFormLazy />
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
                  Download Pack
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
              <ul className="flex flex-wrap gap-x-5 gap-y-2">
                {STANDARDS.map((s) => (
                  <li key={s} className="flex items-center gap-2 text-xs text-muted-dark">
                    <span aria-hidden="true" className="h-1 w-1 rounded-full bg-lime" />
                    {s}
                  </li>
                ))}
              </ul>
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
                    Fitur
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
