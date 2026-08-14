import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ResetPasswordForm } from "./reset-password-form";
import { createServerSupabase } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Buat password baru",
};

export const dynamic = "force-dynamic";

export default async function ResetConfirmPage(props: {
  searchParams: Promise<{ code?: string }>;
}) {
  const { code } = await props.searchParams;

  let ready = false;
  try {
    const supabase = await createServerSupabase();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) redirect("/generate");

    if (code) {
      const { data, error } = await supabase.auth.exchangeCodeForSession(code);
      ready = !error && Boolean(data.session);
    }
  } catch {
    // env Supabase belum diset — tampilkan pesan link tidak valid
  }

  if (!ready) {
    return (
      <div className="flex flex-1 items-center justify-center bg-white px-6 py-12">
        <div className="w-full max-w-sm text-center">
          <Link
            href="/"
            className="font-display text-xl font-bold tracking-tight text-ink"
          >
            TAMENG<span className="text-lime">.</span>
          </Link>
          <h1 className="mt-6 font-display text-2xl font-medium tracking-tight text-ink">
            Link reset tidak valid
          </h1>
          <p className="mt-3 text-base leading-relaxed text-muted-light">
            Link-nya mungkin sudah kedaluwarsa atau sudah dipakai. Minta link
            baru dari halaman login ya.
          </p>
          <Link
            href="/login"
            className="mt-6 inline-block rounded-md bg-night px-5 py-2.5 text-sm font-bold uppercase tracking-[0.2px] text-white transition-colors hover:bg-ink"
          >
            Kembali ke halaman masuk
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 items-center justify-center bg-white px-6 py-12">
      <div className="w-full max-w-sm">
        <Link
          href="/"
          className="font-display text-xl font-bold tracking-tight text-ink"
        >
          TAMENG<span className="text-lime">.</span>
        </Link>
        <ResetPasswordForm />
      </div>
    </div>
  );
}
