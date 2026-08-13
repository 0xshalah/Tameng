import type { SecurityToggles } from "@/lib/ai/types";
import type { PrdOutput } from "@/lib/schemas";
import { collectBlocks } from "./rules";
import { loadTemplate, renderTemplate } from "./render";
import { generateSchemaSql } from "./schema";

export interface BuildPackInput {
  prd: PrdOutput;
  toggles: SecurityToggles;
  idea: string;
  answers: string[];
}

function renderPrdMarkdown(prd: PrdOutput): string {
  const lines: string[] = [
    `# ${prd.title}`,
    "",
    "## Ringkasan",
    "",
    prd.summary,
    "",
    "## Masalah",
    "",
    prd.problem,
    "",
    "## Target Pengguna",
    "",
    ...prd.targetUsers.map((u) => `- ${u}`),
    "",
    "## User Stories",
    "",
    ...prd.userStories.map(
      (s) =>
        `- [${s.priority}] Sebagai ${s.role}, saya ingin ${s.want}, sehingga ${s.soThat}.`,
    ),
    "",
    "## Prioritas MoSCoW",
    "",
    "| Must | Should |",
    "| --- | --- |",
    ...prd.moscow.must.map((m) => `| ${m} | |`),
    "",
    "**Could:** " + (prd.moscow.could.join(", ") || "-"),
    "",
    "**Won't (untuk sekarang):** " + (prd.moscow.wont.join(", ") || "-"),
    "",
    "## Data & Privasi",
    "",
    prd.dataAndPrivacy,
    "",
    "## Standar Keamanan",
    "",
    ...prd.securityNotes.map((n) => `- ${n}`),
    "",
    "## Non-Goals",
    "",
    ...prd.nonGoals.map((n) => `- ${n}`),
    "",
  ];
  return lines.join("\n");
}

export async function generateBuildPack(
  input: BuildPackInput,
): Promise<Record<string, string>> {
  const { prd, toggles, idea, answers } = input;
  const coreFeature = answers[1] ?? "fitur utama aplikasi";
  const targetUser = answers[0] ?? "pengguna umum";
  const blocks = collectBlocks(toggles);

  const slots = {
    project_name: prd.title.replace(/^PRD — /, ""),
    idea_summary: idea.slice(0, 300),
    core_feature: coreFeature,
    target_user: targetUser,
    security_blocks: blocks.map((b) => b.claude).join("\n\n"),
    security_blocks_cursor: blocks.map((b) => b.cursor).join("\n"),
    security_blocks_lovable: blocks.map((b) => b.lovable).join(" "),
  };

  const [claudeTpl, cursorTpl, lovableTpl, tasksTpl, uupdpTpl] =
    await Promise.all([
      loadTemplate("CLAUDE.md.tpl"),
      loadTemplate("dot-cursorrules.tpl"),
      loadTemplate("prompt-lovable.md.tpl"),
      loadTemplate("tasks.md.tpl"),
      loadTemplate("CHECKLIST-UU-PDP.md.tpl"),
    ]);

  const storyTasks = prd.userStories
    .map((s) => `- [ ] [${s.priority}] ${s.want} (${s.role})`)
    .join("\n");

  const files: Record<string, string> = {
    "PRD.md": renderPrdMarkdown(prd),
    "rules/CLAUDE.md": renderTemplate(claudeTpl, slots),
    "rules/.cursorrules": renderTemplate(cursorTpl, slots),
    "prompt-lovable.md": renderTemplate(lovableTpl, slots),
    "schema.sql": generateSchemaSql(toggles, idea, coreFeature),
    "tasks.md": renderTemplate(tasksTpl, { ...slots, story_tasks: storyTasks }),
    "CHECKLIST-UU-PDP.md": renderTemplate(uupdpTpl, {
      ...slots,
      stores_personal_data: toggles.hasPersonalData ? "YA" : "BELUM (tinjau ulang bila berubah)",
    }),
  };

  return files;
}
