import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { logout } from "@/app/login/actions";
import { createServerSupabase } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Akun",
};

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const avatarUrl =
    typeof user.user_metadata?.avatar_url === "string"
      ? user.user_metadata.avatar_url
      : null;
  const name =
    typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : user.email;

  return (
    <div className="flex flex-1 items-start justify-center bg-white px-6 py-16">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="font-display text-xl font-bold tracking-tight text-ink"
        >
          TAMENG<span className="text-lime">.</span>
        </Link>
        <div className="mt-8 rounded-2xl border border-cloud bg-soft p-8">
          <div className="flex items-center gap-4">
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatarUrl}
                alt=""
                width={56}
                height={56}
                referrerPolicy="no-referrer"
                className="h-14 w-14 rounded-full border border-cloud"
              />
            ) : (
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-viol-deep font-display text-xl font-bold text-white">
                {name?.charAt(0).toUpperCase()}
              </span>
            )}
            <div>
              <p className="text-base font-semibold text-ink">{name}</p>
              <p className="text-sm text-muted-light">{user.email}</p>
            </div>
          </div>
          <div className="mt-6 border-t border-cloud pt-6">
            <p className="text-sm leading-relaxed text-muted-light">
              Riwayat generate dan Build Pack kamu bakal tampil di sini —
              fitur account penuh menyusul di fase berikutnya.
            </p>
          </div>
          <div className="mt-6 flex gap-3">
            <Link
              href="/generate"
              className="rounded-md bg-night px-5 py-2.5 text-center text-sm font-bold uppercase tracking-[0.2px] text-white transition-colors hover:bg-ink"
            >
              Buka Generator
            </Link>
            <form action={logout}>
              <button
                type="submit"
                className="rounded-md border border-cool px-5 py-2.5 text-sm font-medium uppercase tracking-[0.2px] text-ink transition-colors hover:bg-white"
              >
                Keluar
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
