"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { getProvider } from "@/lib/ai/provider";
import { withDb } from "@/lib/db";
import { createClient } from "@/lib/supabase";
import { answersSchema, documentContextSchema, ideaSchema, prdSchema, securityTogglesSchema } from "@/lib/schemas";
import type { SecurityToggles } from "@/lib/ai/types";

const DEFAULT_TOGGLES: SecurityToggles = {
  hasLogin: false,
  hasPersonalData: false,
  hasPayments: false,
  hasFileUploads: false,
  hasRoles: false,
};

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
  needsLogin?: boolean;
  prd?: ReturnType<typeof prdSchema.parse>;
  error?: string;
};

const ANON_GENERATION_LIMIT = 1;

export async function askTamengAction(
  _prev: ClarifyState,
  payload: { idea: string; answers: string[]; documentContext?: string },
): Promise<ClarifyState> {
  const idea = ideaSchema.safeParse({ idea: payload.idea });
  const answers = answersSchema.safeParse({ answers: payload.answers });
  const documentContext = documentContextSchema.safeParse(payload.documentContext);

  if (!idea.success || !answers.success || !documentContext.success) {
    return { ok: false, error: "Datanya belum lengkap. Cek lagi ya." };
  }

  const provider = getProvider();
  const result = await provider.clarify(
    idea.data.idea,
    answers.data.answers,
    documentContext.data,
  );

  if (!result.ready && !result.question) {
    return { ok: false, error: "Generator error. Coba sekali lagi ya." };
  }

  return { ok: true, ready: result.ready, question: result.question };
}

export async function generatePrdAction(payload: {
  idea: string;
  answers: string[];
  toggles: Partial<SecurityToggles>;
  documentContext?: string;
}): Promise<GenerateState> {
  const idea = ideaSchema.safeParse({ idea: payload.idea });
  const answers = answersSchema.safeParse({ answers: payload.answers });
  const documentContext = documentContextSchema.safeParse(payload.documentContext);
  const toggles = securityTogglesSchema.safeParse({
    ...DEFAULT_TOGGLES,
    ...(payload.toggles ?? {}),
  });

  if (!idea.success || !answers.success || !toggles.success || !documentContext.success) {
    return {
      ok: false,
      error:
        "Datanya belum lengkap. Mulai sesi baru, atau buka sesi lamamu dari sidebar ya.",
    };
  }

  const supabase = createClient();
  const forwarded = (await headers()).get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || "unknown";
  const ipSalt = process.env.ADMIN_SALT ?? "tameng-default-salt";
  const ipHash = createHash("sha256").update(`${ip}:${ipSalt}`).digest("hex");

  let userId: string | null = null;
  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    userId = user?.id ?? null;
  }

  if (!userId && supabase) {
    const anonCount = await withDb<number>(async (client) => {
      const res = await client.query(
        "select count(*)::int as n from generation_log where ip_hash = $1 and created_at > now() - interval '24 hours'",
        [ipHash],
      );
      return res.rows[0].n;
    });
    if ((anonCount ?? 0) >= ANON_GENERATION_LIMIT) {
      return {
        ok: false,
        needsLogin: true,
        error:
          "Coba gratis pertamamu sudah dipakai. Masuk (gratis) biar bisa lanjut generate — sekalian biar sesimu tersimpan.",
      };
    }
  }

  const provider = getProvider();
  const raw = await provider.generatePrd(
    idea.data.idea,
    answers.data.answers,
    toggles.data,
    documentContext.data,
  );

  const parsed = prdSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: "Hasil generate nggak valid. Coba sekali lagi ya." };
  }

  let generationId: string | undefined;
  if (supabase) {
    const ideaHash = createHash("sha256").update(idea.data.idea).digest("hex");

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
