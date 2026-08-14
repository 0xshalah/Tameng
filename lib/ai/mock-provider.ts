import type {
  AiProvider,
  ClarifyResult,
  FunctionalRequirement,
  DataEntity,
  Milestone,
  PrdDocument,
  SecurityToggles,
} from "./types";

const QUESTIONS = [
  "Siapa pengguna utama aplikasi ini? Misalnya pelanggan akhir, admin, atau keduanya.",
  "Apa satu fitur paling inti yang harus ada di versi pertama?",
  "Aplikasi ini menyimpan data pribadi pengguna nggak? Email, nama, nomor HP, dan semacamnya.",
];

export const mockProvider: AiProvider = {
  name: "mock",

  async clarify(_idea: string, answers: string[]): Promise<ClarifyResult> {
    if (answers.length >= QUESTIONS.length) {
      return { ready: true };
    }
    return { ready: false, question: QUESTIONS[answers.length] };
  },

  async generatePrd(
    idea: string,
    answers: string[],
    toggles: SecurityToggles,
  ): Promise<PrdDocument> {
    const targetUser = answers[0] ?? "pengguna umum";
    const coreFeature = answers[1] ?? "fitur utama aplikasi";

    const requirements: FunctionalRequirement[] = [
      {
        id: "FR-001",
        statement: `Sistem SHALL menyediakan ${coreFeature} sebagai kemampuan inti versi pertama.`,
        acceptance: [
          `GIVEN ${targetUser} membuka aplikasi, WHEN mereka memulai alur ${coreFeature}, THEN proses selesai dalam maksimal 3 langkah utama tanpa error.`,
          `WHEN ${targetUser} menyelesaikan ${coreFeature}, THE SYSTEM SHALL menampilkan konfirmasi status yang jelas.`,
          `IF data input tidak valid, THEN THE SYSTEM SHALL menolak dengan pesan yang menjelaskan kekurangannya (bukan error teknis).`,
        ],
        priority: "P1",
      },
    ];

    if (toggles.hasLogin) {
      requirements.push({
        id: "FR-002",
        statement:
          "Sistem SHALL menyediakan autentikasi pengguna dengan session yang aman.",
        acceptance: [
          "GIVEN pengguna terdaftar, WHEN login dengan kredensial benar, THEN sesi dibuat dan pengguna masuk ke halaman utama.",
          "WHEN login gagal, THE SYSTEM SHALL menampilkan pesan generik yang sama apakah email terdaftar atau tidak (anti-enumeration).",
          "WHILE pengguna dalam sesi aktif, THE SYSTEM SHALL menjaga sesi lewat cookie httpOnly; refresh/logout memutus akses.",
          "IF percobaan login melebihi batas wajar, THEN THE SYSTEM SHALL menerapkan rate limiting.",
        ],
        priority: "P1",
      });
    }

    if (toggles.hasPersonalData) {
      requirements.push({
        id: `FR-${requirements.length + 1 <= 9 ? "0" : ""}${requirements.length + 1}`,
        statement:
          "Sistem SHALL memproses data pribadi pengguna sesuai prinsip minimisasi dan UU PDP.",
        acceptance: [
          "WHEN data pribadi pertama kali dikumpulkan, THE SYSTEM SHALL meminta consent eksplisit terlebih dahulu.",
          "WHEN pengguna meminta penghapusan data, THE SYSTEM SHALL menghapus data terkait dalam waktu yang dijanjikan di kebijakan privasi.",
          "GIVEN akses database, WHEN akun anonim mencoba membaca data pengguna, THEN hasilnya kosong (RLS menolak).",
        ],
        priority: "P1",
      });
    }

    if (toggles.hasPayments) {
      requirements.push({
        id: `FR-${requirements.length + 1 <= 9 ? "0" : ""}${requirements.length + 1}`,
        statement:
          "Sistem SHALL memproses pembayaran lewat gateway resmi tanpa menyimpan data kartu.",
        acceptance: [
          "WHEN pengguna checkout, THE SYSTEM SHALL mengarahkan ke payment gateway resmi (mis. Midtrans).",
          "WHEN webhook pembayaran diterima, THE SYSTEM SHALL memverifikasi signature sebelum mengubah status.",
          "IF status pembayaran diubah langsung dari client, THEN THE SYSTEM SHALL menolak perubahan tersebut.",
        ],
        priority: "P2",
      });
    }

    if (toggles.hasFileUploads) {
      requirements.push({
        id: `FR-${requirements.length + 1 <= 9 ? "0" : ""}${requirements.length + 1}`,
        statement:
          "Sistem SHALL menerima upload file dengan validasi tipe, ukuran, dan penyimpanan aman.",
        acceptance: [
          "IF file melewati batas tipe atau ukuran, THEN THE SYSTEM SHALL menolak sebelum file disimpan.",
          "WHEN file disimpan, THE SYSTEM SHALL memberi nama unik (UUID), bukan nama asli dari pengguna.",
          "GIVEN file terunggah, WHEN diakses lewat URL langsung, THEN file tidak dapat dieksekusi sebagai kode.",
        ],
        priority: "P2",
      });
    }

    requirements.push({
      id: `FR-${requirements.length + 1 <= 9 ? "0" : ""}${requirements.length + 1}`,
      statement:
        "Antarmuka SHALL responsif dan berfungsi penuh di perangkat mobile.",
      acceptance: [
        "WHEN aplikasi dibuka di layar 360px, THEN semua fungsi inti tetap dapat dipakai tanpa horizontal scroll.",
        "WHEN interaksi terjadi, THE SYSTEM SHALL memberi umpan balik visual maksimal 100ms setelah input.",
      ],
      priority: "P2",
    });

    const dataModel: DataEntity[] = [];
    if (toggles.hasLogin || toggles.hasPersonalData) {
      dataModel.push({
        entity: "profiles",
        keyFields: "id (auth.users), email, full_name, timestamps",
        access: "Pemilik data saja (auth.uid() = id)",
      });
    }
    dataModel.push({
      entity: "tabel inti fitur",
      keyFields: `id, user_id, kolom spesifik untuk ${coreFeature}, timestamps`,
      access: "Pemilik data saja; admin via policy terpisah bila perlu",
    });
    if (toggles.hasFileUploads) {
      dataModel.push({
        entity: "attachments",
        keyFields: "id, user_id, storage_path, mime_type, size_bytes",
        access: "Pemilik data saja",
      });
    }
    if (toggles.hasPayments) {
      dataModel.push({
        entity: "payments",
        keyFields: "id, user_id, amount, status, gateway_reference",
        access: "Baca: pemilik; tulis status: hanya webhook terverifikasi",
      });
    }

    const securityNotes = [
      "MUST (A01 Broken Access Control): akses data diverifikasi di server per request; deny-by-default di semua endpoint dan tabel.",
      "MUST (A05 Injection): semua query terparameterisasi; semua output di-escape; dilarang eval/innerHTML dengan konten pengguna.",
      "MUST (A02 Misconfiguration): security headers aktif (CSP, HSTS, X-Frame-Options); tidak ada kredensial default.",
      "MUST (A03 Supply Chain): dependency terkunci lewat lockfile; npm audit sebelum deploy; verifikasi keberadaan package baru (anti-slopsquatting).",
      "MUST (A07 Authentication Failures): pesan login generik anti-enumeration; rate limiting; sesi cookie httpOnly + Secure.",
      "MUST (A10 Exceptional Conditions): error ke pengguna generik; stack trace hanya di log server.",
      ...(toggles.hasPersonalData
        ? [
            "MUST (A04 Cryptographic Failures + UU PDP): data pribadi dilindungi RLS; consent, hak hapus, dan notifikasi 72 jam tersedia.",
          ]
        : []),
      ...(toggles.hasPayments
        ? [
            "MUST (A08 Integrity Failures): webhook pembayaran diverifikasi signature-nya; idempotency key untuk transaksi.",
          ]
        : []),
    ];

    const milestones: Milestone[] = [
      {
        name: "M1 — Fondasi & Baseline Keamanan",
        goal: "Proyek berdiri di atas fondasi yang sudah aman sejak hari pertama.",
        items: [
          "Jalankan schema.sql (semua tabel + RLS aktif)",
          "Pasang file rules (CLAUDE.md / .cursorrules) di root proyek",
          "Setup environment + .env masuk .gitignore",
          toggles.hasLogin ? "Autentikasi dasar berjalan end-to-end" : "Scaffolding aplikasi berjalan",
        ],
      },
      {
        name: "M2 — Fitur Inti (P1)",
        goal: "Semua FR berprioritas P1 selesai dan lolos acceptance criteria-nya.",
        items: requirements
          .filter((r) => r.priority === "P1")
          .map((r) => `${r.id}: ${r.statement.replace(/^Sistem SHALL /, "")}`),
      },
      {
        name: "M3 — Hardening & Security Pass",
        goal: "Aplikasi lulus Security Pass sebelum dibuka untuk pengguna nyata.",
        items: [
          "Jalankan seluruh checklist Security Pass di tasks.md",
          "Tes IDOR dengan akun kedua",
          "Scan secrets + audit dependency",
          "Perbaikan semua temuan high/critical",
        ],
      },
    ];

    const openQuestions: string[] = [
      "[NEEDS CLARIFICATION: platform hosting/deployment yang akan dipakai — Vercel, VPS, atau lainnya? Ini memengaruhi konfigurasi headers & environment.]",
    ];
    if (toggles.hasLogin) {
      openQuestions.push(
        "[NEEDS CLARIFICATION: metode login yang diinginkan — email+password, OAuth Google, atau magic link?]",
      );
    }
    if (toggles.hasPayments) {
      openQuestions.push(
        "[NEEDS CLARIFICATION: payment gateway pilihan — Midtrans, Mayar, atau lainnya?]",
      );
    }
    if (toggles.hasPersonalData) {
      openQuestions.push(
        "[NEEDS CLARIFICATION: kategori data pribadi yang disimpan — apakah ada data spesifik/spesial (NIK, data kesehatan)? Ini mengubah level kewajiban UU PDP.]",
      );
    }

    return {
      title: `PRD — ${idea.slice(0, 60)}${idea.length > 60 ? "..." : ""}`,
      summary: `Aplikasi ini lahir dari ide: "${idea}". Fokus versi pertama adalah ${coreFeature} untuk ${targetUser.toLowerCase()}. Dokumen ini mengikuti konvensi spec-driven development untuk AI agent: requirement bernomor (FR-xxx), acceptance criteria dalam pola EARS/Given-When-Then yang bisa dites mesin, milestone berurutan, dan penanda [NEEDS CLARIFICATION] untuk hal yang belum boleh diasumsikan.`,
      problem: `${targetUser} membutuhkan cara yang lebih cepat dan sederhana untuk ${coreFeature.toLowerCase()} tanpa proses manual yang memakan waktu. Versi pertama harus membuktikan nilai ini dengan alur sesingkat mungkin.`,
      targetUsers: [targetUser],
      successMetrics: [
        "100% FR berprioritas P1 lolos acceptance criteria-nya (terverifikasi, bukan klaim)",
        "0 temuan high/critical pada Security Pass sebelum launch",
        "Lighthouse mobile kategori performance >= 90",
        "Alur inti selesai digunakan pengguna baru tanpa bantuan dalam uji coba pertama",
      ],
      functionalRequirements: requirements,
      dataModel,
      nonFunctional: {
        performance: [
          "Halaman utama termuat interaktif < 3 detik di jaringan 4G",
          "Operasi database inti < 500ms p95",
        ],
        security: securityNotes,
        privacy: toggles.hasPersonalData
          ? "Aplikasi menyimpan data pribadi. Wajib: consent eksplisit, minimisasi data, hak akses & hapus, enkripsi/RLS, kebijakan privasi, dan prosedur notifikasi kebocoran 72 jam sesuai UU PDP."
          : "Aplikasi tidak dirancang menyimpan data pribadi. Jika berubah, checklist UU PDP di Build Pack harus langsung diterapkan.",
      },
      milestones,
      openQuestions,
      nonGoals: [
        "Bukan aplikasi multi-tenant enterprise pada versi pertama",
        "Tidak mengejar parity fitur dengan kompetitor besar",
        "Internasionalisasi ditunda sampai validasi pasar selesai",
        "Dashboard analitik internal bukan bagian dari MVP",
      ],
      demoMode: true,
    };
  },
};
