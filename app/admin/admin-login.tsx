"use client";

import { useActionState } from "react";
import { adminLoginAction, type AdminLoginState } from "./actions";

export function AdminLogin() {
  const [state, formAction, pending] = useActionState<AdminLoginState, FormData>(
    adminLoginAction,
    { ok: false },
  );

  return (
    <div className="flex flex-1 items-center justify-center bg-white px-6">
      <div className="w-full max-w-sm rounded-2xl border border-cloud bg-soft p-8">
        <p className="text-[15px] font-medium uppercase tracking-[0.2px] text-viol">
          Area Terbatas
        </p>
        <h1 className="mt-3 font-display text-2xl font-medium tracking-tight text-ink">
          Masuk ke dashboard Tameng
        </h1>
        <form action={formAction} className="mt-6 flex flex-col gap-3">
          <label htmlFor="passcode" className="sr-only">
            Passcode
          </label>
          <input
            id="passcode"
            name="passcode"
            type="password"
            required
            autoComplete="off"
            placeholder="Passcode"
            className="w-full rounded-md border border-cool bg-white px-3 py-2.5 text-base text-ink outline-none placeholder:text-muted-light focus:border-viol focus:ring-2 focus:ring-[#9dc1f5]/50"
          />
          <button
            type="submit"
            disabled={pending}
            className="rounded-md bg-night px-5 py-2.5 text-sm font-bold uppercase tracking-[0.2px] text-white transition-colors hover:bg-ink disabled:opacity-50"
          >
            {pending ? "Bentar..." : "Masuk"}
          </button>
          {state.error && (
            <p className="text-sm font-medium text-pink" role="alert">
              {state.error}
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
