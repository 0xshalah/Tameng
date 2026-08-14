"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useToast } from "@/app/components/toast";
import { UserMenu } from "@/app/components/user-menu";
import { createClient } from "@/lib/supabase/client";
import type { WorkspaceState } from "./generator";

export interface SessionSummary {
  id: string;
  title: string;
  updated_at: string;
}

export function Sidebar({
  activeId,
  onNew,
  onHydrate,
}: {
  activeId: string | null;
  onNew: () => void;
  onHydrate: (state: WorkspaceState, id: string) => void;
}) {
  const [checked, setChecked] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [sessions, setSessions] = useState<SessionSummary[]>([]);
  const showToast = useToast();

  useEffect(() => {
    const supabase = createClient();
    let cancelled = false;

    async function load() {
      try {
        if (!supabase) return;
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (cancelled) return;
        if (!user) {
          setUserEmail(null);
          setSessions([]);
          return;
        }
        setUserEmail(user.email ?? "");
        const { data } = await supabase
          .from("sessions")
          .select("id, title, updated_at")
          .order("updated_at", { ascending: false })
          .limit(50);
        if (!cancelled) setSessions(data ?? []);
      } catch {
        // jaringan / auth belum siap — sidebar tampil kosong
      } finally {
        if (!cancelled) setChecked(true);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [activeId]);

  async function pick(id: string) {
    const supabase = createClient();
    if (!supabase) return;
    const { data } = await supabase
      .from("sessions")
      .select("state")
      .eq("id", id)
      .single();
    if (data?.state) {
      onHydrate(data.state as WorkspaceState, id);
    }
  }

  async function remove(id: string, e: React.MouseEvent) {
    e.stopPropagation();
    const supabase = createClient();
    if (!supabase) return;
    const { error } = await supabase.from("sessions").delete().eq("id", id);
    if (error) {
      showToast("Gagal menghapus sesi. Coba lagi ya.", "error");
      return;
    }
    if (id === activeId) onNew();
    setSessions((list) => list.filter((s) => s.id !== id));
    showToast("Sesi dihapus.");
  }

  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-cloud bg-soft lg:flex">
      <div className="p-4">
        <button
          onClick={onNew}
          className="w-full rounded-md bg-night px-4 py-2.5 text-sm font-bold uppercase tracking-[0.2px] text-white transition-colors hover:bg-ink"
        >
          + Sesi Baru
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-2 pb-4">
        {!checked ? (
          <div className="space-y-2 px-2 pt-2" aria-hidden="true">
            <div className="h-9 animate-pulse rounded-md bg-cool/40" />
            <div className="h-9 animate-pulse rounded-md bg-cool/30" />
            <div className="h-9 animate-pulse rounded-md bg-cool/20" />
          </div>
        ) : !userEmail ? (
          <div className="mx-2 rounded-lg border border-cloud bg-white p-4">
            <p className="text-sm font-semibold text-ink">
              Riwayat belum tersimpan
            </p>
            <p className="mt-2 text-sm leading-relaxed text-muted-light">
              Masuk pakai Google supaya tiap sesi generate kamu tersimpan dan
              bisa dibuka lagi kapan aja.
            </p>
            <Link
              href="/login?next=/generate"
              className="mt-3 inline-block rounded-md bg-night px-4 py-2 text-sm font-bold uppercase tracking-[0.2px] text-white transition-colors hover:bg-ink"
            >
              Masuk
            </Link>
          </div>
        ) : sessions.length === 0 ? (
          <p className="px-2 pt-2 text-sm text-muted-light">
            Belum ada sesi. Mulai dari ide pertamamu.
          </p>
        ) : (
          <ul className="space-y-1">
            {sessions.map((s) => (
              <li key={s.id}>
                <button
                  onClick={() => pick(s.id)}
                  className={`group flex w-full items-center justify-between gap-2 rounded-md px-3 py-2 text-left text-sm transition-colors ${
                    s.id === activeId
                      ? "bg-viol-deep/10 font-semibold text-ink"
                      : "text-muted-light hover:bg-white hover:text-ink"
                  }`}
                >
                  <span className="truncate">{s.title}</span>
                  <span
                    role="button"
                    aria-label="Hapus sesi"
                    tabIndex={0}
                    onClick={(e) => remove(s.id, e)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") remove(s.id, e as unknown as React.MouseEvent);
                    }}
                    className="hidden shrink-0 rounded px-1 font-mono text-pink group-hover:inline"
                  >
                    ✕
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="border-t border-cloud p-3">
        <UserMenu loggedOut="hidden" dropUp />
      </div>
    </aside>
  );
}
