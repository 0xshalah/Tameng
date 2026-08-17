"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { askTamengAction, generatePrdAction } from "./actions";
import { ArtifactPanel } from "./artifact-panel";
import { Sidebar } from "./sidebar";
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
}

const EMPTY_TOGGLES: SecurityToggles = {
  hasLogin: false,
  hasPersonalData: false,
  hasPayments: false,
  hasFileUploads: false,
  hasRoles: false,
};

const DRAFT_KEY = "tameng-anonymous-draft";

function safeWorkspaceState(raw: unknown): WorkspaceState {
  const base = EMPTY_STATE;
  if (!raw || typeof raw !== "object") return base;
  const s = raw as Partial<WorkspaceState>;
  return {
    ...base,
    ...s,
    sessionId: null,
    toggles: { ...EMPTY_TOGGLES, ...(s.toggles ?? {}) },
  };
}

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
};

const SUGGESTIONS = [
  "App booking lapangan futsal buat komunitas kampus",
  "Platform jual prelo barang kampus, ada chat penjual-pembeli",
  "Sistem kasir + laporan harian buat kedai kopi kecil",
];

type RetryAction = "idea" | "answer" | "generate" | null;

function FlowError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="mt-4 flex items-start gap-3 rounded-xl border border-pink/40 bg-pink/5 p-4 text-left">
      <span aria-hidden="true" className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-pink/15 font-bold text-pink">!</span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-ink">Belum selesai</p>
        <p className="mt-1 text-sm leading-relaxed text-muted-light">{message}</p>
        <p className="mt-2 text-xs text-muted-light">Input yang sudah kamu tulis tetap tersimpan.</p>
      </div>
      <button type="button" onClick={onRetry} className="shrink-0 rounded-md border border-pink/30 px-3 py-2 text-xs font-bold text-ink transition-all hover:bg-white active:scale-[0.98]">Coba lagi</button>
    </div>
  );
}

const TOGGLE_ITEMS: { key: keyof SecurityToggles; label: string; hint: string }[] = [
  {
    key: "hasLogin",
    label: "Ada login / akun pengguna?",
    hint: "Aturan auth & password langsung ditambahkan.",
  },
  {
    key: "hasPersonalData",
    label: "Menyimpan data pribadi?",
    hint: "Email, nama, HP — RLS & checklist UU PDP disiapkan.",
  },
  {
    key: "hasPayments",
    label: "Ada pembayaran?",
    hint: "Standar payment gateway & verifikasi webhook.",
  },
  {
    key: "hasFileUploads",
    label: "Ada upload file?",
    hint: "Validasi tipe, ukuran, dan penyimpanan aman.",
  },
  {
    key: "hasRoles",
    label: "Ada peran berbeda? (admin vs pengguna)",
    hint: "RBAC: kolom role + policy admin dibuatkan otomatis.",
  },
];

