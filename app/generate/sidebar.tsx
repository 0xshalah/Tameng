"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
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

type IconName = "spark" | "search" | "grid" | "clock" | "trash" | "shield" | "plus" | "panel";

function Icon({ name, className = "h-4 w-4" }: { name: IconName; className?: string }) {
  const common = { className, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (name === "spark") return <svg {...common}><path d="m12 3-1.7 5.3L5 10l5.3 1.7L12 17l1.7-5.3L19 10l-5.3-1.7L12 3Z" /></svg>;
  if (name === "search") return <svg {...common}><circle cx="11" cy="11" r="6" /><path d="m16 16 4 4" /></svg>;
  if (name === "grid") return <svg {...common}><rect x="4" y="4" width="6" height="6" rx="1" /><rect x="14" y="4" width="6" height="6" rx="1" /><rect x="4" y="14" width="6" height="6" rx="1" /><rect x="14" y="14" width="6" height="6" rx="1" /></svg>;
  if (name === "clock") return <svg {...common}><circle cx="12" cy="12" r="8" /><path d="M12 8v4l3 2" /></svg>;
  if (name === "trash") return <svg {...common}><path d="M4 7h16M10 11v5M14 11v5M6 7l1 13h10l1-13M9 7V4h6v3" /></svg>;
  if (name === "shield") return <svg {...common}><path d="M12 3 20 6v5.5c0 4.7-3.2 8.5-8 9.8-4.8-1.3-8-5.1-8-9.8V6l8-3Z" /><path d="m8.8 12 2.1 2.1 4.4-4.4" /></svg>;
  if (name === "panel") return <svg {...common}><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M9 4v16M13 9l-2 3 2 3" /></svg>;
  return <svg {...common}><path d="M12 5v14M5 12h14" /></svg>;
}

export function Sidebar({
  activeId,
  onNew,
  onHydrate,
  mobile = false,
}: {
  activeId: string | null;
  onNew: () => void;
  onHydrate: (state: WorkspaceState, id: string) => void;
  mobile?: boolean;
}) {
  const [checked, setChecked] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [sessions, setSessions] = useState<SessionSummary[]>([]);
  const [collapsed, setCollapsed] = useState(() =>
    typeof window !== "undefined" && !mobile && window.localStorage.getItem("tameng-sidebar-collapsed") === "true",
  );
  const router = useRouter();
  const showToast = useToast();
  const isCollapsed = !mobile && collapsed;

  useEffect(() => {
    const supabase = createClient();
    let cancelled = false;
    async function load() {
      try {
        if (!supabase) return;
        const { data: { user } } = await supabase.auth.getUser();
        if (cancelled) return;
        if (!user) {
          setUserEmail(null);
          setSessions([]);
          return;
        }
        setUserEmail(user.email ?? "");
        const { data } = await supabase.from("sessions").select("id, title, updated_at").order("updated_at", { ascending: false }).limit(50);
        if (!cancelled) setSessions(data ?? []);
      } catch {
        // Sidebar tetap berguna walau auth belum disiapkan pada environment ini.
      } finally {
        if (!cancelled) setChecked(true);
      }
    }
    void load();
    return () => { cancelled = true; };
  }, [activeId]);

  function toggleCollapsed() {
    const next = !collapsed;
    setCollapsed(next);
    window.localStorage.setItem("tameng-sidebar-collapsed", String(next));
  }

  async function pick(id: string) {
    const supabase = createClient();
    if (!supabase) return;
    const { data } = await supabase.from("sessions").select("state").eq("id", id).single();
    if (data?.state) onHydrate(data.state as WorkspaceState, id);
  }

  async function remove(id: string) {
    const supabase = createClient();
    if (!supabase) return;
    const { error } = await supabase.from("sessions").delete().eq("id", id);
    if (error) return showToast("Gagal menghapus sesi. Coba lagi ya.", "error");
    if (id === activeId) onNew();
    setSessions((list) => list.filter((session) => session.id !== id));
    showToast("Sesi dihapus.");
  }

  const navItems = [
    { label: "Workspace", icon: "grid" as IconName, active: true },
    { label: "Cari sesi", icon: "search" as IconName, active: false },
    { label: "Aktivitas", icon: "clock" as IconName, active: false },
  ];

  function navigate(label: string) {
    if (label === "Workspace") {
      router.push("/generate");
      return;
    }
    if (isCollapsed) {
      toggleCollapsed();
      window.setTimeout(() => document.getElementById(label === "Cari sesi" ? "session-list" : "tameng-activity")?.scrollIntoView({ behavior: "smooth", block: "start" }), 220);
      return;
    }
    document.getElementById(label === "Cari sesi" ? "session-list" : "tameng-activity")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <aside className={`group/sidebar relative flex h-full shrink-0 flex-col border-r border-white/[0.08] bg-[#111016] text-zinc-300 transition-[width] duration-200 ${isCollapsed ? "w-[68px]" : "w-[256px]"} ${mobile ? "w-[288px] shadow-2xl" : ""}`}>
      <div className={`border-b border-white/[0.08] pb-4 pt-4 ${isCollapsed ? "px-3" : "px-4"}`}>
        <div className={`flex items-center ${isCollapsed ? "justify-center" : "gap-2.5 px-1"}`}>
          <Link href="/" aria-label="Beranda Tameng" className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-lime text-ink"><Icon name="shield" className="h-[18px] w-[18px]" /></Link>
          {!isCollapsed && <><Link href="/" className="font-display text-base font-bold tracking-tight text-white">TAMENG<span className="text-lime">.</span></Link><span className="ml-auto rounded-md border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-zinc-500">Agent</span></>}
        </div>
        <button onClick={onNew} title="Sesi baru" className={`mt-4 flex min-h-11 items-center justify-center gap-2 rounded-[var(--radius-control)] bg-lime py-2.5 text-sm font-bold text-ink transition hover:bg-[#d5ff70] ${isCollapsed ? "w-full px-2" : "w-full px-3"}`}>
          <Icon name="plus" className="h-4 w-4" />{!isCollapsed && " Sesi baru"}
        </button>
      </div>

      {!mobile && <button type="button" onClick={toggleCollapsed} aria-label={isCollapsed ? "Perluas sidebar" : "Minimalkan sidebar"} aria-pressed={isCollapsed} title={isCollapsed ? "Perluas sidebar" : "Minimalkan sidebar"} className="absolute -right-3 top-6 z-20 grid h-7 w-7 place-items-center rounded-full border border-white/15 bg-[#24212d] text-zinc-300 shadow-lg transition hover:bg-violet-500 hover:text-white"><Icon name="panel" className={`h-3.5 w-3.5 transition-transform ${isCollapsed ? "rotate-180" : ""}`} /></button>}

      <div className={`pt-4 ${isCollapsed ? "px-2" : "px-3"}`}>
        {!isCollapsed && <p className="px-2 text-[10px] font-bold uppercase tracking-[0.15em] text-zinc-600">Navigasi</p>}
        <nav className={`${isCollapsed ? "space-y-2" : "mt-2 space-y-1"}`}>
          {navItems.map((item) => (
            <button key={item.label} type="button" onClick={() => navigate(item.label)} title={isCollapsed ? item.label : undefined} className={`flex min-h-11 w-full items-center rounded-[var(--radius-control)] text-left text-sm transition ${isCollapsed ? "justify-center px-2 py-2.5" : "gap-3 px-3 py-2"} ${item.active ? "bg-white/[0.08] text-white" : "text-zinc-500 hover:bg-white/[0.04] hover:text-zinc-300"}`}>
              <Icon name={item.icon} className="h-4 w-4 shrink-0" />{!isCollapsed && item.label}
            </button>
          ))}
        </nav>
      </div>

      {!isCollapsed && <div id="session-list" className="mt-5 min-h-0 flex-1 overflow-y-auto px-3 pb-4">
        <div className="flex items-center justify-between px-2"><p className="text-[10px] font-bold uppercase tracking-[0.15em] text-zinc-600">Sesi terbaru</p>{sessions.length > 0 && <span className="text-[10px] text-zinc-600">{sessions.length}</span>}</div>
        <div className="mt-2">
          {!checked ? (
            <div className="space-y-2 px-2 pt-2" aria-hidden="true"><div className="h-8 animate-pulse rounded-lg bg-white/[0.05]" /><div className="h-8 animate-pulse rounded-lg bg-white/[0.04]" /><div className="h-8 animate-pulse rounded-lg bg-white/[0.03]" /></div>
          ) : !userEmail ? (
            <div className="mx-1 rounded-xl border border-white/[0.08] bg-white/[0.025] p-4"><span className="grid h-8 w-8 place-items-center rounded-lg bg-violet-400/15 text-violet-200"><Icon name="spark" className="h-4 w-4" /></span><p className="mt-3 text-sm font-semibold text-zinc-200">Simpan workspace-mu</p><p className="mt-1 text-xs leading-5 text-zinc-500">Masuk dengan Google agar percakapan dan PRD bisa dibuka lagi.</p><Link href="/login?next=/generate" className="mt-3 inline-flex rounded-lg border border-white/10 bg-white/[0.06] px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/[0.1]">Masuk</Link></div>
          ) : sessions.length === 0 ? (
            <div className="mx-1 rounded-xl border border-dashed border-white/[0.09] p-4 text-xs leading-5 text-zinc-500">Belum ada sesi tersimpan. Mulai dari ide pertamamu.</div>
          ) : (
            <ul className="space-y-1">{sessions.map((session) => <li key={session.id} className={`group flex items-center gap-1 rounded-lg transition ${session.id === activeId ? "bg-violet-400/15" : "hover:bg-white/[0.04]"}`}><button onClick={() => pick(session.id)} className={`min-w-0 flex-1 truncate px-3 py-2 text-left text-sm ${session.id === activeId ? "font-medium text-white" : "text-zinc-500 group-hover:text-zinc-300"}`}>{session.title}</button><button onClick={() => remove(session.id)} aria-label={`Hapus sesi ${session.title}`} className="mr-1 grid h-9 w-9 shrink-0 place-items-center rounded-[var(--radius-control)] text-zinc-600 opacity-0 transition hover:bg-pink/10 hover:text-pink group-hover:opacity-100 focus-visible:opacity-100"><Icon name="trash" className="h-3.5 w-3.5" /></button></li>)}</ul>
          )}
        </div>
      </div>}

      {isCollapsed && <div className="mt-auto flex justify-center p-3"><button type="button" onClick={toggleCollapsed} aria-label="Perluas sidebar untuk melihat sesi" title="Perluas sidebar untuk melihat sesi" className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-400 transition hover:bg-white/[0.08] hover:text-white"><Icon name="clock" className="h-4 w-4" /></button></div>}
      <div className={`border-t border-white/[0.08] p-3 ${isCollapsed ? "hidden" : ""}`}><UserMenu loggedOut="hidden" dropUp /></div>
    </aside>
  );
}
