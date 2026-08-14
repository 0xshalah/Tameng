"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { askTamengAction, generatePrdAction } from "./actions";
import { ArtifactPanel } from "./artifact-panel";
import { Sidebar } from "./sidebar";
import { InputTools, type ImportedDocument } from "./input-tools";
import { useToast } from "@/app/components/toast";
import { UserMenu } from "@/app/components/user-menu";
import { track } from "@/lib/analytics";
import { createClient } from "@/lib/supabase/client";
import type { PrdDocument, SecurityToggles } from "@/lib/ai/types";

export interface WorkspaceState {
  sessionId: string | null;
  step: "empty" | "chat" | "security" | "done";
  idea: string;
  questions: string[];
  answers: string[];
  ready: boolean;
  toggles: SecurityToggles;
  prd: PrdDocument | null;
  demoMode: boolean;
  generationId: string | null;
  document: ImportedDocument | null;
}

type IconName =
  | "spark"
  | "panel"
  | "search"
  | "more"
  | "arrow"
  | "attach"
  | "mic"
  | "check"
  | "shield"
  | "file"
  | "menu"
  | "close";

function Icon({ name, className = "h-4 w-4" }: { name: IconName; className?: string }) {
  const common = { className, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (name === "spark") return <svg {...common}><path d="m12 3-1.7 5.3L5 10l5.3 1.7L12 17l1.7-5.3L19 10l-5.3-1.7L12 3Z" /><path d="m19 16-.7 2.3L16 19l2.3.7L19 22l.7-2.3L22 19l-2.3-.7L19 16Z" /></svg>;
  if (name === "panel") return <svg {...common}><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M9 4v16" /></svg>;
  if (name === "search") return <svg {...common}><circle cx="11" cy="11" r="6" /><path d="m16 16 4 4" /></svg>;
  if (name === "more") return <svg {...common}><circle cx="5" cy="12" r="1" fill="currentColor" /><circle cx="12" cy="12" r="1" fill="currentColor" /><circle cx="19" cy="12" r="1" fill="currentColor" /></svg>;
  if (name === "arrow") return <svg {...common}><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></svg>;
  if (name === "attach") return <svg {...common}><path d="m20.2 11.2-7.7 7.7a5 5 0 0 1-7.1-7.1l8.1-8.1a3.5 3.5 0 1 1 5 5L10.2 17a2 2 0 1 1-2.8-2.8l7.1-7.1" /></svg>;
  if (name === "mic") return <svg {...common}><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8" /></svg>;
  if (name === "check") return <svg {...common}><path d="m5 12 4.2 4L19 6.5" /></svg>;
  if (name === "shield") return <svg {...common}><path d="M12 3 20 6v5.5c0 4.7-3.2 8.5-8 9.8-4.8-1.3-8-5.1-8-9.8V6l8-3Z" /><path d="m8.8 12 2.1 2.1 4.4-4.4" /></svg>;
  if (name === "file") return <svg {...common}><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v5h5M9 13h6M9 17h4" /></svg>;
  if (name === "menu") return <svg {...common}><path d="M4 7h16M4 12h16M4 17h16" /></svg>;
  return <svg {...common}><path d="m6 6 12 12M18 6 6 18" /></svg>;
}

const EMPTY_TOGGLES: SecurityToggles = {
  hasLogin: false,
  hasPersonalData: false,
  hasPayments: false,
  hasFileUploads: false,
  hasRoles: false,
};

const EMPTY_STATE: WorkspaceState = {
  sessionId: null,
  step: "empty",
  idea: "",
  questions: [],
  answers: [],
  ready: false,
  toggles: EMPTY_TOGGLES,
  prd: null,
  demoMode: false,
  generationId: null,
  document: null,
};

const DRAFT_KEY = "tameng-anonymous-draft";
const SUGGESTIONS = [
  { label: "Booking futsal", value: "App booking lapangan futsal buat komunitas kampus" },
  { label: "Kasir kedai kopi", value: "Sistem kasir + laporan harian buat kedai kopi kecil" },
];

const TOGGLE_ITEMS: { key: keyof SecurityToggles; label: string; hint: string }[] = [
  { key: "hasLogin", label: "Ada login / akun pengguna?", hint: "Aturan auth dan password langsung dimasukkan." },
  { key: "hasPersonalData", label: "Menyimpan data pribadi?", hint: "RLS dan checklist UU PDP disiapkan." },
  { key: "hasPayments", label: "Ada pembayaran?", hint: "Standar webhook dan idempotency ikut diperiksa." },
  { key: "hasFileUploads", label: "Ada upload file?", hint: "Validasi tipe, ukuran, dan storage aman." },
  { key: "hasRoles", label: "Ada peran berbeda?", hint: "RBAC dan policy admin ditambahkan." },
];

function safeWorkspaceState(raw: unknown): WorkspaceState {
  if (!raw || typeof raw !== "object") return EMPTY_STATE;
  const s = raw as Partial<WorkspaceState>;
  return {
    ...EMPTY_STATE,
    ...s,
    sessionId: null,
    toggles: { ...EMPTY_TOGGLES, ...(s.toggles ?? {}) },
  };
}

function StagePill({ ws, pending }: { ws: WorkspaceState; pending: boolean }) {
  const label = pending
    ? "Sedang bekerja"
    : ws.step === "done"
      ? "PRD siap"
      : ws.step === "security"
        ? "Security pass"
        : ws.step === "chat"
          ? "Klarifikasi"
          : "Sesi baru";
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.06] px-2.5 py-1 text-[11px] font-medium text-zinc-300">
      <span className={`h-1.5 w-1.5 rounded-full ${pending ? "animate-pulse bg-lime" : ws.step === "done" ? "bg-lime" : "bg-violet-300"}`} />
      {label}
    </span>
  );
}

