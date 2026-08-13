"use server";

import { cookies, headers } from "next/headers";
import { ADMIN_COOKIE, hashPasscode } from "@/lib/admin-auth";

export type AdminLoginState = {
  ok: boolean;
  error?: string;
};

const attempts = new Map<string, { count: number; resetAt: number }>();
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = attempts.get(ip);
  if (!entry || now > entry.resetAt) {
    attempts.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }
  if (entry.count >= MAX_ATTEMPTS) return false;
  entry.count += 1;
  return true;
}

export async function adminLoginAction(
  _prev: AdminLoginState,
  formData: FormData,
): Promise<AdminLoginState> {
  const input = String(formData.get("passcode") ?? "");
  if (!input) {
    return { ok: false, error: "Passcode belum diisi." };
  }

  const forwarded = (await headers()).get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || "unknown";

  if (!checkRateLimit(ip)) {
    return {
      ok: false,
      error: "Terlalu banyak percobaan. Istirahat dulu 15 menit ya.",
    };
  }

  const result = hashPasscode(input);
  if (!result.ok) {
    return { ok: false, error: "Passcode salah. Coba lagi." };
  }

  attempts.delete(ip);

  (await cookies()).set(ADMIN_COOKIE, result.token!, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7,
    path: "/",
  });

  return { ok: true };
}

export async function adminLogoutAction(): Promise<void> {
  (await cookies()).delete(ADMIN_COOKIE);
}
