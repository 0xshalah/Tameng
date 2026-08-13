import type { Metadata } from "next";
import Link from "next/link";
import { adminLogoutAction } from "./actions";
import { AdminLogin } from "./admin-login";
import { isAdminAuthed } from "@/lib/admin-auth";
import { withDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin — Tameng",
  robots: { index: false, follow: false },
};

interface DashboardData {
  waitlistTotal: number;
  generationTotal: number;
  bySource: { source: string; n: number }[];
  byProvider: { provider: string; n: number }[];
  byEvent: { name: string; n: number }[];
  recent: { email: string; source: string; created_at: Date }[];
}

export default async function AdminPage() {
  if (!(await isAdminAuthed())) {
    return <AdminLogin />;
  }

  const data = await withDb<DashboardData>(async (client) => {
    const waitlistTotal = await client.query(
      "select count(*)::int as n from waitlist",
    );
    const generationTotal = await client.query(
      "select count(*)::int as n from generation_log",
    );
    const bySource = await client.query(
      "select source, count(*)::int as n from waitlist group by source order by n desc",
    );
    const byProvider = await client.query(
      "select provider, count(*)::int as n from generation_log group by provider order by n desc",
    );
    const byEvent = await client.query(
      "select name, count(*)::int as n from events group by name order by n desc",
    );
    const recent = await client.query(
      "select email, source, created_at from waitlist order by created_at desc limit 20",
    );
    return {
      waitlistTotal: waitlistTotal.rows[0].n,
      generationTotal: generationTotal.rows[0].n,
      bySource: bySource.rows,
      byProvider: byProvider.rows,
      byEvent: byEvent.rows,
      recent: recent.rows,
    };
  });

  if (!data) {
    return (
      <div className="flex flex-1 items-center justify-center bg-white px-6">
        <p className="text-base text-muted-light">
          DATABASE_URL belum diset di server.
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-white">
      <div className="mx-auto w-full max-w-5xl px-6 py-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/" className="font-display text-xl font-bold tracking-tight text-ink">
              TAMENG<span className="text-lime">.</span>
            </Link>
            <span className="rounded bg-viol px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.25px] text-white">
              Admin
            </span>
          </div>
          <div className="flex items-center gap-3">
            <a
              href="/admin/export"
              className="rounded-md border border-cool px-4 py-2 text-sm font-medium uppercase tracking-[0.2px] text-ink transition-colors hover:bg-soft"
            >
              Ekspor CSV
            </a>
            <form action={adminLogoutAction}>
              <button
                type="submit"
                className="rounded-md bg-night px-4 py-2 text-sm font-bold uppercase tracking-[0.2px] text-white transition-colors hover:bg-ink"
              >
                Keluar
              </button>
            </form>
          </div>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-cloud bg-soft p-6">
            <p className="text-sm font-semibold uppercase tracking-[0.2px] text-muted-light">
              Waitlist
            </p>
            <p className="mt-2 font-display text-5xl font-bold tracking-tight text-ink">
              {data.waitlistTotal}
            </p>
          </div>
          <div className="rounded-lg border border-cloud bg-soft p-6">
            <p className="text-sm font-semibold uppercase tracking-[0.2px] text-muted-light">
              Generate PRD
            </p>
            <p className="mt-2 font-display text-5xl font-bold tracking-tight text-ink">
              {data.generationTotal}
            </p>
          </div>
          <div className="rounded-lg border border-cloud bg-soft p-6">
            <p className="text-sm font-semibold uppercase tracking-[0.2px] text-muted-light">
              Sumber traffic
            </p>
            <p className="mt-2 font-display text-5xl font-bold tracking-tight text-ink">
              {data.bySource.length}
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="rounded-lg border border-cloud p-6">
            <h2 className="font-display text-lg font-medium text-ink">
              Pendaftar terbaru
            </h2>
            {data.recent.length === 0 ? (
              <p className="mt-4 text-sm text-muted-light">
                Belum ada pendaftar. Sebar link-nya dulu.
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-cloud text-xs uppercase tracking-[0.2px] text-muted-light">
                      <th className="py-2 pr-4 font-semibold">Email</th>
                      <th className="py-2 pr-4 font-semibold">Sumber</th>
                      <th className="py-2 font-semibold">Waktu</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recent.map((r) => (
                      <tr key={`${r.email}-${r.created_at.toISOString()}`} className="border-b border-cloud/60">
                        <td className="py-2 pr-4 text-ink">{r.email}</td>
                        <td className="py-2 pr-4 text-muted-light">{r.source}</td>
                        <td className="py-2 whitespace-nowrap text-muted-light">
                          {r.created_at.toLocaleString("id-ID", {
                            dateStyle: "medium",
                            timeStyle: "short",
                          })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-6">
            <div className="rounded-lg border border-cloud p-6">
              <h2 className="font-display text-lg font-medium text-ink">
                Waitlist per sumber
              </h2>
              {data.bySource.length === 0 ? (
                <p className="mt-4 text-sm text-muted-light">Belum ada data.</p>
              ) : (
                <ul className="mt-4 space-y-2">
                  {data.bySource.map((s) => (
                    <li key={s.source} className="flex items-center justify-between rounded-md bg-soft px-4 py-2 text-sm">
                      <span className="text-ink">{s.source}</span>
                      <span className="font-mono font-bold text-ink">{s.n}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-lg border border-cloud p-6">
              <h2 className="font-display text-lg font-medium text-ink">
                Generate PRD per provider
              </h2>
              {data.byProvider.length === 0 ? (
                <p className="mt-4 text-sm text-muted-light">Belum ada generate.</p>
              ) : (
                <ul className="mt-4 space-y-2">
                  {data.byProvider.map((p) => (
                    <li key={p.provider} className="flex items-center justify-between rounded-md bg-soft px-4 py-2 text-sm">
                      <span className="text-ink">{p.provider}</span>
                      <span className="font-mono font-bold text-ink">{p.n}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-lg border border-cloud p-6">
          <h2 className="font-display text-lg font-medium text-ink">
            Event analytics
          </h2>
          {data.byEvent.length === 0 ? (
            <p className="mt-4 text-sm text-muted-light">Belum ada event.</p>
          ) : (
            <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {data.byEvent.map((e) => (
                <li key={e.name} className="flex items-center justify-between rounded-md bg-soft px-4 py-2 text-sm">
                  <span className="text-ink">{e.name}</span>
                  <span className="font-mono font-bold text-ink">{e.n}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
