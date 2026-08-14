"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase/server";
import { sanitizeNext } from "@/lib/sanitize";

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

export async function logout() {
  const supabase = await createServerSupabase();
  await supabase.auth.signOut();
  redirect("/");
}
