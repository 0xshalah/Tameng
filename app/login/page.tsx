import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { GoogleLoginButton } from "./google-login-button";
import { loginWithGoogle } from "./actions";
import { sanitizeNext } from "@/lib/sanitize";
import { createServerSupabase } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Masuk",
};

export const dynamic = "force-dynamic";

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
          <GoogleLoginButton />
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
