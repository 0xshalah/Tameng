"use server";

import { waitlistSchema } from "@/lib/schemas";
import { track } from "@/lib/analytics";
import { createClient } from "@/lib/supabase";

export type WaitlistState = {
  ok: boolean;
  error?: string;
};

export async function joinWaitlist(
  _prev: WaitlistState,
  formData: FormData,
): Promise<WaitlistState> {
  const parsed = waitlistSchema.safeParse({
    email: formData.get("email"),
    source: formData.get("source") || "landing",
  });

  if (!parsed.success) {
    return { ok: false, error: "Format emailnya belum bener nih. Cek lagi ya." };
  }

  const supabase = createClient();
  if (!supabase) {
    return { ok: false, error: "Server kami lagi nggak enak badan. Coba lagi nanti ya." };
  }

  const { error } = await supabase.from("waitlist").insert({
    email: parsed.data.email.toLowerCase(),
    source: parsed.data.source,
  });

  if (error && error.code !== "23505") {
    return { ok: false, error: "Duh, gagal nyimpen. Coba sekali lagi ya." };
  }

  track("waitlist_signup", { source: parsed.data.source });

  return { ok: true };
}
