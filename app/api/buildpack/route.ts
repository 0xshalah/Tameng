import { createHash } from "node:crypto";
import JSZip from "jszip";
import { z } from "zod";
import { generateBuildPack } from "@/lib/buildpack/generate";
import { track } from "@/lib/analytics";
import { withDb } from "@/lib/db";
import { createClient } from "@/lib/supabase";
import {
  answersSchema,
  ideaSchema,
  prdSchema,
  securityTogglesSchema,
} from "@/lib/schemas";

const requestSchema = z.object({
  email: z.email().max(254),
  idea: ideaSchema.shape.idea,
  answers: answersSchema.shape.answers,
  toggles: securityTogglesSchema,
  prd: prdSchema,
  generationId: z.string().uuid().optional(),
});

function hashIp(ip: string): string {
  const salt = process.env.ADMIN_SALT ?? "tameng-default-salt";
  return createHash("sha256").update(`${ip}:${salt}`).digest("hex");
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "Datanya belum lengkap. Coba ulangi dari generator ya." },
      { status: 400 },
    );
  }

  const { email, idea, answers, toggles, prd, generationId } = parsed.data;

  const forwarded = req.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || "unknown";
  const ipHash = hashIp(ip);

  const recentCount = await withDb<number>(async (client) => {
    const res = await client.query(
      `select count(*)::int as n from generation_log
       where ip_hash = $1 and created_at > now() - interval '24 hours'`,
      [ipHash],
    );
    return res.rows[0].n;
  });

  if (recentCount !== null && recentCount >= 3) {
    return Response.json(
      {
        error:
          "Limit tercapai: maksimal 3 Build Pack per 24 jam. Coba lagi besok ya.",
      },
      { status: 429 },
    );
  }

  const files = await generateBuildPack({ prd, toggles, idea, answers });

  const supabase = createClient();
  if (supabase) {
    await supabase.from("waitlist").insert({ email, source: "buildpack" });
    await supabase.from("downloads").insert({
      generation_log_id: generationId ?? null,
      email,
      files: Object.keys(files),
    });
  }

  track("pack_downloaded", { file_count: Object.keys(files).length });

  const zip = new JSZip();
  for (const [path, content] of Object.entries(files)) {
    zip.file(path, content);
  }
  const raw = await zip.generateAsync({ type: "uint8array" });
  const buffer = new ArrayBuffer(raw.byteLength);
  new Uint8Array(buffer).set(raw);

  return new Response(new Blob([buffer], { type: "application/zip" }), {
    headers: {
      "Content-Disposition": 'attachment; filename="tameng-buildpack.zip"',
      "Cache-Control": "no-store",
    },
  });
}
