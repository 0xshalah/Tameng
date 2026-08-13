"use client";

import { useRef, useState, useTransition } from "react";
import Link from "next/link";
import { askTamengAction, generatePrdAction } from "./actions";
import { track } from "@/lib/analytics";
import type { PrdDocument, SecurityToggles } from "@/lib/ai/types";

type Step = "idea" | "chat" | "security" | "preview";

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
];

const PRIORITY_STYLE: Record<string, string> = {
  P1: "bg-lime text-ink",
  P2: "bg-viol text-white",
  P3: "bg-cool text-ink",
};

export function Generator() {
  const [step, setStep] = useState<Step>("idea");
  const [idea, setIdea] = useState("");
  const [questions, setQuestions] = useState<string[]>([]);
  const [answers, setAnswers] = useState<string[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [ready, setReady] = useState(false);
  const [toggles, setToggles] = useState<SecurityToggles>({
    hasLogin: false,
    hasPersonalData: false,
    hasPayments: false,
    hasFileUploads: false,
  });
  const [prd, setPrd] = useState<PrdDocument | null>(null);
  const [demoMode, setDemoMode] = useState(false);
  const [generationId, setGenerationId] = useState<string | undefined>();
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [packEmail, setPackEmail] = useState("");
  const [packStatus, setPackStatus] = useState<"idle" | "pending" | "ok" | "error">("idle");
  const [packError, setPackError] = useState<string | null>(null);
  const flowStartRef = useRef<number | null>(null);

  function startIdea() {
    setError(null);
    startTransition(async () => {
      const res = await askTamengAction(
        { ok: false },
        { idea, answers: [] },
      );
      if (!res.ok) {
        setError(res.error ?? "Ada yang salah. Coba lagi ya.");
        return;
      }
      track("flow_started", { idea_length: idea.trim().length });
      flowStartRef.current = Date.now();
      if (res.ready) {
        setReady(true);
        trackFlowCompleted(0);
      } else if (res.question) {
        setQuestions([res.question]);
      }
      setStep("chat");
    });
  }

  function trackFlowCompleted(turns: number) {
    const durationMs = flowStartRef.current
      ? Date.now() - flowStartRef.current
      : 0;
    track("flow_completed", { turns_count: turns, duration_ms: durationMs });
  }

  function sendAnswer() {
    const answer = chatInput.trim();
    if (!answer || isPending) return;
    setError(null);
    const nextAnswers = [...answers, answer];
    setAnswers(nextAnswers);
    setChatInput("");
    startTransition(async () => {
      const res = await askTamengAction(
        { ok: false },
        { idea, answers: nextAnswers },
      );
      if (!res.ok) {
        setError(res.error ?? "Ada yang salah. Coba lagi ya.");
        return;
      }
      if (res.ready) {
        setReady(true);
        trackFlowCompleted(nextAnswers.length);
      } else if (res.question && nextAnswers.length < 8) {
        setQuestions((q) => [...q, res.question!]);
      } else {
        setReady(true);
      }
    });
  }

  function generate() {
    setError(null);
    track("security_toggles_set", {
      toggle_count: Object.values(toggles).filter(Boolean).length,
    });
    startTransition(async () => {
      const res = await generatePrdAction({ idea, answers, toggles });
      if (!res.ok || !res.prd) {
        setError(res.error ?? "Ada yang salah. Coba lagi ya.");
        return;
      }
      const demo = res.demoMode ?? false;
      setDemoMode(demo);
      setGenerationId(res.generationId);
      setPrd({ ...res.prd, demoMode: demo });
      setStep("preview");
    });
  }

  function reset() {
    setStep("idea");
    setIdea("");
    setQuestions([]);
    setAnswers([]);
    setChatInput("");
    setReady(false);
    setToggles({
      hasLogin: false,
      hasPersonalData: false,
      hasPayments: false,
      hasFileUploads: false,
    });
    setPrd(null);
    setError(null);
  }

  async function downloadPack(e: React.FormEvent) {
    e.preventDefault();
    if (!prd || packStatus === "pending") return;
    setPackStatus("pending");
    setPackError(null);
    try {
      const res = await fetch("/api/buildpack", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: packEmail,
          idea,
          answers,
          toggles,
          prd,
          generationId,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? "Download gagal. Coba lagi ya.");
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "tameng-buildpack.zip";
      a.click();
      URL.revokeObjectURL(url);
      setPackStatus("ok");
    } catch (err) {
      setPackStatus("error");
      setPackError(
        err instanceof Error ? err.message : "Download gagal. Coba lagi ya.",
      );
    }
  }

  return (
    <div className="flex-1 bg-white">
      <div className="mx-auto w-full max-w-[640px] px-6 py-16">
        <p className="text-[15px] font-medium uppercase tracking-[0.2px] text-viol">
          Generator PRD
        </p>
        <h1 className="mt-3 font-display text-3xl font-medium leading-[1.25] tracking-tight text-ink sm:text-4xl">
          Ceritakan idemu, biar Tameng yang nanya-nanya
        </h1>

        {step === "idea" && (
          <div className="mt-10">
            <label htmlFor="idea" className="text-base font-semibold text-ink">
              Ide aplikasimu
            </label>
            <textarea
              id="idea"
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              maxLength={2000}
              rows={5}
              placeholder="Contoh: app booking lapangan futsal, ada login pelanggan dan admin yang kelola jadwal..."
              className="mt-3 w-full rounded-lg border border-cool bg-white p-4 text-base text-ink leading-relaxed outline-none placeholder:text-muted-light focus:border-viol focus:ring-2 focus:ring-[#9dc1f5]/50"
            />
            <div className="mt-2 flex items-center justify-between text-sm">
              <span className={idea.length >= 1800 ? "font-semibold text-pink" : "text-muted-light"}>
                {idea.length}/2000
              </span>
              {idea.trim().length > 0 && idea.trim().length < 20 && (
                <span className="text-muted-light">Minimal 20 karakter ya</span>
              )}
            </div>
            {error && <p className="mt-3 text-sm font-medium text-pink">{error}</p>}
            <button
              onClick={startIdea}
              disabled={isPending || idea.trim().length < 20}
              className="mt-6 w-full rounded-md bg-night px-6 py-3 text-sm font-bold uppercase tracking-[0.2px] text-white transition-colors hover:bg-ink disabled:opacity-50"
            >
              {isPending ? "Tameng lagi baca..." : "Mulai"}
            </button>
          </div>
        )}

        {step === "chat" && (
          <div className="mt-10">
            <div className="space-y-4">
              <div className="flex justify-end">
                <p className="max-w-[85%] rounded-xl bg-viol-deep px-4 py-3 text-base leading-relaxed text-white">
                  {idea}
                </p>
              </div>
              {questions.map((q, i) => (
                <div key={i} className="space-y-4">
                  <div className="flex justify-start">
                    <p className="max-w-[85%] rounded-xl border border-cloud bg-soft px-4 py-3 text-base leading-relaxed text-ink">
                      {q}
                    </p>
                  </div>
                  {answers[i] && (
                    <div className="flex justify-end">
                      <p className="max-w-[85%] rounded-xl bg-viol-deep px-4 py-3 text-base leading-relaxed text-white">
                        {answers[i]}
                      </p>
                    </div>
                  )}
                </div>
              ))}
              {isPending && (
                <div className="flex justify-start">
                  <p className="rounded-xl border border-cloud bg-soft px-4 py-3 text-base text-muted-light">
                    Tameng lagi mikir...
                  </p>
                </div>
              )}
            </div>

            {!ready && (
              <form
                className="mt-6 flex gap-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  sendAnswer();
                }}
              >
                <input
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Jawab di sini..."
                  disabled={isPending}
                  className="w-full rounded-md border border-cool bg-white px-3 py-2.5 text-base text-ink outline-none placeholder:text-muted-light focus:border-viol focus:ring-2 focus:ring-[#9dc1f5]/50"
                />
                <button
                  type="submit"
                  disabled={isPending || !chatInput.trim()}
                  className="shrink-0 rounded-md bg-night px-5 py-2.5 text-sm font-bold uppercase tracking-[0.2px] text-white transition-colors hover:bg-ink disabled:opacity-50"
                >
                  Kirim
                </button>
              </form>
            )}

            {ready && (
              <button
                onClick={() => setStep("security")}
                className="mt-8 w-full rounded-md bg-night px-6 py-3 text-sm font-bold uppercase tracking-[0.2px] text-white transition-colors hover:bg-ink"
              >
                Lanjut ke Security Interview
              </button>
            )}

            {error && <p className="mt-3 text-sm font-medium text-pink">{error}</p>}
          </div>
        )}

        {step === "security" && (
          <div className="mt-10">
            <p className="text-base leading-relaxed text-muted-light">
              Empat pertanyaan cepat — jawabanmu menentukan aturan keamanan apa
              yang masuk ke PRD.
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {TOGGLE_ITEMS.map((item) => {
                const active = toggles[item.key];
                return (
                  <button
                    key={item.key}
                    role="switch"
                    aria-checked={active}
                    onClick={() =>
                      setToggles((t) => ({ ...t, [item.key]: !t[item.key] }))
                    }
                    className={`rounded-xl border p-5 text-left transition-all duration-200 ${
                      active
                        ? "border-viol bg-soft shadow-[0_4px_16px_-6px_rgba(66,32,130,0.25)]"
                        : "border-cool bg-white hover:border-viol-mid"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-base font-semibold text-ink">
                        {item.label}
                      </span>
                      <span
                        className={`mt-0.5 inline-block h-3 w-3 shrink-0 rounded-full ${active ? "bg-lime" : "bg-cool"}`}
                      />
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-muted-light">
                      {item.hint}
                    </p>
                  </button>
                );
              })}
            </div>
            <button
              onClick={generate}
              disabled={isPending}
              className="mt-8 w-full rounded-md bg-night px-6 py-3 text-sm font-bold uppercase tracking-[0.2px] text-white transition-colors hover:bg-ink disabled:opacity-50"
            >
              {isPending ? "Tameng lagi nulis PRD..." : "Generate PRD"}
            </button>
            {error && <p className="mt-3 text-sm font-medium text-pink">{error}</p>}
          </div>
        )}

        {step === "preview" && prd && (
          <div className="mt-10">
            {demoMode && (
              <p className="mb-6 inline-block rounded-full bg-cool px-3 py-1 text-xs font-semibold uppercase tracking-[0.25px] text-ink">
                Mode demo — sambungkan API key untuk hasil AI sungguhan
              </p>
            )}
            <h2 className="font-display text-2xl font-medium tracking-tight text-ink">
              {prd.title}
            </h2>

            <section className="mt-8">
              <h3 className="text-lg font-semibold text-ink">Ringkasan</h3>
              <p className="mt-2 leading-relaxed text-muted-light">{prd.summary}</p>
            </section>

            <section className="mt-8">
              <h3 className="text-lg font-semibold text-ink">Masalah</h3>
              <p className="mt-2 leading-relaxed text-muted-light">{prd.problem}</p>
            </section>

            <section className="mt-8">
              <h3 className="text-lg font-semibold text-ink">Target pengguna</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {prd.targetUsers.map((u) => (
                  <span
                    key={u}
                    className="rounded-full bg-soft px-3 py-1 text-sm font-medium text-ink border border-cloud"
                  >
                    {u}
                  </span>
                ))}
              </div>
            </section>

            <section className="mt-8">
              <h3 className="text-lg font-semibold text-ink">User stories</h3>
              <ul className="mt-3 space-y-3">
                {prd.userStories.map((s, i) => (
                  <li
                    key={i}
                    className="rounded-lg border border-cloud bg-soft p-4 leading-relaxed text-ink"
                  >
                    <span className={`mr-2 inline-block rounded px-2 py-0.5 text-[10px] font-bold ${PRIORITY_STYLE[s.priority]}`}>
                      {s.priority}
                    </span>
                    Sebagai <strong>{s.role}</strong>, saya ingin{" "}
                    <strong>{s.want}</strong>, sehingga {s.soThat}.
                  </li>
                ))}
              </ul>
            </section>

            <section className="mt-8">
              <h3 className="text-lg font-semibold text-ink">Prioritas MoSCoW</h3>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                {([
                  ["Must", prd.moscow.must],
                  ["Should", prd.moscow.should],
                  ["Could", prd.moscow.could],
                  ["Won't (untuk sekarang)", prd.moscow.wont],
                ] as const).map(([label, items]) => (
                  <div key={label} className="rounded-lg border border-cloud bg-soft p-4">
                    <p className="text-sm font-bold uppercase tracking-[0.2px] text-viol">
                      {label}
                    </p>
                    <ul className="mt-2 space-y-1 text-sm leading-relaxed text-muted-light">
                      {items.map((it) => (
                        <li key={it}>• {it}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            <section className="mt-8">
              <h3 className="text-lg font-semibold text-ink">Data & privasi</h3>
              <p className="mt-2 leading-relaxed text-muted-light">
                {prd.dataAndPrivacy}
              </p>
            </section>

            <section className="mt-8">
              <h3 className="text-lg font-semibold text-ink">
                Standar keamanan (tertanam otomatis)
              </h3>
              <ul className="mt-3 space-y-2">
                {prd.securityNotes.map((n) => (
                  <li key={n} className="flex gap-3 leading-relaxed text-ink">
                    <span
                      aria-hidden="true"
                      className="mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-lime font-mono text-[10px] font-bold text-ink"
                    >
                      ✓
                    </span>
                    {n}
                  </li>
                ))}
              </ul>
            </section>

            <section className="mt-8">
              <h3 className="text-lg font-semibold text-ink">Non-goals</h3>
              <ul className="mt-3 space-y-2">
                {prd.nonGoals.map((n) => (
                  <li key={n} className="flex gap-3 leading-relaxed text-muted-light">
                    <span aria-hidden="true" className="mt-0.5 font-mono text-sm text-pink">
                      ✕
                    </span>
                    {n}
                  </li>
                ))}
              </ul>
            </section>

            <section className="mt-10 rounded-2xl border border-cloud bg-soft p-8">
              <h3 className="font-display text-2xl font-medium tracking-tight text-ink">
                Build Pack kamu siap
              </h3>
              <p className="mt-3 leading-relaxed text-muted-light">
                7 file siap tempel: PRD.md, CLAUDE.md, .cursorrules, prompt
                Lovable, schema.sql (dengan RLS), checklist task, dan
                checklist UU PDP. Masukkan email untuk download.
              </p>
              {packStatus === "ok" ? (
                <div className="mt-6 rounded-lg border border-cloud bg-white p-5">
                  <span className="inline-block rounded-full bg-lime px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.25px] text-ink">
                    Terdownload
                  </span>
                  <p className="mt-3 text-base leading-relaxed text-ink">
                    Cek folder download kamu, ekstrak ZIP-nya, dan baca
                    tasks.md dulu sebelum mulai ngoding.
                  </p>
                </div>
              ) : (
                <form
                  onSubmit={downloadPack}
                  className="mt-6 flex flex-col gap-3 sm:flex-row"
                >
                  <label htmlFor="pack-email" className="sr-only">
                    Email
                  </label>
                  <input
                    id="pack-email"
                    type="email"
                    required
                    value={packEmail}
                    onChange={(e) => setPackEmail(e.target.value)}
                    placeholder="email kamu di sini"
                    disabled={packStatus === "pending"}
                    className="w-full rounded-md border border-cool bg-white px-3 py-2.5 text-base text-ink outline-none placeholder:text-muted-light focus:border-viol focus:ring-2 focus:ring-[#9dc1f5]/50"
                  />
                  <button
                    type="submit"
                    disabled={packStatus === "pending"}
                    className="shrink-0 rounded-md bg-night px-5 py-2.5 text-sm font-bold uppercase tracking-[0.2px] text-white transition-colors hover:bg-ink disabled:opacity-50"
                  >
                    {packStatus === "pending"
                      ? "Menyiapkan..."
                      : "Download Build Pack"}
                  </button>
                </form>
              )}
              {packStatus === "error" && packError && (
                <p className="mt-3 text-sm font-medium text-pink" role="alert">
                  {packError}
                </p>
              )}
            </section>

            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/#waitlist"
                className="rounded-md bg-night px-6 py-3 text-center text-sm font-bold uppercase tracking-[0.2px] text-white transition-colors hover:bg-ink"
              >
                Join waitlist buat Build Pack penuh
              </Link>
              <button
                onClick={reset}
                className="rounded-md border border-cool px-6 py-3 text-center text-sm font-medium uppercase tracking-[0.2px] text-ink transition-colors hover:bg-soft"
              >
                Ulangi dari awal
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
