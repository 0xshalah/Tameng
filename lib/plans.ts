import type { SupabaseClient } from "@supabase/supabase-js";

export type CatalogPlan = {
  id: string;
  name: string;
  price_idr: number;
  interval: string;
  features: string[];
  active: boolean;
};

export async function getCatalogPlans(
  supabase: SupabaseClient,
): Promise<CatalogPlan[]> {
  const { data } = await supabase
    .from("plans")
    .select("id, name, price_idr, interval, features, active")
    .eq("active", true)
    .order("price_idr", { ascending: true });
  return (data ?? []) as CatalogPlan[];
}

export async function getActivePlan(
  supabase: SupabaseClient,
  userId: string,
): Promise<CatalogPlan | null> {
  const { data } = await supabase
    .from("user_plans")
    .select("plan_id, status, expires_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(1);

  const row = data?.[0];
  if (!row || row.status !== "active") return null;
  if (row.expires_at && new Date(row.expires_at).getTime() < Date.now()) {
    return null;
  }

  const catalog = await getCatalogPlans(supabase);
  return catalog.find((p) => p.id === row.plan_id) ?? null;
}
