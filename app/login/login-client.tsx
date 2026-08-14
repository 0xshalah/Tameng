"use client";

import { useState } from "react";
import { useActionState } from "react";
import { GoogleLoginButton } from "./google-login-button";
import {
  loginWithGoogle,
  requestPasswordReset,
  signInWithEmail,
  signUpWithEmail,
  type AuthFormState,
} from "./actions";

type View = "auth" | "forgot" | "reset-sent" | "confirm-sent";

export function LoginClient({ next }: { next: string | null }) {
  const [view, setView] = useState<View>("auth");
  const [tab, setTab] = useState<"masuk" | "daftar">("masuk");
  const [showPassword, setShowPassword] = useState(false);

  const [authState, authAction, authPending] = useActionState<
    AuthFormState,
    FormData
  >(tab === "masuk" ? signInWithEmail : signUpWithEmail, { ok: false });

  const [resetState, resetAction, resetPending] = useActionState<
    AuthFormState,
    FormData
  >(requestPasswordReset, { ok: false });

  const activeView: View =
    resetState.ok && view === "forgot" ? "reset-sent" : view;

  if (authState.needsConfirmation && view === "auth") {
    return (
      <div className="text-center">
        <h2 className="font-display text-2xl font-medium tracking-tight text-ink">
          Cek email kamu
        </h2>
        <p className="mt-3 text-base leading-relaxed text-muted-light">
          Kami mengirim link konfirmasi ke email kamu. Klik link itu untuk
          mengaktifkan akun, lalu masuk seperti biasa.
        </p>
        <button
          onClick={() => setTab("masuk")}
          className="mt-6 rounded-md bg-night px-5 py-2.5 text-sm font-bold uppercase tracking-[0.2px] text-white transition-colors hover:bg-ink"
        >
          Kembali ke halaman masuk
        </button>
      </div>
    );
  }

  if (activeView === "reset-sent") {
    return (
      <div className="text-center">
        <h2 className="font-display text-2xl font-medium tracking-tight text-ink">
          Cek email kamu
        </h2>
        <p className="mt-3 text-base leading-relaxed text-muted-light">
          Kami mengirim link reset password ke email itu. Link hanya berlaku
          sementara, jadi klik secepatnya ya.
        </p>
        <button
          onClick={() => setView("auth")}
          className="mt-6 rounded-md bg-night px-5 py-2.5 text-sm font-bold uppercase tracking-[0.2px] text-white transition-colors hover:bg-ink"
        >
          Kembali ke halaman masuk
        </button>
      </div>
    );
  }

  if (activeView === "forgot") {
    return (
      <div>
        <h2 className="font-display text-2xl font-medium tracking-tight text-ink">
          Lupa password
        </h2>
        <p className="mt-2 text-base leading-relaxed text-muted-light">
          Masukkan email akunmu — kami kirimkan link untuk membuat password
          baru.
        </p>
        <form action={resetAction} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="forgot-email"
              className="mb-1.5 block text-sm font-semibold text-ink"
            >
              Email
            </label>
            <input
              id="forgot-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="nama@email.com"
              aria-describedby="forgot-error"
              className="w-full rounded-md border border-cool bg-white px-3 py-2.5 text-base text-ink outline-none transition-colors placeholder:text-muted-light focus:border-viol focus:ring-2 focus:ring-[#9dc1f5]/50"
            />
            {resetState.error && (
              <p
                id="forgot-error"
                role="alert"
                className="mt-2 text-sm font-medium text-pink"
              >
                {resetState.error}
              </p>
            )}
          </div>
          <button
            type="submit"
            disabled={resetPending}
            aria-busy={resetPending}
            className="w-full rounded-md bg-night px-5 py-3 text-sm font-bold uppercase tracking-[0.2px] text-white transition-colors hover:bg-ink disabled:opacity-60"
          >
            {resetPending ? "Mengirim..." : "Kirim link reset"}
          </button>
        </form>
        <button
          onClick={() => setView("auth")}
          className="mt-4 text-sm font-medium text-viol transition-colors hover:text-viol-deep"
        >
          ← Kembali ke halaman masuk
        </button>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-display text-2xl font-medium tracking-tight text-ink">
        Masuk ke Tameng
      </h1>
      <p className="mt-2 text-base leading-relaxed text-muted-light">
        Biar riwayat generate dan Build Pack kamu tersimpan rapi.
      </p>

      <div
        role="tablist"
        aria-label="Pilih cara masuk"
        className="mt-6 grid grid-cols-2 rounded-lg border border-cool bg-white p-1"
      >
        {(["masuk", "daftar"] as const).map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`rounded-md px-4 py-2 text-sm font-bold uppercase tracking-[0.2px] transition-colors ${
              tab === t
                ? "bg-night text-white"
                : "text-muted-light hover:text-ink"
            }`}
          >
            {t === "masuk" ? "Masuk" : "Daftar"}
          </button>
        ))}
      </div>

      <form action={loginWithGoogle} className="mt-6">
        {next && <input type="hidden" name="next" value={next} />}
        <GoogleLoginButton />
      </form>
      <div className="my-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-cool" aria-hidden="true" />
        <span className="text-sm text-muted-light">atau pakai email</span>
        <span className="h-px flex-1 bg-cool" aria-hidden="true" />
      </div>

      <form action={authAction} className="space-y-4">
        {next && <input type="hidden" name="next" value={next} />}
        <div>
          <label
            htmlFor="auth-email"
            className="mb-1.5 block text-sm font-semibold text-ink"
          >
            Email
          </label>
          <input
            id="auth-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="nama@email.com"
            aria-describedby="auth-error"
            className="w-full rounded-md border border-cool bg-white px-3 py-2.5 text-base text-ink outline-none transition-colors placeholder:text-muted-light focus:border-viol focus:ring-2 focus:ring-[#9dc1f5]/50"
          />
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="auth-password" className="text-sm font-semibold text-ink">
              Password
            </label>
            {tab === "masuk" && (
              <button
                type="button"
                onClick={() => setView("forgot")}
                className="text-sm font-medium text-viol transition-colors hover:text-viol-deep"
              >
                Lupa password?
              </button>
            )}
          </div>
          <div className="relative">
            <input
              id="auth-password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              minLength={8}
              autoComplete={tab === "masuk" ? "current-password" : "new-password"}
              placeholder={tab === "masuk" ? "Password kamu" : "Minimal 8 karakter"}
              aria-describedby="auth-error auth-password-hint"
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
          {tab === "daftar" && (
            <p id="auth-password-hint" className="mt-1.5 text-xs text-muted-light">
              Minimal 8 karakter. Boleh paste dari password manager.
            </p>
          )}
          {authState.error && (
            <p
              id="auth-error"
              role="alert"
              className="mt-2 text-sm font-medium text-pink"
            >
              {authState.error}
            </p>
          )}
        </div>
        <button
          type="submit"
          disabled={authPending}
          aria-busy={authPending}
          className="w-full rounded-md bg-night px-5 py-3 text-sm font-bold uppercase tracking-[0.2px] text-white transition-colors hover:bg-ink disabled:opacity-60"
        >
          {authPending
            ? "Memproses..."
            : tab === "masuk"
              ? "Masuk"
              : "Daftar gratis"}
        </button>
      </form>

      <p className="mt-4 text-center text-sm leading-relaxed text-muted-light">
        {tab === "masuk"
          ? "Belum ada akun? Klik tab Daftar — akun dibuat gratis."
          : "Dengan daftar, kamu setuju memakai Tameng dengan bijak."}
      </p>
    </div>
  );
}
