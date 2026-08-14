import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { loginWithGoogle } from "./actions";
import { sanitizeNext } from "@/lib/sanitize";
import { createServerSupabase } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Masuk",
};

export const dynamic = "force-dynamic";

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#FFC107"
        d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 5.9 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"
      />
      <path
        fill="#FF3D00"
        d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 5.9 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"
      />
    </svg>
  );
}

export default async function LoginPage(props: {
  searchParams: Promise<{ error?: string; next?: string }>;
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
    <div className="flex flex-1 items-center justify-center bg-white px-6">
      <div className="w-full max-w-sm rounded-2xl border border-cloud bg-soft p-8">
        <Link
          href="/"
          className="font-display text-xl font-bold tracking-tight text-ink"
        >
          TAMENG<span className="text-lime">.</span>
        </Link>
        <h1 className="mt-6 font-display text-2xl font-medium tracking-tight text-ink">
          Masuk ke Tameng
        </h1>
        <p className="mt-2 text-base leading-relaxed text-muted-light">
          Biar riwayat generate dan Build Pack kamu tersimpan rapi.
        </p>
        <form action={loginWithGoogle} className="mt-6">
          {safeNext && <input type="hidden" name="next" value={safeNext} />}
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-3 rounded-md border border-cool bg-white px-5 py-3 text-base font-semibold text-ink transition-all duration-200 hover:bg-cloud hover:shadow-[0_4px_16px_-6px_rgba(21,15,35,0.2)]"
          >
            <GoogleMark />
            Masuk dengan Google
          </button>
        </form>
        <p className="mt-4 text-center text-sm leading-relaxed text-muted-light">
          Belum ada akun? Langsung dibuat otomatis saat login pertama.
        </p>
        {error && (
          <p className="mt-4 text-center text-sm font-medium text-pink" role="alert">
            Login belum berhasil. Coba sekali lagi ya.
          </p>
        )}
      </div>
    </div>
  );
}
