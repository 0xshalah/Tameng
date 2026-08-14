"use client";

import { useState } from "react";
import { useActionState } from "react";
import { updatePassword, type AuthFormState } from "../../actions";

export function ResetPasswordForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [state, formAction, pending] = useActionState<AuthFormState, FormData>(
    updatePassword,
    { ok: false },
  );

  return (
    <div>
      <h1 className="mt-6 font-display text-2xl font-medium tracking-tight text-ink">
        Buat password baru
      </h1>
      <p className="mt-2 text-base leading-relaxed text-muted-light">
        Pilih password baru untuk akunmu. Minimal 8 karakter.
      </p>
      <form action={formAction} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="new-password"
            className="mb-1.5 block text-sm font-semibold text-ink"
          >
            Password baru
          </label>
          <div className="relative">
            <input
              id="new-password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              minLength={8}
              autoComplete="new-password"
              placeholder="Minimal 8 karakter"
              aria-describedby="reset-error"
              className="w-full rounded-md border border-cool bg-white px-3 py-2.5 pr-12 text-base text-ink outline-none transition-colors placeholder:text-muted-light focus:border-viol focus:ring-2 focus:ring-[#9dc1f5]/50"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Sembunyikan password" : "Lihat password"}
              aria-pressed={showPassword}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-xs font-semibold text-muted-light transition-colors hover:text-ink"
            >
              {showPassword ? "Tutup" : "Lihat"}
            </button>
          </div>
        </div>
        <div>
          <label
            htmlFor="confirm-password"
            className="mb-1.5 block text-sm font-semibold text-ink"
          >
            Ketik ulang password
          </label>
          <input
            id="confirm-password"
            name="confirmPassword"
            type={showPassword ? "text" : "password"}
            required
            minLength={8}
            autoComplete="new-password"
            placeholder="Sama persis dengan yang atas"
            aria-describedby="reset-error"
            className="w-full rounded-md border border-cool bg-white px-3 py-2.5 text-base text-ink outline-none transition-colors placeholder:text-muted-light focus:border-viol focus:ring-2 focus:ring-[#9dc1f5]/50"
          />
        </div>
        {state.error && (
          <p id="reset-error" role="alert" className="text-sm font-medium text-pink">
            {state.error}
          </p>
        )}
        <button
          type="submit"
          disabled={pending}
          aria-busy={pending}
          className="w-full rounded-md bg-night px-5 py-3 text-sm font-bold uppercase tracking-[0.2px] text-white transition-colors hover:bg-ink disabled:opacity-60"
        >
          {pending ? "Menyimpan..." : "Simpan password baru"}
        </button>
      </form>
    </div>
  );
}
