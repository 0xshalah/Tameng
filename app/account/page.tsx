import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { logout } from "@/app/login/actions";
import { getActivePlan, getCatalogPlans } from "@/lib/plans";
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
    redirect("/login?next=/account");
  }

  const { data: sessions } = await supabase
    .from("sessions")
    .select("id, title, updated_at")
    .order("updated_at", { ascending: false })
    .limit(10);

  const [catalog, activePlan] = await Promise.all([
    getCatalogPlans(supabase),
    getActivePlan(supabase, user.id),
  ]);
  const currentPlan =
    activePlan ?? catalog.find((p) => p.id === "free") ?? null;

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
            <p className="text-sm font-semibold text-ink">Riwayat generate</p>
            {!sessions || sessions.length === 0 ? (
              <p className="mt-2 text-sm leading-relaxed text-muted-light">
                Belum ada sesi. Mulai dari{" "}
                <Link href="/generate" className="font-semibold text-viol">
                  generator
                </Link>{" "}
                — sesi kamu bakal tersimpan otomatis di sini.
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {sessions.map((s) => (
                  <li key={s.id}>
                    <Link
                      href={`/generate?session=${s.id}`}
                      className="flex items-center justify-between gap-3 rounded-lg border border-cloud bg-white px-4 py-2.5 text-sm text-ink transition-colors hover:border-viol-mid"
                    >
                      <span className="truncate">{s.title}</span>
                      <span className="shrink-0 text-xs text-muted-light">
                        {new Date(s.updated_at).toLocaleString("id-ID", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="mt-6 border-t border-cloud pt-6">
            <p className="text-sm font-semibold text-ink">Paket kamu</p>
            <div className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-cloud bg-white px-4 py-3">
              <div>
                <p className="text-sm font-bold text-ink">
                  {currentPlan?.name ?? "Gratis"}
                </p>
                <p className="mt-0.5 text-xs text-muted-light">
                  {currentPlan?.id === "free"
                    ? "Termasuk: Security Pack baseline, generator PRD, 3 Build Pack / 24 jam"
                    : "Aktif — kelola tagihan lewat email provider pembayaran"}
                </p>
              </div>
              {currentPlan?.id === "free" && (
                <Link
                  href="/#pricing"
                  className="shrink-0 rounded-md bg-night px-4 py-2 text-xs font-bold uppercase tracking-[0.2px] text-white transition-colors hover:bg-ink"
                >
                  Upgrade
                </Link>
              )}
            </div>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/generate"
              className="rounded-md bg-night px-5 py-2.5 text-center text-sm font-bold uppercase tracking-[0.2px] text-white transition-colors hover:bg-ink"
            >
              Buka Generator
            </Link>
            <Link
              href="/account/settings"
              className="rounded-md border border-cool px-5 py-2.5 text-center text-sm font-medium uppercase tracking-[0.2px] text-ink transition-colors hover:bg-soft"
            >
              Pengaturan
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
