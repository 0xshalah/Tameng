"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { getProvider } from "@/lib/ai/provider";
import { createClient } from "@/lib/supabase";
import { answersSchema, ideaSchema, prdSchema, securityTogglesSchema } from "@/lib/schemas";

export type ClarifyState = {
  ok: boolean;
  ready?: boolean;
  question?: string;
  error?: string;
};

export type GenerateState = {
  ok: boolean;
  demoMode?: boolean;
  generationId?: string;
  prd?: ReturnType<typeof prdSchema.parse>;
  error?: string;
};

export async function askTamengAction(
  _prev: ClarifyState,
  payload: { idea: string; answers: string[] },
): Promise<ClarifyState> {
  const idea = ideaSchema.safeParse({ idea: payload.idea });
  const answers = answersSchema.safeParse({ answers: payload.answers });

  if (!idea.success || !answers.success) {
    return { ok: false, error: "Datanya belum lengkap. Cek lagi ya." };
  }

  const provider = getProvider();
  const result = await provider.clarify(idea.data.idea, answers.data.answers);

  if (!result.ready && !result.question) {
    return { ok: false, error: "Generator error. Coba sekali lagi ya." };
  }

  return { ok: true, ready: result.ready, question: result.question };
}

export async function generatePrdAction(payload: {
  idea: string;
  answers: string[];
  toggles: {
    hasLogin: boolean;
    hasPersonalData: boolean;
    hasPayments: boolean;
    hasFileUploads: boolean;
  };
}): Promise<GenerateState> {
  const idea = ideaSchema.safeParse({ idea: payload.idea });
  const answers = answersSchema.safeParse({ answers: payload.answers });
  const toggles = securityTogglesSchema.safeParse(payload.toggles);

  if (!idea.success || !answers.success || !toggles.success) {
    return { ok: false, error: "Datanya belum lengkap. Coba ulangi dari awal ya." };
  }

  const provider = getProvider();
  const raw = await provider.generatePrd(
    idea.data.idea,
    answers.data.answers,
    toggles.data,
  );

  const parsed = prdSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: "Hasil generate nggak valid. Coba sekali lagi ya." };
  }

  const supabase = createClient();
  let generationId: string | undefined;
  if (supabase) {
    const ideaHash = createHash("sha256").update(idea.data.idea).digest("hex");
    const forwarded = (await headers()).get("x-forwarded-for");
    const ip = forwarded?.split(",")[0]?.trim() || "unknown";
    const ipSalt = process.env.ADMIN_SALT ?? "tameng-default-salt";
    const ipHash = createHash("sha256").update(`${ip}:${ipSalt}`).digest("hex");

    const { data, error: logError } = await supabase
      .from("generation_log")
      .insert({
        idea_hash: ideaHash,
        provider: provider.name,
        security_profile: toggles.data,
        ip_hash: ipHash,
      })
      .select("id")
      .single();
    if (logError) {
      console.error("generation_log insert gagal:", logError.message);
    } else {
      generationId = data.id;
    }
  }

  return {
    ok: true,
    demoMode: provider.name === "mock",
    generationId,
    prd: parsed.data,
  };
}
