"use client";

import { useActionState } from "react";
import { joinWaitlist, type WaitlistState } from "./actions";

const initialState: WaitlistState = { ok: false };

export function WaitlistForm({ source = "landing" }: { source?: string }) {
  const [state, formAction, pending] = useActionState(joinWaitlist, initialState);

  if (state.ok) {
    return (
      <div
        className="flex flex-col items-start gap-3 rounded-lg bg-soft border border-cloud p-6"
        role="status"
        aria-live="polite"
      >
        <span className="inline-flex items-center gap-2 rounded-full bg-lime px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.25px] text-ink">
          Terdaftar
        </span>
        <p className="text-base font-medium text-ink">
          Berhasil! Kamu masuk list — nanti kami colek begitu Tameng launch.
        </p>
      </div>
    );
  }

  return (
    <form
      action={formAction}
      className="flex flex-col gap-3 sm:flex-row sm:flex-wrap"
    >
      <input type="hidden" name="source" value={source} />
      <label className="sr-only" htmlFor="waitlist-email">
        Email
      </label>
      <input
        id="waitlist-email"
        name="email"
        type="email"
        required
        placeholder="email kamu di sini"
        autoComplete="email"
        className="w-full rounded-md border border-cool bg-white px-3 py-2.5 text-base font-medium text-ink outline-none transition-colors duration-200 placeholder:text-muted-light focus:border-viol focus:ring-2 focus:ring-[#9dc1f5]/50"
      />
      <button
        type="submit"
        disabled={pending}
        className="shrink-0 rounded-md bg-night px-5 py-2.5 text-sm font-bold uppercase tracking-[0.2px] text-white transition-colors hover:bg-ink disabled:opacity-60"
      >
        {pending ? "Bentar..." : "Gas, Gabung!"}
      </button>
      {state.error && (
        <p className="w-full text-sm font-medium text-pink" role="alert">
          {state.error}
        </p>
      )}
    </form>
  );
}
