import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SettingsClient } from "./settings-client";
import { getActivePlan, getCatalogPlans } from "@/lib/plans";
import { createServerSupabase } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Pengaturan",
};

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/account/settings");
  }

  const [catalog, activePlan] = await Promise.all([
    getCatalogPlans(supabase),
    getActivePlan(supabase, user.id),
  ]);

  return (
    <SettingsClient
      email={user.email ?? ""}
      name={
        typeof user.user_metadata?.full_name === "string"
          ? user.user_metadata.full_name
          : (user.email ?? "")
      }
      avatarUrl={
        typeof user.user_metadata?.avatar_url === "string"
          ? user.user_metadata.avatar_url
          : null
      }
      catalog={catalog}
      activePlanId={activePlan?.id ?? "free"}
    />
  );
}
