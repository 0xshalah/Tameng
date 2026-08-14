"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase/server";
import {
  authCredentialsSchema,
  emailOnlySchema,
  resetPasswordSchema,
} from "@/lib/schemas";
import { sanitizeNext } from "@/lib/sanitize";

export type AuthFormState = {
  ok: boolean;
  error?: string;
  needsConfirmation?: boolean;
};

function friendlyAuthError(message: string): string {
  if (message.includes("Invalid login credentials")) {
    return "Email atau password salah. Coba lagi ya.";
  }
  if (message.includes("Email not confirmed")) {
    return "Email kamu belum dikonfirmasi. Cek kotak masuk dulu ya.";
  }
  if (message.includes("already registered")) {
    return "Email ini sudah terdaftar. Coba masuk, atau pakai tombol Lupa password.";
  }
  if (message.includes("rate limit")) {
    return "Terlalu banyak percobaan. Istirahat sebentar, lalu coba lagi.";
  }
  return "Belum berhasil. Coba beberapa saat lagi ya.";
}

export async function loginWithGoogle(formData: FormData) {
  const origin = (await headers()).get("origin") ?? "";
  const supabase = await createServerSupabase();

  const next = sanitizeNext(String(formData.get("next") ?? "") || null);
  const redirectTo = `${origin}/auth/callback${next ? `?next=${encodeURIComponent(next)}` : ""}`;

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo,
    },
  });

  if (error || !data?.url) {
    redirect("/login?error=oauth");
  }

  redirect(data.url);
}

export async function signInWithEmail(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const next = sanitizeNext(String(formData.get("next") ?? "") || null);

  const parsed = authCredentialsSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return {
      ok: false,
      error: "Cek lagi email dan password kamu (password minimal 8 karakter).",
    };
  }

  const supabase = await createServerSupabase();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });
  if (error) {
    return { ok: false, error: friendlyAuthError(error.message) };
  }

  redirect(next ?? "/generate");
  return { ok: true };
}

export async function signUpWithEmail(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const origin = (await headers()).get("origin") ?? "";

  const parsed = authCredentialsSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return {
      ok: false,
      error: "Cek lagi email dan password kamu (password minimal 8 karakter).",
    };
  }

  const supabase = await createServerSupabase();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: `${origin}/generate`,
    },
  });
  if (error) {
    return { ok: false, error: friendlyAuthError(error.message) };
  }

  if (data.session) {
    redirect("/generate");
  }

  return { ok: true, needsConfirmation: true };
}

export async function requestPasswordReset(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const origin = (await headers()).get("origin") ?? "";

  const parsed = emailOnlySchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) {
    return { ok: false, error: "Format emailnya belum benar." };
  }

  const supabase = await createServerSupabase();
  const { error } = await supabase.auth.resetPasswordForEmail(
    parsed.data.email,
    { redirectTo: `${origin}/login/reset/confirm` },
  );
  if (error) {
    return { ok: false, error: friendlyAuthError(error.message) };
  }

  return { ok: true };
}

export async function updatePassword(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = resetPasswordSchema.safeParse({
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) {
    return {
      ok: false,
      error:
        parsed.error.issues[0]?.message ??
        "Password minimal 8 karakter dan konfirmasi harus sama.",
    };
  }

  const supabase = await createServerSupabase();
  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });
  if (error) {
    return { ok: false, error: friendlyAuthError(error.message) };
  }

  redirect("/generate");
  return { ok: true };
}

export async function logout() {
  const supabase = await createServerSupabase();
  await supabase.auth.signOut();
  redirect("/");
}
