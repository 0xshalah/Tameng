"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { CatalogPlan } from "@/lib/plans";
import { createClient } from "@/lib/supabase/client";

function formatIdr(value: number): string {
  if (value === 0) return "Rp0";
  return `Rp${value.toLocaleString("id-ID")}`;
}

export function SettingsClient({
  email,
  name,
  avatarUrl,
  catalog,
  activePlanId,
}: {
  email: string;
  name: string;
  avatarUrl: string | null;
  catalog: CatalogPlan[];
  activePlanId: string;
}) {
  const router = useRouter();
  const [displayName, setDisplayName] = useState(name);
  const [profileStatus, setProfileStatus] = useState<string | null>(null);
  const [profileBusy, setProfileBusy] = useState(false);
  const [logoutBusy, setLogoutBusy] = useState(false);
  const [dataStatus, setDataStatus] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [dataBusy, setDataBusy] = useState(false);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createClient();
    if (!supabase) return;
    setProfileBusy(true);
    setProfileStatus(null);
    const { error } = await supabase.auth.updateUser({
      data: { full_name: displayName.trim() },
    });
    setProfileBusy(false);
    setProfileStatus(
      error ? "Gagal menyimpan. Coba lagi ya." : "Nama tampilan tersimpan.",
    );
  }

  async function logoutEverywhere() {
    const supabase = createClient();
    if (!supabase) return;
    setLogoutBusy(true);
    await supabase.auth.signOut({ scope: "global" }).catch(() => {});
    router.push("/");
    router.refresh();
  }

  async function exportData() {
    const supabase = createClient();
    if (!supabase) return;
    setDataBusy(true);
    setDataStatus(null);
    try {
      const { data, error } = await supabase
        .from("sessions")
        .select("*")
        .order("updated_at", { ascending: false });
      if (error) throw error;
      const payload = {
        exported_at: new Date().toISOString(),
        account: { name: displayName, email },
        sessions: data ?? [],
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `tameng-data-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setDataStatus("Data kamu sudah terdownload sebagai JSON.");
    } catch {
      setDataStatus("Ekspor gagal. Coba lagi ya.");
    } finally {
      setDataBusy(false);
    }
  }

  async function deleteAllSessions() {
    const supabase = createClient();
    if (!supabase) return;
    setDataBusy(true);
    const { error } = await supabase.from("sessions").delete();
    setDataBusy(false);
    setConfirmDelete(false);
    setDataStatus(
      error
        ? "Gagal menghapus sesi. Coba lagi ya."
        : "Semua sesi generate kamu sudah dihapus.",
    );
  }

  return (
    <div className="flex-1 bg-white">
      <div className="mx-auto w-full max-w-3xl px-6 py-12">
        <p className="text-[15px] font-medium uppercase tracking-[0.2px] text-viol">
          Pengaturan
        </p>
        <h1 className="mt-3 font-display text-3xl font-medium leading-[1.25] tracking-tight text-ink">
          Kelola akunmu
        </h1>

        <section className="mt-10 rounded-2xl border border-cloud p-8">
          <h2 className="font-display text-lg font-medium text-ink">Profil</h2>
          <div className="mt-5 flex items-center gap-4">
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatarUrl}
                alt=""
                width={64}
                height={64}
                referrerPolicy="no-referrer"
                className="h-16 w-16 rounded-full border border-cloud"
              />
            ) : (
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-viol-deep font-display text-2xl font-bold text-white">
                {(displayName || email).charAt(0).toUpperCase()}
              </span>
            )}
            <div>
              <p className="text-base font-semibold text-ink">{email}</p>
              <span className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-cloud bg-soft px-2.5 py-0.5 text-xs font-medium text-muted-light">
                Masuk dengan Google
              </span>
            </div>
          </div>
          <form onSubmit={saveProfile} className="mt-6">
            <label htmlFor="display-name" className="text-sm font-semibold text-ink">
              Nama tampilan
            </label>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
              <input
                id="display-name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                maxLength={80}
                className="w-full rounded-md border border-cool bg-white px-3 py-2.5 text-base text-ink outline-none focus:border-viol focus:ring-2 focus:ring-[#9dc1f5]/50"
              />
              <button
                type="submit"
                disabled={profileBusy || displayName.trim() === name}
                className="shrink-0 rounded-md bg-night px-5 py-2.5 text-sm font-bold uppercase tracking-[0.2px] text-white transition-colors hover:bg-ink disabled:opacity-50"
              >
                {profileBusy ? "Menyimpan..." : "Simpan"}
              </button>
            </div>
            {profileStatus && (
              <p className="mt-2 text-sm font-medium text-viol">{profileStatus}</p>
            )}
            <p className="mt-3 text-xs leading-relaxed text-muted-light">
              Foto profil mengikuti akun Google kamu dan tidak bisa diubah dari
              sini.
            </p>
          </form>
        </section>

        <section className="mt-6 rounded-2xl border border-cloud p-8">
          <h2 className="font-display text-lg font-medium text-ink">Keamanan</h2>
          <div className="mt-4 space-y-2 text-sm leading-relaxed text-muted-light">
            <p>
              Provider login: <span className="font-semibold text-ink">Google</span>
            </p>
            <p>
              Email terhubung: <span className="font-semibold text-ink">{email}</span>
            </p>
          </div>
          <button
            onClick={logoutEverywhere}
            disabled={logoutBusy}
            className="mt-5 rounded-md border border-cool px-5 py-2.5 text-sm font-medium uppercase tracking-[0.2px] text-ink transition-colors hover:bg-soft disabled:opacity-50"
          >
            {logoutBusy ? "Memproses..." : "Keluar dari semua perangkat"}
          </button>
        </section>

        <section className="mt-6 rounded-2xl border border-cloud p-8">
          <h2 className="font-display text-lg font-medium text-ink">Data kamu</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-light">
            Tameng hanya menyimpan riwayat generate (ide, jawaban, PRD) dan
            email kamu. Tidak ada data lain.
          </p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <button
              onClick={exportData}
              disabled={dataBusy}
              className="rounded-md border border-cool px-5 py-2.5 text-sm font-medium uppercase tracking-[0.2px] text-ink transition-colors hover:bg-soft disabled:opacity-50"
            >
              Ekspor data (JSON)
            </button>
            {!confirmDelete ? (
              <button
                onClick={() => setConfirmDelete(true)}
                disabled={dataBusy}
                className="rounded-md border border-pink px-5 py-2.5 text-sm font-medium uppercase tracking-[0.2px] text-pink transition-colors hover:bg-pink/10 disabled:opacity-50"
              >
                Hapus semua sesi
              </button>
            ) : (
              <button
                onClick={deleteAllSessions}
                disabled={dataBusy}
                className="rounded-md bg-pink px-5 py-2.5 text-sm font-bold uppercase tracking-[0.2px] text-ink transition-opacity disabled:opacity-50"
              >
                Yakin? Klik lagi untuk hapus
              </button>
            )}
          </div>
          {dataStatus && (
            <p className="mt-3 text-sm font-medium text-viol">{dataStatus}</p>
          )}
          <p className="mt-4 text-xs leading-relaxed text-muted-light">
            Mau hapus akun sepenuhnya (termasuk auth Google-nya)? Kirim email
            ke tim Tameng dari alamat terdaftar — kami proses manual maksimal
            3x24 jam.
          </p>
        </section>

        <section className="mt-6 rounded-2xl border border-cloud p-8">
          <h2 className="font-display text-lg font-medium text-ink">Langganan</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {catalog.map((p) => {
              const isActive = p.id === activePlanId;
              return (
                <div
                  key={p.id}
                  className={`rounded-xl border p-4 ${
                    isActive
                      ? "border-viol bg-soft"
                      : "border-cloud bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-bold text-ink">{p.name}</p>
                    {isActive && (
                      <span className="rounded-full bg-lime px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.25px] text-ink">
                        Aktif
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-muted-light">
                    {formatIdr(p.price_idr)}
                    {p.interval === "monthly" ? "/bulan" : ""}
                  </p>
                  <ul className="mt-2 space-y-1">
                    {p.features.slice(0, 2).map((f) => (
                      <li key={f} className="text-xs leading-relaxed text-muted-light">
                        • {f}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
          {activePlanId === "free" ? (
            <Link
              href="/#pricing"
              className="mt-5 inline-block rounded-md bg-night px-5 py-2.5 text-sm font-bold uppercase tracking-[0.2px] text-white transition-colors hover:bg-ink"
            >
              Upgrade — pembayaran segera hadir
            </Link>
          ) : (
            <p className="mt-5 text-sm text-muted-light">
              Terima kasih sudah berlangganan. Kelola tagihanmu lewat email
              dari provider pembayaran.
            </p>
          )}
        </section>

        <div className="mt-8">
          <Link
            href="/account"
            className="text-sm font-semibold text-viol transition-colors hover:text-viol-deep"
          >
            ← Kembali ke akun
          </Link>
        </div>
      </div>
    </div>
  );
}
