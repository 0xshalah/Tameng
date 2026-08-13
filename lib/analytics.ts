import { createClient } from "@/lib/supabase";

export function track(name: string, props: Record<string, unknown> = {}) {
  const supabase = createClient();
  if (!supabase) return;
  const pending = supabase
    .from("events")
    .insert({ name, props })
    .then(({ error }) => {
      if (error) console.error("track event gagal:", error.message);
    });
  void Promise.resolve(pending).catch(() => {});
}
