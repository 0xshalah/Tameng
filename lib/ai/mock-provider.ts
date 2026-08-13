import type {
  AiProvider,
  ClarifyResult,
  PrdDocument,
  SecurityToggles,
} from "./types";

const QUESTIONS = [
  "Siapa pengguna utama aplikasi ini? Misalnya pelanggan akhir, admin, atau keduanya.",
  "Apa satu fitur paling inti yang harus ada di versi pertama?",
  "Aplikasi ini menyimpan data pribadi pengguna nggak? Email, nama, nomor HP, dan semacamnya.",
];

const ALWAYS_SECURE = [
  "Validasi semua input di server, jangan percaya data dari client.",
  "Secrets hanya lewat environment variable, tidak pernah masuk git.",
  "Pakai HTTPS dan security headers sejak awal.",
];

function buildSecurityNotes(toggles: SecurityToggles): string[] {
  const notes = [...ALWAYS_SECURE];

  if (toggles.hasLogin) {
    notes.push(
      "Password di-hash dengan bcrypt/argon2, dilarang plain text.",
      "Endpoint login dipasang rate limiting.",
    );
  }
  if (toggles.hasPersonalData) {
    notes.push(
      "Supabase RLS aktif di semua tabel yang menyimpan data pengguna.",
      "Checklist UU PDP wajib jalan: consent, hak hapus, notifikasi 72 jam.",
    );
  }
  if (toggles.hasPayments) {
    notes.push(
      "Pakai payment gateway resmi (misal Midtrans); jangan simpan data kartu sendiri.",
      "Webhook pembayaran diverifikasi dengan signature.",
    );
  }
  if (toggles.hasFileUploads) {
    notes.push(
      "Upload divalidasi tipe + ukuran, disimpan dengan nama unik.",
    );
  }

  return notes;
}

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
    const storesData = toggles.hasPersonalData;

    return {
      title: `PRD — ${idea.slice(0, 60)}${idea.length > 60 ? "..." : ""}`,
      summary: `Aplikasi ini lahir dari ide: "${idea}". Fokus versi pertama adalah ${coreFeature} untuk ${targetUser.toLowerCase()}.`,
      problem: `Pengguna (${targetUser.toLowerCase()}) membutuhkan cara yang lebih cepat dan sederhana untuk ${coreFeature.toLowerCase()}, tanpa proses manual yang memakan waktu.`,
      targetUsers: [targetUser],
      userStories: [
        {
          role: targetUser,
          want: coreFeature,
          soThat: "kebutuhan utamanya selesai tanpa hambatan",
          priority: "P1",
        },
        ...(toggles.hasLogin
          ? [
              {
                role: targetUser,
                want: "membuat akun dan login dengan aman",
                soThat: "datanya terlindungi dan hanya dia yang bisa akses",
                priority: "P1" as const,
              },
            ]
          : []),
        ...(storesData
          ? [
              {
                role: targetUser,
                want: "datanya diproses sesuai aturan UU PDP",
                soThat: "dia percaya memakai aplikasi ini",
                priority: "P1" as const,
              },
            ]
          : []),
        {
          role: targetUser,
          want: "tampilan yang jelas di HP",
          soThat: "aplikasi nyaman dipakai di mana saja",
          priority: "P2",
        },
      ],
      moscow: {
        must: [coreFeature, ...(toggles.hasLogin ? ["Autentikasi pengguna"] : [])],
        should: ["Notifikasi status penting ke pengguna"],
        could: ["Mode gelap", "Halaman profil yang bisa diedit"],
        wont: ["Integrasi pihak ketiga di luar kebutuhan inti (untuk sekarang)"],
      },
      dataAndPrivacy: storesData
        ? "Aplikasi menyimpan data pribadi pengguna. Wajib: consent eksplisit, hak hapus data, enkripsi at-rest, dan prosedur notifikasi kebocoran 72 jam sesuai UU PDP."
        : "Aplikasi tidak dirancang untuk menyimpan data pribadi. Jika berubah, checklist UU PDP harus langsung diterapkan.",
      securityNotes: buildSecurityNotes(toggles),
      nonGoals: [
        "Bukan aplikasi multi-tenant enterprise pada versi pertama.",
        "Tidak mengejar parity fitur dengan kompetitor besar.",
        "Internasionalisasi ditunda sampai validasi pasar selesai.",
      ],
      demoMode: true,
    };
  },
};