function DocumentContextBadge({ document, onClear }: { document: ImportedDocument; onClear: () => void }) {
  return <div className="mx-1 mb-2 flex items-center gap-2 rounded-lg border border-lime/20 bg-lime/10 px-2.5 py-2 text-left"><Icon name="file" className="h-3.5 w-3.5 shrink-0 text-lime" /><span className="min-w-0 flex-1 truncate text-xs font-medium text-zinc-200">Konteks: {document.name}</span><span className="hidden text-[10px] text-zinc-500 sm:inline">{document.truncated ? "diringkas" : `${document.originalCharCount.toLocaleString("id-ID")} karakter`}</span><button type="button" onClick={onClear} aria-label={`Hapus konteks ${document.name}`} title="Hapus konteks dokumen" className="grid h-5 w-5 place-items-center rounded text-zinc-400 transition hover:bg-white/10 hover:text-white"><Icon name="close" className="h-3 w-3" /></button></div>;
}

function AgentActivity({ ws, pending, compact = false }: { ws: WorkspaceState; pending: boolean; compact?: boolean }) {
  const complete = ws.step === "done";
  const security = ws.step === "security" || complete;
  const clarified = ws.step === "chat" || security;
  const rows = [
    { title: "Memetakan ide produk", body: ws.idea ? "Konteks produk sudah diterima dan disimpan di workspace." : "Mulai dari satu ide produk atau layanan.", done: Boolean(ws.idea), icon: "spark" as IconName },
    { title: "Mengurai kebutuhan", body: clarified ? "Tameng mengumpulkan jawaban penting sebelum menulis spesifikasi." : "Pertanyaan klarifikasi akan muncul di percakapan.", done: clarified, icon: "search" as IconName },
    { title: "Menjalankan security pass", body: security ? "Aturan auth, data, pembayaran, upload, dan role sedang dipilih." : "Security pass dimulai setelah konteks produk cukup.", done: security, icon: "shield" as IconName },
    { title: "Menyusun PRD & Build Pack", body: complete ? "Artifact PRD tersedia untuk ditinjau dan diekspor." : "Output akan muncul sebagai artifact di sisi kanan.", done: complete, icon: "file" as IconName },
  ];

  if (compact) {
    return (
      <section id="tameng-activity" className="mx-auto mb-6 flex w-full max-w-3xl items-center gap-3 rounded-[var(--radius-card)] border border-white/[0.06] bg-white/[0.025] px-4 py-3">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[var(--radius-control)] bg-lime/10 text-lime"><Icon name="spark" className="h-4 w-4" /></span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-zinc-200">Tameng siap membantu</p>
          <p className="truncate text-xs text-zinc-400">Tulis ide produk untuk memulai klarifikasi PRD dan security pass.</p>
        </div>
        {pending && <span className="text-xs font-medium text-lime">Working…</span>}
      </section>
    );
  }

  return (
    <section id="tameng-activity" className="mx-auto mb-6 w-full max-w-3xl overflow-hidden rounded-[var(--radius-panel)] border border-white/[0.06] bg-white/[0.02]">
      <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2.5">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-lime text-ink"><Icon name="spark" className="h-4 w-4" /></span>
          <div>
            <p className="text-sm font-semibold text-white">Tameng sedang mengerjakan</p>
            <p className="text-[11px] text-zinc-400">PRD, security pass, dan Build Pack dalam satu workspace.</p>
          </div>
        </div>
        {pending && <span className="text-xs font-medium text-lime">Working…</span>}
      </div>
      <div className="grid divide-y divide-white/[0.06] sm:grid-cols-2 sm:divide-x sm:divide-y-0">
        {rows.map((row, index) => (
          <div key={row.title} className="flex gap-3 p-4">
            <span className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg border ${row.done ? "border-lime/30 bg-lime/10 text-lime" : index === 0 && pending ? "border-violet-300/40 bg-violet-300/10 text-violet-200" : "border-white/10 bg-white/[0.03] text-zinc-500"}`}>
              {row.done ? <Icon name="check" className="h-4 w-4" /> : <Icon name={row.icon} className="h-4 w-4" />}
            </span>
            <div className="min-w-0">
              <p className={`text-sm font-medium ${row.done ? "text-white" : "text-zinc-400"}`}>{row.title}</p>
              <p className="mt-1 text-xs leading-5 text-zinc-400">{row.body}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

async function persistSession(st: WorkspaceState): Promise<string | null> {
  const supabase = createClient();
  if (!supabase) return st.sessionId;
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return st.sessionId;
    const title = st.idea.slice(0, 48) || "Sesi baru";
    if (st.sessionId) {
      await supabase.from("sessions").update({ state: st, title }).eq("id", st.sessionId);
      return st.sessionId;
    }
    const { data } = await supabase.from("sessions").insert({ user_id: user.id, title, state: st }).select("id").single();
    return data?.id ?? null;
  } catch {
    return st.sessionId;
  }
}

export function Generator() {
  const [ws, setWs] = useState<WorkspaceState>(EMPTY_STATE);
  const [chatInput, setChatInput] = useState("");
  const [ideaInput, setIdeaInput] = useState("");
  const [artifactOpen, setArtifactOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [needsLogin, setNeedsLogin] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const flowStartRef = useRef<number | null>(null);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const saveToastRef = useRef(false);
  const showToast = useToast();

  useEffect(() => {
    const container = chatScrollRef.current;
    if (!container) return;
    if (ws.step === "empty") {
      container.scrollTop = 0;
      return;
    }
    container.scrollTo({ top: container.scrollHeight, behavior: "smooth" });
  }, [ws.questions.length, ws.answers.length, ws.step, isPending]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sid = params.get("session");
    if (!sid) return;
    const supabase = createClient();
    if (!supabase) return;
    void supabase.from("sessions").select("state").eq("id", sid).single().then(({ data }) => {
      if (data?.state) hydrate(data.state as WorkspaceState, sid);
    });
  }, []);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("session")) return;
    const timer = setTimeout(() => {
      try {
        const raw = localStorage.getItem(DRAFT_KEY);
        if (!raw) return;
        const restored = safeWorkspaceState(JSON.parse(raw));
        if (restored.step !== "empty" && restored.idea) {
          setWs(restored);
          setArtifactOpen(Boolean(restored.prd));
        }
      } catch {
        clearDraft();
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  function hydrate(state: WorkspaceState, id: string) {
    setWs({ ...EMPTY_STATE, ...state, sessionId: id, toggles: { ...EMPTY_TOGGLES, ...(state.toggles ?? {}) } });
    setError(null);
    setNeedsLogin(false);
    setArtifactOpen(Boolean(state.prd));
    setMobileNavOpen(false);
  }

  function saveDraftForLogin(state: WorkspaceState) {
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(state)); } catch { /* storage optional */ }
  }

  function clearDraft() {
    try { localStorage.removeItem(DRAFT_KEY); } catch { /* storage optional */ }
  }

  function commit(next: WorkspaceState) {
    setWs(next);
    void persistSession(next).then((id) => {
      if (id && id !== next.sessionId) {
        setWs((current) => (current.sessionId ? current : { ...current, sessionId: id }));
        if (!saveToastRef.current) {
          saveToastRef.current = true;
          showToast("Sesi tersimpan otomatis");
        }
      }
    });
  }

  function useDocument(document: ImportedDocument) {
    const next = { ...ws, document };
    commit(next);
  }

  function appendVoiceToIdea(transcript: string) {
    setIdeaInput((current) => `${current}${current.trim() ? " " : ""}${transcript}`.slice(0, 2000));
  }

  function appendVoiceToChat(transcript: string) {
    setChatInput((current) => `${current}${current.trim() ? " " : ""}${transcript}`.slice(0, 500));
  }

  function trackFlowCompleted(turns: number) {
    const durationMs = flowStartRef.current ? Date.now() - flowStartRef.current : 0;
    track("flow_completed", { turns_count: turns, duration_ms: durationMs });
  }

  function startIdea(rawIdea: string) {
    const idea = rawIdea.trim();
    if (idea.length < 20 || isPending) return;
    setError(null);
    startTransition(async () => {
      const res = await askTamengAction({ ok: false }, { idea, answers: [], documentContext: ws.document?.text });
      if (!res.ok) return setError(res.error ?? "Ada yang salah. Coba lagi ya.");
      track("flow_started", { idea_length: idea.length });
      flowStartRef.current = Date.now();
      const next: WorkspaceState = { ...EMPTY_STATE, sessionId: ws.sessionId, document: ws.document, step: "chat", idea, questions: res.ready ? [] : res.question ? [res.question] : [], ready: res.ready === true };
      if (res.ready) trackFlowCompleted(0);
      commit(next);
    });
  }

  function sendAnswer() {
    const answer = chatInput.trim();
    if (!answer || isPending) return;
    setError(null);
    const nextAnswers = [...ws.answers, answer];
    setChatInput("");
    startTransition(async () => {
      const res = await askTamengAction({ ok: false }, { idea: ws.idea, answers: nextAnswers, documentContext: ws.document?.text });
      if (!res.ok) return setError(res.error ?? "Ada yang salah. Coba lagi ya.");
      const ready = res.ready === true || (res.question == null && nextAnswers.length >= 8);
      const next: WorkspaceState = { ...ws, answers: nextAnswers, questions: ready || !res.question ? ws.questions : [...ws.questions, res.question], ready };
      if (ready) trackFlowCompleted(nextAnswers.length);
      commit(next);
    });
  }

  function generate() {
    setError(null);
    setNeedsLogin(false);
    track("security_toggles_set", { toggle_count: Object.values(ws.toggles).filter(Boolean).length });
    startTransition(async () => {
      const res = await generatePrdAction({ idea: ws.idea, answers: ws.answers, toggles: ws.toggles, documentContext: ws.document?.text });
      if (!res.ok || !res.prd) {
        if (res.needsLogin) {
          saveDraftForLogin(ws);
          setNeedsLogin(true);
        }
        return setError(res.error ?? "Ada yang salah. Coba lagi ya.");
      }
      const next: WorkspaceState = { ...ws, step: "done", prd: { ...res.prd, demoMode: res.demoMode ?? false }, demoMode: res.demoMode ?? false, generationId: res.generationId ?? null };
      setArtifactOpen(true);
      clearDraft();
      commit(next);
    });
  }

  function reset() {
    setWs(EMPTY_STATE);
    setIdeaInput("");
    setChatInput("");
    setArtifactOpen(false);
    setError(null);
    setNeedsLogin(false);
    clearDraft();
    saveToastRef.current = false;
    window.history.replaceState(null, "", "/generate");
    setMobileNavOpen(false);
    setMoreOpen(false);
  }

  const showComposer = ws.step === "chat" && !ws.ready;
  const title = ws.idea ? ws.idea.slice(0, 56) : "Tameng Agent";

  return (
    <div className="flex h-dvh min-w-0 overflow-hidden bg-[#0c0b10] text-zinc-100">
      <div className="hidden lg:flex"><Sidebar activeId={ws.sessionId} onNew={reset} onHydrate={hydrate} /></div>
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button aria-label="Tutup navigasi" onClick={() => setMobileNavOpen(false)} className="absolute inset-0 bg-black/60" />
          <div className="relative h-full w-[288px] shadow-2xl"><Sidebar activeId={ws.sessionId} onNew={reset} onHydrate={hydrate} mobile /></div>
        </div>
      )}

      <main className="flex min-h-0 min-w-0 flex-1 flex-col">
        <header className="flex h-[var(--workspace-header)] shrink-0 items-center justify-between border-b border-white/[0.08] bg-[#111016]/95 px-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <button onClick={() => setMobileNavOpen(true)} aria-label="Buka navigasi" className="grid h-11 w-11 place-items-center rounded-[var(--radius-control)] text-zinc-400 hover:bg-white/[0.06] hover:text-white lg:hidden"><Icon name="menu" /></button>
            <div className="hidden items-center gap-2 lg:flex"><span className="grid h-8 w-8 place-items-center rounded-lg bg-lime text-ink"><Icon name="shield" className="h-[18px] w-[18px]" /></span><span className="text-sm font-bold tracking-tight text-white">TAMENG<span className="text-lime">.</span></span></div>
            <span className="hidden h-5 w-px bg-white/10 lg:block" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">{title}</p>
              <div className="mt-0.5 hidden sm:block"><StagePill ws={ws} pending={isPending} /></div>
            </div>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2">
            {ws.prd && <button onClick={() => setArtifactOpen((value) => !value)} className="hidden min-h-11 items-center gap-2 rounded-[var(--radius-control)] border border-white/10 bg-white/[0.04] px-3 text-xs font-semibold text-zinc-200 transition hover:bg-white/[0.09] sm:flex"><Icon name="panel" className="h-3.5 w-3.5" /> Artifact</button>}
            <div className="relative"><button type="button" title="Aksi sesi lainnya" aria-label="Aksi sesi lainnya" aria-expanded={moreOpen} onClick={() => setMoreOpen((value) => !value)} className="grid h-11 w-11 place-items-center rounded-[var(--radius-control)] text-zinc-400 transition hover:bg-white/[0.06] hover:text-white"><Icon name="more" /></button>{moreOpen && <div role="menu" className="absolute right-0 top-12 z-30 w-56 rounded-[var(--radius-panel)] border border-white/10 bg-[#1a1822] p-1.5 shadow-2xl"><button type="button" role="menuitem" disabled={!ws.prd} onClick={() => { setArtifactOpen(Boolean(ws.prd)); setMoreOpen(false); }} className="flex w-full items-center rounded-lg px-3 py-2 text-left text-xs font-medium text-zinc-200 transition hover:bg-white/[0.07] disabled:cursor-not-allowed disabled:opacity-40">{ws.prd ? "Buka/tutup artifact" : "Artifact belum tersedia"}</button><button type="button" role="menuitem" onClick={() => { saveDraftForLogin(ws); setMoreOpen(false); showToast("Draft disimpan di browser ini."); }} className="flex w-full items-center rounded-lg px-3 py-2 text-left text-xs font-medium text-zinc-200 transition hover:bg-white/[0.07]">Simpan draft lokal</button><button type="button" role="menuitem" onClick={() => { reset(); setMoreOpen(false); }} className="flex w-full items-center rounded-lg px-3 py-2 text-left text-xs font-medium text-zinc-200 transition hover:bg-white/[0.07]">Mulai sesi baru</button></div>}</div>
            <div className="hidden sm:block"><UserMenu compact align="right" /></div>
          </div>
        </header>

        <div className="relative flex min-h-0 flex-1 overflow-hidden">
          <section className="flex min-h-0 min-w-0 flex-1 flex-col bg-[radial-gradient(circle_at_50%_-20%,rgba(106,95,193,0.18),transparent_35%),#0c0b10]">
            <div ref={chatScrollRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
              <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-8 sm:py-8 lg:px-10">
                <AgentActivity ws={ws} pending={isPending} compact={ws.step === "empty"} />
                {ws.step === "empty" ? (
                  <section className="mx-auto max-w-3xl pt-6 text-center sm:pt-8">
                    <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-lime/20 bg-lime/10 text-lime shadow-[0_0_32px_-12px_rgba(194,239,78,0.7)]"><Icon name="spark" className="h-6 w-6" /></span>
                    <h1 className="mt-5 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">Mulai dari ide. Tameng susun PRD.</h1>
                    <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-zinc-400 sm:text-base">Tulis produk yang ingin kamu bangun. Kami bantu memecah kebutuhan dan menyiapkan security build pack.</p>
                    <form onSubmit={(event) => { event.preventDefault(); startIdea(ideaInput); }} className="mt-8 rounded-[var(--radius-panel)] border border-white/[0.13] bg-[#17151f] p-2 text-left shadow-[0_24px_80px_-30px_rgba(0,0,0,0.9)] transition focus-within:border-violet-300/60 focus-within:ring-4 focus-within:ring-violet-300/10">
                      <textarea value={ideaInput} onChange={(event) => setIdeaInput(event.target.value)} maxLength={2000} rows={3} placeholder="Contoh: app booking lapangan futsal dengan login pelanggan dan admin yang kelola jadwal…" className="w-full resize-none bg-transparent px-3 py-2 text-base leading-7 text-white outline-none placeholder:text-zinc-500" />
                      {ws.document && <DocumentContextBadge document={ws.document} onClear={() => commit({ ...ws, document: null })} />}
                      <div className="flex items-center justify-between gap-3 px-2 pb-1">
                        <div className="flex items-center gap-1"><InputTools disabled={isPending} onTranscript={appendVoiceToIdea} onDocument={useDocument} /><span className="text-xs text-zinc-500">{ideaInput.length}/2000</span></div>
                        <button type="submit" disabled={isPending || ideaInput.trim().length < 20} className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-control)] bg-lime px-4 py-2 text-sm font-bold text-ink transition hover:bg-[#d5ff70] disabled:cursor-not-allowed disabled:opacity-40">{isPending ? "Menganalisis…" : "Mulai"}<Icon name="arrow" className="h-4 w-4" /></button>
                      </div>
                    </form>
                    {error && <p className="mt-3 text-sm font-medium text-pink">{error}</p>}
                    <div className="mt-5 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:justify-center">
                      {SUGGESTIONS.map((suggestion) => <button key={suggestion.value} aria-label={suggestion.value} onClick={() => setIdeaInput(suggestion.value)} className="min-h-10 rounded-[var(--radius-control)] border border-white/[0.08] bg-white/[0.025] px-3 py-2 text-xs font-medium text-zinc-400 transition hover:border-lime/30 hover:bg-lime/10 hover:text-white">{suggestion.label}</button>)}
                    </div>
                    <p className="mt-5 text-xs leading-5 text-zinc-400">Sesi akan tersimpan setelah kamu masuk akun.</p>
                  </section>
                ) : (
                  <div className="mx-auto max-w-3xl space-y-5 pb-7">
                    <div className="flex justify-end"><div className="max-w-[88%] rounded-2xl rounded-tr-md bg-violet-500/90 px-4 py-3 text-sm leading-6 text-white shadow-lg shadow-violet-950/20 sm:text-base">{ws.idea}</div></div>
                    {ws.questions.map((question, index) => (
                      <div key={`${question}-${index}`} className="space-y-4">
                        <div className="flex gap-3"><span className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-lime text-ink"><Icon name="shield" className="h-4 w-4" /></span><div className="max-w-[85%] rounded-2xl rounded-tl-md border border-white/[0.09] bg-[#17151f] px-4 py-3 text-sm leading-6 text-zinc-200 sm:text-base">{question}</div></div>
                        {ws.answers[index] && <div className="flex justify-end"><div className="max-w-[88%] whitespace-pre-wrap rounded-2xl rounded-tr-md bg-violet-500/90 px-4 py-3 text-sm leading-6 text-white sm:text-base">{ws.answers[index]}</div></div>}
                      </div>
                    ))}
                    {isPending && ws.step === "chat" && <div className="flex gap-3"><span className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-lime text-ink"><Icon name="spark" className="h-4 w-4" /></span><div className="rounded-2xl rounded-tl-md border border-white/[0.09] bg-[#17151f] px-4 py-3"><div className="flex gap-1.5"><span className="h-1.5 w-1.5 animate-bounce rounded-full bg-lime [animation-delay:-0.2s]" /><span className="h-1.5 w-1.5 animate-bounce rounded-full bg-lime [animation-delay:-0.1s]" /><span className="h-1.5 w-1.5 animate-bounce rounded-full bg-lime" /></div></div></div>}

                    {ws.step === "security" && <section className="rounded-[var(--radius-panel)] border border-violet-300/20 bg-[#17151f] p-5 shadow-[0_20px_56px_-30px_rgba(0,0,0,0.9)] sm:p-6"><div className="flex items-start gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-lime text-ink"><Icon name="shield" className="h-5 w-5" /></span><div><p className="font-display text-lg font-semibold text-white">Security pass</p><p className="mt-1 text-sm leading-6 text-zinc-400">Pilih konteks berisiko agar aturan Build Pack bisa disesuaikan dengan produkmu.</p></div></div><div className="mt-6 grid gap-3 sm:grid-cols-2">{TOGGLE_ITEMS.map((item) => { const active = ws.toggles[item.key]; return <button key={item.key} role="switch" aria-checked={active} onClick={() => setWs((current) => ({ ...current, toggles: { ...current.toggles, [item.key]: !current.toggles[item.key] } }))} className={`min-h-[7.25rem] rounded-[var(--radius-card)] border p-4 text-left transition ${active ? "border-lime/50 bg-lime/10" : "border-white/[0.09] bg-white/[0.025] hover:border-violet-300/40"}`}><div className="flex items-start justify-between gap-3"><span className="text-sm font-semibold text-zinc-100">{item.label}</span><span className={`mt-0.5 grid h-5 w-5 place-items-center rounded-full border ${active ? "border-lime bg-lime text-ink" : "border-zinc-600 text-transparent"}`}><Icon name="check" className="h-3 w-3" /></span></div><p className="mt-1.5 text-xs leading-5 text-zinc-500">{item.hint}</p></button>; })}</div><button onClick={generate} disabled={isPending} className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[var(--radius-control)] bg-lime px-5 py-3 text-sm font-bold text-ink transition hover:bg-[#d5ff70] disabled:opacity-50">{isPending ? "Menulis PRD…" : "Buat PRD & Build Pack"}<Icon name="arrow" className="h-4 w-4" /></button>{error && !needsLogin && <p className="mt-3 text-sm font-medium text-pink">{error}</p>}{needsLogin && <div className="mt-4 rounded-xl border border-violet-300/30 bg-violet-400/10 p-4"><p className="font-semibold text-white">Satu generate gratis sudah dipakai</p><p className="mt-1 text-sm leading-6 text-zinc-400">Masuk dengan Google atau email untuk melanjutkan workspace ini tanpa kehilangan konteks.</p><Link href="/login?next=/generate" className="mt-3 inline-flex items-center gap-2 rounded-lg bg-white px-3.5 py-2 text-sm font-semibold text-ink">Masuk untuk lanjut <Icon name="arrow" className="h-4 w-4" /></Link></div>}</section>}

                    {ws.step === "done" && ws.prd && <section className="rounded-2xl border border-lime/25 bg-gradient-to-br from-lime/10 to-violet-500/10 p-5 sm:p-6"><div className="flex items-start justify-between gap-4"><div><span className="inline-flex items-center gap-1.5 rounded-full bg-lime px-2.5 py-1 text-[11px] font-bold text-ink"><Icon name="check" className="h-3.5 w-3.5" /> ARTIFACT SIAP</span><h2 className="mt-3 font-display text-xl font-semibold text-white">{ws.prd.title}</h2><p className="mt-2 max-w-xl text-sm leading-6 text-zinc-300">{ws.prd.summary}</p></div><span className="hidden grid h-10 w-10 place-items-center rounded-xl border border-lime/20 bg-lime/10 text-lime sm:grid"><Icon name="file" className="h-5 w-5" /></span></div><div className="mt-6 flex flex-wrap gap-3"><button onClick={() => setArtifactOpen(true)} className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-control)] bg-lime px-4 py-2.5 text-sm font-bold text-ink"><Icon name="panel" className="h-4 w-4" /> Buka artifact</button><button onClick={reset} className="inline-flex min-h-11 items-center rounded-[var(--radius-control)] border border-white/15 bg-white/[0.04] px-4 py-2.5 text-sm font-semibold text-zinc-200 transition hover:bg-white/[0.08]">Sesi baru</button></div></section>}
                  </div>
                )}
              </div>
            </div>

            {(showComposer || ws.ready) && ws.step === "chat" && <div className="border-t border-white/[0.08] bg-[#111016]/95 px-4 py-3 sm:px-8 sm:py-4"><div className="mx-auto max-w-3xl">{ws.ready ? <button onClick={() => commit({ ...ws, step: "security" })} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-[var(--radius-control)] bg-lime px-5 py-3 text-sm font-bold text-ink transition hover:bg-[#d5ff70]">Lanjut ke security pass <Icon name="arrow" className="h-4 w-4" /></button> : <form onSubmit={(event) => { event.preventDefault(); sendAnswer(); }} className="rounded-[var(--radius-panel)] border border-white/[0.12] bg-[#1a1822] p-2 shadow-[0_16px_50px_-25px_rgba(0,0,0,0.9)] focus-within:border-violet-300/60">{ws.document && <DocumentContextBadge document={ws.document} onClear={() => commit({ ...ws, document: null })} />}<textarea value={chatInput} onChange={(event) => setChatInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); sendAnswer(); } }} rows={1} placeholder="Balas Tameng…" disabled={isPending} className="max-h-32 w-full resize-none bg-transparent px-3 py-2 text-sm leading-6 text-white outline-none placeholder:text-zinc-500 sm:text-base" /><div className="flex items-center justify-between px-1"><div className="flex items-center gap-1"><InputTools disabled={isPending} onTranscript={appendVoiceToChat} onDocument={useDocument} /><span className="hidden text-xs text-zinc-600 sm:inline">Enter untuk kirim · Shift + Enter untuk baris baru</span></div><button type="submit" disabled={isPending || !chatInput.trim()} aria-label="Kirim jawaban" className="grid h-11 w-11 place-items-center rounded-[var(--radius-control)] bg-lime text-ink transition hover:bg-[#d5ff70] disabled:cursor-not-allowed disabled:opacity-40"><Icon name="arrow" className="h-4 w-4" /></button></div></form>}</div></div>}
          </section>
          {ws.prd && artifactOpen && <ArtifactPanel prd={ws.prd} idea={ws.idea} answers={ws.answers} toggles={ws.toggles} generationId={ws.generationId} demoMode={ws.demoMode} onClose={() => setArtifactOpen(false)} />}
        </div>
      </main>
    </div>
  );
}