async function persistSession(st: WorkspaceState): Promise<string | null> {
  const supabase = createClient();
  if (!supabase) return st.sessionId;
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return st.sessionId;
    const title = st.idea.slice(0, 48) || "Sesi baru";
    if (st.sessionId) {
      await supabase
        .from("sessions")
        .update({ state: st, title })
        .eq("id", st.sessionId);
      return st.sessionId;
    }
    const { data } = await supabase
      .from("sessions")
      .insert({ user_id: user.id, title, state: st })
      .select("id")
      .single();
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
  const [isPending, startTransition] = useTransition();
  const [retryAction, setRetryAction] = useState<RetryAction>(null);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const flowStartRef = useRef<number | null>(null);
  const streamEndRef = useRef<HTMLDivElement | null>(null);
  const saveToastRef = useRef(false);
  const showToast = useToast();

  useEffect(() => {
    streamEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [ws.questions.length, ws.answers.length, ws.step, isPending]);

  useEffect(() => {
    if (!mobileSidebarOpen) return;
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setMobileSidebarOpen(false);
    }
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [mobileSidebarOpen]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sid = params.get("session");
    if (!sid) return;
    const supabase = createClient();
    if (!supabase) return;

    async function loadDeepLink() {
      try {
        const { data } = await supabase!
          .from("sessions")
          .select("state")
          .eq("id", sid!)
          .single();
        if (data?.state) {
          hydrate(data.state as WorkspaceState, sid!);
        }
      } catch {
        // sesi tidak ditemukan / bukan milik user — abaikan
      }
    }

    void loadDeepLink();
    // hanya saat mount
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("session")) return;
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
    // hanya saat mount
  }, []);

  function hydrate(state: WorkspaceState, id: string) {
    setWs({
      ...EMPTY_STATE,
      ...state,
      sessionId: id,
      toggles: { ...EMPTY_TOGGLES, ...(state.toggles ?? {}) },
    });
    setError(null);
    setNeedsLogin(false);
    setArtifactOpen(Boolean(state.prd));
  }

  function saveDraftForLogin(state: WorkspaceState) {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(state));
    } catch {
      // penyimpanan lokal penuh/diblokir — abaikan, alur login tetap jalan
    }
  }

  function clearDraft() {
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      // abaikan
    }
  }

  function commit(next: WorkspaceState) {
    setWs(next);
    void persistSession(next).then((id) => {
      if (id && id !== next.sessionId) {
        setWs((cur) => (cur.sessionId ? cur : { ...cur, sessionId: id }));
        if (!saveToastRef.current) {
          saveToastRef.current = true;
          showToast("Sesi tersimpan otomatis");
        }
      }
    });
  }

  function trackFlowCompleted(turns: number) {
    const durationMs = flowStartRef.current
      ? Date.now() - flowStartRef.current
      : 0;
    track("flow_completed", { turns_count: turns, duration_ms: durationMs });
  }

  function startIdea(rawIdea: string) {
    const idea = rawIdea.trim();
    if (isPending) return;
    if (idea.length < 20) {
      setError("Tulis minimal 20 karakter supaya Tameng punya konteks yang cukup.");
      setRetryAction(null);
      return;
    }
    setError(null);
    setRetryAction("idea");
    startTransition(async () => {
      const res = await askTamengAction({ ok: false }, { idea, answers: [] });
      if (!res.ok) {
        setError(res.error ?? "Tameng belum bisa membaca ide ini. Periksa koneksi lalu coba lagi.");
        setRetryAction("idea");
        return;
      }
      setRetryAction(null);
      track("flow_started", { idea_length: idea.length });
      flowStartRef.current = Date.now();
      const next: WorkspaceState = {
        ...EMPTY_STATE,
        sessionId: ws.sessionId,
        step: "chat",
        idea,
        questions: res.ready ? [] : res.question ? [res.question] : [],
        ready: res.ready === true,
      };
      if (res.ready) trackFlowCompleted(0);
      commit(next);
    });
  }

  function sendAnswer() {
    const answer = chatInput.trim();
    if (!answer || isPending) return;
    setError(null);
    setRetryAction("answer");
    const nextAnswers = [...ws.answers, answer];
    setChatInput("");
    startTransition(async () => {
      const res = await askTamengAction(
        { ok: false },
        { idea: ws.idea, answers: nextAnswers },
      );
      if (!res.ok) {
        setError(res.error ?? "Tameng belum bisa memproses jawaban ini. Periksa koneksi lalu coba lagi.");
        setRetryAction("answer");
        return;
      }
      setRetryAction(null);
      const ready =
        res.ready === true ||
        (res.question == null && nextAnswers.length >= 8);
      const next: WorkspaceState = {
        ...ws,
        answers: nextAnswers,
        questions:
          ready || !res.question ? ws.questions : [...ws.questions, res.question],
        ready,
      };
      if (ready) trackFlowCompleted(nextAnswers.length);
      commit(next);
    });
  }

  function generate() {
    if (isPending) return;
    setError(null);
    setNeedsLogin(false);
    setRetryAction("generate");
    track("security_toggles_set", {
      toggle_count: Object.values(ws.toggles).filter(Boolean).length,
    });
    startTransition(async () => {
      const res = await generatePrdAction({
        idea: ws.idea,
        answers: ws.answers,
        toggles: ws.toggles,
      });
      if (!res.ok || !res.prd) {
        if (res.needsLogin) {
          saveDraftForLogin(ws);
          setNeedsLogin(true);
        }
        setError(res.error ?? "Tameng belum bisa menyusun PRD. Periksa koneksi lalu coba lagi.");
        setRetryAction(res.needsLogin ? null : "generate");
        return;
      }
      setRetryAction(null);
      const next: WorkspaceState = {
        ...ws,
        step: "done",
        prd: { ...res.prd, demoMode: res.demoMode ?? false },
        demoMode: res.demoMode ?? false,
        generationId: res.generationId ?? null,
      };
      setArtifactOpen(true);
      clearDraft();
      commit(next);
    });
  }

  function retryLastAction() {
    if (retryAction === "idea") startIdea(ideaInput || ws.idea);
    if (retryAction === "answer") sendAnswer();
    if (retryAction === "generate") generate();
  }

  function reset() {
    setWs(EMPTY_STATE);
    setIdeaInput("");
    setChatInput("");
    setArtifactOpen(false);
    setError(null);
    setNeedsLogin(false);
    setRetryAction(null);
    setMobileSidebarOpen(false);
    clearDraft();
    saveToastRef.current = false;
    window.history.replaceState(null, "", "/generate");
  }

  const showComposer = ws.step === "chat" && !ws.ready;
  const ideaTooShort = ideaInput.trim().length > 0 && ideaInput.trim().length < 20;

  return (
    <div className="flex h-dvh flex-1 bg-white">
      <Sidebar activeId={ws.sessionId} onNew={reset} onHydrate={hydrate} />
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" aria-label="Tutup navigasi" onClick={() => setMobileSidebarOpen(false)} className="absolute inset-0 bg-ink/40" />
          <Sidebar activeId={ws.sessionId} onNew={reset} onHydrate={hydrate} mobile onClose={() => setMobileSidebarOpen(false)} />
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-between border-b border-cloud px-4 py-2 lg:hidden">
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setMobileSidebarOpen(true)} aria-label="Buka navigasi" title="Buka navigasi" className="grid h-10 w-10 place-items-center rounded-md text-muted-light transition-all hover:bg-soft hover:text-ink active:scale-[0.98] lg:hidden">☰</button>
            <span className="font-display text-sm font-bold text-ink">TAMENG<span className="text-lime">.</span></span>
          </div>
          <div className="flex items-center gap-2">
            <UserMenu compact align="right" />
            <button
              onClick={reset}
              className="rounded-md bg-night px-3 py-1.5 text-xs font-bold uppercase tracking-[0.2px] text-white"
            >
              + Sesi Baru
            </button>
          </div>
        </div>

        {ws.step === "empty" ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6">
            <p className="font-display text-2xl font-medium tracking-tight text-ink sm:text-3xl">
              Mau bikin apa hari ini?
            </p>
            <p className="mt-2 max-w-md text-center text-base leading-relaxed text-muted-light">
              Ceritakan ide aplikasimu. Tameng bakal tanya-tanya balik, terus
              nyusun PRD + Build Pack keamanan buat kamu.
            </p>
            <div className="mt-8 w-full max-w-2xl">
              <textarea
                value={ideaInput}
                onChange={(e) => { setIdeaInput(e.target.value); if (error) setError(null); }}
                maxLength={2000}
                rows={4}
                aria-invalid={Boolean(error && ideaTooShort)}
                aria-describedby="idea-hint"
                placeholder="Contoh: app booking lapangan futsal, ada login pelanggan dan admin yang kelola jadwal..."
                className={`w-full rounded-xl border bg-white p-4 text-base leading-relaxed text-ink outline-none placeholder:text-muted-light focus:border-viol focus:ring-2 focus:ring-[#9dc1f5]/50 ${error && ideaTooShort ? "border-pink" : "border-cool"}`}
              />
              <div className="mt-2 flex items-center justify-between gap-3">
                <span id="idea-hint" aria-live="polite" className={`text-sm ${ideaInput.length >= 1800 ? "font-semibold text-pink" : "text-muted-light"}`}>
                  {ideaInput.length}/2000{ideaTooShort ? " · minimal 20 karakter" : ""}
                </span>
                <button
                  type="button"
                  onClick={() => startIdea(ideaInput)}
                  disabled={isPending || !ideaInput.trim()}
                  aria-busy={isPending}
                  title={ideaTooShort ? "Tulis minimal 20 karakter" : undefined}
                  className="rounded-md bg-night px-6 py-2.5 text-sm font-bold uppercase tracking-[0.2px] text-white transition-all hover:bg-ink active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isPending ? "Tameng lagi membaca…" : "Kirim ke Tameng"}
                </button>
              </div>
              {error && (retryAction ? <FlowError message={error} onRetry={retryLastAction} /> : <p role="alert" className="mt-3 text-sm font-medium text-pink">{error}</p>)}
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => { setIdeaInput(s); setError(null); }}
                    className="rounded-full border border-cloud bg-soft px-4 py-2 text-sm text-muted-light transition-all hover:border-viol-mid hover:text-ink active:scale-[0.98]"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto" role="log" aria-live="polite" aria-label="Percakapan dengan Tameng">
              <div className="mx-auto w-full max-w-[720px] px-6 py-8">
                <div className="space-y-4">
                  <div className="flex justify-end">
                    <p className="max-w-[85%] whitespace-pre-wrap rounded-2xl bg-viol-deep px-4 py-3 text-base leading-relaxed text-white">
                      {ws.idea}
                    </p>
                  </div>
                  {ws.questions.map((q, i) => (
                    <div key={i} className="space-y-4">
                      <div className="flex justify-start">
                        <p className="max-w-[85%] rounded-2xl border border-cloud bg-soft px-4 py-3 text-base leading-relaxed text-ink">
                          {q}
                        </p>
                      </div>
                      {ws.answers[i] && (
                        <div className="flex justify-end">
                          <p className="max-w-[85%] whitespace-pre-wrap rounded-2xl bg-viol-deep px-4 py-3 text-base leading-relaxed text-white">
                            {ws.answers[i]}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                  {isPending && ws.step === "chat" && (
                    <div className="flex justify-start">
                      <p className="flex items-center gap-2 rounded-2xl border border-cloud bg-soft px-4 py-3 text-base text-muted-light" aria-label="Tameng sedang memproses jawaban">
                        <span aria-hidden="true" className="inline-flex gap-1"><i className="h-1.5 w-1.5 animate-pulse rounded-full bg-viol" /><i className="h-1.5 w-1.5 animate-pulse rounded-full bg-viol [animation-delay:120ms]" /><i className="h-1.5 w-1.5 animate-pulse rounded-full bg-viol [animation-delay:240ms]" /></span>
                        Tameng sedang memproses jawaban…
                      </p>
                    </div>
                  )}

                  {ws.step === "security" && (
                    <div className="rounded-2xl border border-cloud bg-soft p-6">
                      <p className="font-display text-lg font-medium text-ink">
                        Security interview — 5 pertanyaan cepat
                      </p>
                      <p className="mt-1 text-sm text-muted-light">
                        Jawabanmu menentukan aturan keamanan yang masuk ke PRD
                        dan Build Pack.
                      </p>
                      <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        {TOGGLE_ITEMS.map((item) => {
                          const active = ws.toggles[item.key];
                          return (
                            <button
                              key={item.key}
                              role="switch"
                              aria-checked={active}
                              type="button"
                              onClick={() => setWs((w) => ({ ...w, toggles: { ...w.toggles, [item.key]: !w.toggles[item.key] } }))}
                              aria-label={`${item.label} ${active ? "aktif" : "tidak dipilih"}`}
                              aria-describedby={`${item.key}-hint`}
                              title={active ? "Klik untuk menonaktifkan" : "Klik untuk mengaktifkan"}
                              className={`rounded-xl border p-4 text-left transition-all duration-200 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-viol ${
                                active
                                  ? "border-viol bg-white shadow-[0_4px_16px_-6px_rgba(66,32,130,0.25)]"
                                  : "border-cool bg-white hover:border-viol-mid"
                              }`}
                            >
                              <div className="flex items-start justify-between gap-3">
                                <span className="text-sm font-semibold text-ink">
                                  {item.label}
                                </span>
                                <span className="flex shrink-0 items-center gap-2 text-xs font-semibold text-muted-light"><span aria-hidden="true" className={`inline-block h-3 w-3 rounded-full ${active ? "bg-lime" : "bg-cool"}`} />{active ? "Aktif" : "Tidak dipilih"}</span>
                              </div>
                              <p id={`${item.key}-hint`} className="mt-1.5 text-xs leading-relaxed text-muted-light">{item.hint}</p>
                            </button>
                          );
                        })}
                      </div>
                      <button
                        onClick={generate}
                        disabled={isPending}
                        aria-busy={isPending}
                        className="mt-5 w-full rounded-md bg-night px-6 py-3 text-sm font-bold uppercase tracking-[0.2px] text-white transition-all hover:bg-ink active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isPending ? "Tameng sedang menyusun PRD…" : "Generate PRD"}
                      </button>
                      {error && !needsLogin && retryAction && <FlowError message={error} onRetry={retryLastAction} />}
                      {needsLogin && (
                        <div className="mt-4 rounded-xl border border-viol/40 bg-white p-5">
                          <p className="font-display text-base font-medium text-ink">
                            Akses generate berikutnya butuh login
                          </p>
                          <p className="mt-2 text-sm leading-relaxed text-muted-light">
                            Coba gratis pertama sudah kepakai — wajar sih,
                            memang nagih. Masuk (gratis, via Google atau
                            email) — begitu masuk, workspace ini balik
                            otomatis persis seperti sekarang, tinggal lanjut
                            generate.
                          </p>
                          <Link
                            href="/login?next=/generate"
                            className="mt-4 inline-block rounded-md bg-night px-5 py-2.5 text-sm font-bold uppercase tracking-[0.2px] text-white transition-colors hover:bg-ink"
                          >
                            Masuk buat lanjut
                          </Link>
                        </div>
                      )}
                    </div>
                  )}

                  {ws.step === "done" && ws.prd && (
                    <div className="rounded-2xl border border-cloud bg-soft p-6">
                      <p className="font-display text-lg font-medium text-ink">
                        PRD selesai ditulis
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-muted-light">
                        {ws.prd.summary}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-3">
                        <button
                          onClick={() => setArtifactOpen(true)}
                          className="rounded-md bg-night px-5 py-2.5 text-sm font-bold uppercase tracking-[0.2px] text-white transition-all hover:bg-ink active:scale-[0.98]"
                        >
                          {artifactOpen ? "Artifact sudah terbuka" : "Lihat Artifact"}
                        </button>
                        <button
                          onClick={reset}
                          className="rounded-md border border-cool px-5 py-2.5 text-sm font-medium uppercase tracking-[0.2px] text-ink transition-all hover:bg-white active:scale-[0.98]"
                        >
                          Sesi Baru
                        </button>
                      </div>
                    </div>
                  )}
                </div>
                <div ref={streamEndRef} />
              </div>
            </div>

            {(showComposer || ws.ready) && ws.step === "chat" && (
              <div className="border-t border-cloud bg-white px-6 py-4">
                <div className="mx-auto w-full max-w-[720px]">
                  {ws.ready ? (
                    <button
                      onClick={() => commit({ ...ws, step: "security" })}
                      className="w-full rounded-md bg-night px-6 py-3 text-sm font-bold uppercase tracking-[0.2px] text-white transition-all hover:bg-ink active:scale-[0.99]"
                    >
                      Lanjut ke Security Interview
                    </button>
                  ) : (
                      <form
                      aria-label="Balas pertanyaan Tameng"
                      className="flex gap-3"
                      onSubmit={(e) => {
                        e.preventDefault();
                        sendAnswer();
                      }}
                    >
                      <textarea
                        value={chatInput}
                        onChange={(e) => { setChatInput(e.target.value); if (error) setError(null); }}
                        aria-label="Jawaban untuk Tameng"
                        aria-invalid={Boolean(error)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            sendAnswer();
                          }
                        }}
                        rows={1}
                        placeholder="Ketik jawabanmu..."
                        disabled={isPending}
                        className="w-full resize-none rounded-xl border border-cool bg-white px-4 py-3 text-base text-ink outline-none placeholder:text-muted-light focus:border-viol focus:ring-2 focus:ring-[#9dc1f5]/50"
                      />
                      <button
                        type="submit"
                        disabled={isPending || !chatInput.trim()}
                        aria-busy={isPending}
                        className="shrink-0 self-end rounded-md bg-night px-5 py-3 text-sm font-bold uppercase tracking-[0.2px] text-white transition-all hover:bg-ink active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Kirim
                      </button>
                    </form>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {ws.prd && artifactOpen && (
        <ArtifactPanel
          prd={ws.prd}
          idea={ws.idea}
          answers={ws.answers}
          toggles={ws.toggles}
          generationId={ws.generationId}
          demoMode={ws.demoMode}
          onClose={() => setArtifactOpen(false)}
        />
      )}
    </div>
  );
}
