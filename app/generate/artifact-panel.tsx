"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { PrdDocument, SecurityToggles } from "@/lib/ai/types";

const PRIORITY_STYLE: Record<string, string> = {
  P1: "bg-lime text-ink",
  P2: "bg-viol text-white",
  P3: "bg-cool text-ink",
};

export function ArtifactPanel({
  prd,
  idea,
  answers,
  toggles,
  generationId,
  demoMode,
  onClose,
}: {
  prd: PrdDocument;
  idea: string;
  answers: string[];
  toggles: SecurityToggles;
  generationId: string | null;
  demoMode: boolean;
  onClose: () => void;
}) {
  const [packEmail, setPackEmail] = useState("");
  const [packStatus, setPackStatus] = useState<"idle" | "pending" | "ok" | "error">("idle");
  const [packError, setPackError] = useState<string | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  function handleDialogKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Tab") return;
    const focusable = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), a[href], textarea:not([disabled])'));
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  async function downloadPack() {
    if (packStatus === "pending") return;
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
    <div role="dialog" aria-modal="true" aria-labelledby="artifact-title" tabIndex={-1} onKeyDown={handleDialogKeyDown} className="fixed inset-0 z-40 flex flex-col bg-white xl:static xl:z-auto xl:w-[460px] xl:shrink-0 xl:border-l xl:border-cloud">
      <div className="flex items-center justify-between border-b border-cloud px-6 py-4">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted-light">Hasil sesi</p>
          <h2 id="artifact-title" className="font-display text-lg font-medium tracking-tight text-ink">Artifact: PRD</h2>
        </div>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Tutup panel artifact"
          title="Tutup panel (Escape)"
          className="grid h-10 w-10 place-items-center rounded-md font-mono text-muted-light transition-all hover:bg-soft hover:text-ink active:scale-[0.98]"
        >
          ✕
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-6">
        {demoMode && (
          <p className="mb-5 inline-block rounded-full bg-cool px-3 py-1 text-xs font-semibold uppercase tracking-[0.25px] text-ink">
            Mode demo — sambungkan API key untuk hasil AI sungguhan
          </p>
        )}
        <h3 className="font-display text-xl font-medium tracking-tight text-ink">
          {prd.title}
        </h3>

        <section className="mt-6">
          <h4 className="text-sm font-bold uppercase tracking-[0.2px] text-viol">
            Ringkasan
          </h4>
          <p className="mt-2 text-sm leading-relaxed text-muted-light">
            {prd.summary}
          </p>
        </section>

        <section className="mt-6">
          <h4 className="text-sm font-bold uppercase tracking-[0.2px] text-viol">
            Masalah
          </h4>
          <p className="mt-2 text-sm leading-relaxed text-muted-light">
            {prd.problem}
          </p>
        </section>

        <section className="mt-6">
          <h4 className="text-sm font-bold uppercase tracking-[0.2px] text-viol">
            Target pengguna
          </h4>
          <div className="mt-2 flex flex-wrap gap-2">
            {(prd.targetUsers ?? []).map((u) => (
              <span
                key={u}
                className="rounded-full border border-cloud bg-soft px-3 py-1 text-xs font-medium text-ink"
              >
                {u}
              </span>
            ))}
          </div>
        </section>

        {(prd.successMetrics ?? []).length > 0 && (
          <section className="mt-6">
            <h4 className="text-sm font-bold uppercase tracking-[0.2px] text-viol">
              Success metrics
            </h4>
            <ul className="mt-2 space-y-1.5">
              {(prd.successMetrics ?? []).map((m) => (
                <li
                  key={m}
                  className="flex gap-2 text-sm leading-relaxed text-muted-light"
                >
                  <span aria-hidden="true" className="mt-0.5 text-lime">●</span>
                  {m}
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="mt-6">
          <h4 className="text-sm font-bold uppercase tracking-[0.2px] text-viol">
            Aksesibilitas
          </h4>
          <ul className="mt-2 space-y-1.5">
            {(prd.accessibility ?? []).map((a) => (
              <li
                key={a}
                className="flex gap-2 text-xs leading-relaxed text-muted-light"
              >
                <span aria-hidden="true" className="mt-0.5 text-lime">●</span>
                {a}
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-6">
          <h4 className="text-sm font-bold uppercase tracking-[0.2px] text-viol">
            Functional requirements
          </h4>
          <ul className="mt-2 space-y-3">
            {(prd.functionalRequirements ?? []).map((fr) => (
              <li key={fr.id} className="rounded-lg border border-cloud bg-soft p-3">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-ink">
                    {fr.id}
                  </span>
                  <span
                    className={`rounded px-2 py-0.5 text-[10px] font-bold ${PRIORITY_STYLE[fr.priority]}`}
                  >
                    {fr.priority}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-ink">
                  {fr.statement}
                </p>
                <ul className="mt-2 space-y-1">
                  {(fr.acceptance ?? []).slice(0, 2).map((a, i) => (
                    <li
                      key={i}
                      className="text-xs leading-relaxed text-muted-light"
                    >
                      ▸ {a}
                    </li>
                  ))}
                  {(fr.acceptance ?? []).length > 2 && (
                    <li className="text-xs italic text-muted-light">
                      +{(fr.acceptance ?? []).length - 2} acceptance criteria
                      lagi di PRD.md penuh
                    </li>
                  )}
                </ul>
              </li>
            ))}
          </ul>
        </section>

        {(prd.openQuestions ?? []).length > 0 && (
          <section className="mt-6">
            <h4 className="text-sm font-bold uppercase tracking-[0.2px] text-viol">
              Butuh klarifikasi
            </h4>
            <ul className="mt-2 space-y-2">
              {(prd.openQuestions ?? []).map((q) => (
                <li
                  key={q}
                  className="rounded-lg border border-pink/40 bg-pink/5 p-3 text-xs leading-relaxed text-ink"
                >
                  {q}
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="mt-8 rounded-xl border border-cloud bg-soft p-5">
          <h4 className="font-display text-base font-medium text-ink">
            Build Pack siap diambil
          </h4>
          <p className="mt-2 text-sm leading-relaxed text-muted-light">
            7 file: PRD.md (standar spec-driven), CLAUDE.md, .cursorrules,
            prompt Lovable, schema.sql + RLS, checklist task berbasis OWASP
            Top 10:2025, checklist UU PDP.
          </p>
          {packStatus === "ok" ? (
            <div className="mt-4 rounded-lg border border-lime/40 bg-lime/10 p-4" role="status">
              <span className="inline-flex items-center gap-2 rounded-full bg-lime px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.25px] text-ink">
                <span aria-hidden="true">✓</span> Build Pack berhasil diunduh
              </span>
              <p className="mt-2 text-sm leading-relaxed text-ink">Cek folder download, ekstrak, lalu mulai dari tasks.md.</p>
            </div>
          ) : (
            <form
              onSubmit={(event) => { event.preventDefault(); void downloadPack(); }}
              className="mt-4 flex flex-col gap-2"
            >
              <label htmlFor="pack-email-panel" className="sr-only">
                Email
              </label>
              <input
                id="pack-email-panel"
                type="email"
                required
                value={packEmail}
                onChange={(e) => setPackEmail(e.target.value)}
                placeholder="email kamu di sini"
                aria-describedby="pack-email-hint"
                disabled={packStatus === "pending"}
                className="w-full rounded-md border border-cool bg-white px-3 py-2.5 text-sm text-ink outline-none placeholder:text-muted-light focus:border-viol focus:ring-2 focus:ring-[#9dc1f5]/50 disabled:bg-soft"
              />
              <p id="pack-email-hint" className="text-xs text-muted-light">Kami memakai email ini untuk mengirimkan konteks download, bukan untuk spam.</p>
              <button
                type="submit"
                disabled={packStatus === "pending"}
                aria-busy={packStatus === "pending"}
                className="rounded-md bg-night px-4 py-2.5 text-sm font-bold uppercase tracking-[0.2px] text-white transition-all hover:bg-ink active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {packStatus === "pending"
                  ? "Menyiapkan..."
                  : "Download Build Pack"}
              </button>
            </form>
          )}
          {packStatus === "error" && packError && (
            <div className="mt-3 flex items-start justify-between gap-3 rounded-lg border border-pink/40 bg-pink/5 p-3" role="alert">
              <p className="text-sm font-medium leading-relaxed text-pink">{packError}</p>
              <button type="button" onClick={() => void downloadPack()} className="shrink-0 rounded-md border border-pink/30 px-2.5 py-1.5 text-xs font-bold text-ink transition-all hover:bg-white active:scale-[0.98]">Coba lagi</button>
            </div>
          )}
        </section>

        <Link
          href="/#waitlist"
          className="mt-6 inline-block text-sm font-semibold text-viol transition-colors hover:text-viol-deep"
        >
          Join waitlist buat Build Pack dengan AI sungguhan →
        </Link>
      </div>
    </div>
  );
}
