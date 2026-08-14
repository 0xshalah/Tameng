import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginClient } from "./login-client";
import { Mascot } from "@/app/mascot";
import { sanitizeNext } from "@/lib/sanitize";
import { createServerSupabase } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Masuk",
};

export const dynamic = "force-dynamic";

const HIGHLIGHTS = [
  "Riwayat generate & PRD tersimpan di akunmu",
  "Build Pack 7 file: dari PRD sampai schema SQL + RLS",
  "Standar tertanam: OWASP 2025, UU PDP, WCAG 2.2",
];

export default async function LoginPage(props: {
  searchParams: Promise<{ error?: string; next?: string; verified?: string }>;
}) {
  const { error, next } = await props.searchParams;
  const safeNext = sanitizeNext(next ?? null);

  try {
    const supabase = await createServerSupabase();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) redirect(safeNext ?? "/generate");
  } catch {
    // env Supabase belum diset — tetap tampilkan halaman login
  }

  return (
    <div className="flex flex-1">
      <aside className="bg-starfield relative hidden w-1/2 flex-col justify-between bg-ink p-12 lg:flex">
        <Link
          href="/"
          className="font-display text-xl font-bold tracking-tight text-white"
        >
          TAMENG<span className="text-lime">.</span>
        </Link>

        <div className="max-w-md">
          <Mascot className="mb-8 w-24 -rotate-3" />
          <h2 className="font-display text-3xl font-medium leading-[1.25] tracking-tight text-white">
            Keamanan tertanam sejak{" "}
            <span className="rounded bg-lime px-2 py-0.5 text-ink">
              planning
            </span>
            .
          </h2>
          <ul className="mt-8 space-y-4">
            {HIGHLIGHTS.map((h) => (
              <li key={h} className="flex gap-3 leading-relaxed text-muted-dark">
                <span
                  aria-hidden="true"
                  className="mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-lime font-mono text-[10px] font-bold text-ink"
                >
                  ✓
                </span>
                {h}
              </li>
            ))}
          </ul>
        </div>

        <p className="text-sm text-muted-dark">
          Gratis untuk sekarang · tanpa kartu kredit
        </p>
      </aside>

      <main className="flex flex-1 items-center justify-center bg-white px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <Link
              href="/"
              className="font-display text-xl font-bold tracking-tight text-ink"
            >
              TAMENG<span className="text-lime">.</span>
            </Link>
          </div>
          <LoginClient next={safeNext} />
          {error && (
            <p
              role="alert"
              className="mt-4 text-center text-sm font-medium text-pink"
            >
              Login belum berhasil. Coba sekali lagi ya.
            </p>
          )}
        </div>
      </main>
    </div>
  );
}
