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
    "> Format: spec-driven development untuk AI agent — requirement bernomor,",
    "> acceptance criteria dalam pola EARS/Given-When-Then yang bisa dites,",
    "> milestone berurutan, dan penanda [NEEDS CLARIFICATION] untuk asumsi.",
    "",
    "## 1. Ringkasan",
    "",
    prd.summary,
    "",
    "## 2. Masalah",
    "",
    prd.problem,
    "",
    "## 3. Target Pengguna",
    "",
    ...prd.targetUsers.map((u) => `- ${u}`),
    "",
    "## 4. Success Metrics",
    "",
    ...prd.successMetrics.map((m) => `- ${m}`),
    "",
    "## 5. Functional Requirements",
    "",
  ];

  for (const fr of prd.functionalRequirements) {
    lines.push(`### ${fr.id} [${fr.priority}]`);
    lines.push("");
    lines.push(fr.statement);
    lines.push("");
    lines.push("Acceptance criteria:");
    lines.push("");
    lines.push(...fr.acceptance.map((a) => `- ${a}`));
    lines.push("");
  }

  lines.push("## 6. Data Model", "");
  lines.push("| Entitas | Kolom kunci | Akses |");
  lines.push("| --- | --- | --- |");
  for (const e of prd.dataModel) {
    lines.push(`| ${e.entity} | ${e.keyFields} | ${e.access} |`);
  }

  lines.push(
    "",
    "## 7. Non-Functional Requirements",
    "",
    "### Performance",
    "",
    ...prd.nonFunctional.performance.map((p) => `- ${p}`),
    "",
    "### Security (level MUST)",
    "",
    ...prd.nonFunctional.security.map((s) => `- ${s}`),
    "",
    "### Privasi",
    "",
    prd.nonFunctional.privacy,
    "",
    "## 8. Aksesibilitas (WCAG 2.2 AA)",
    "",
    ...prd.accessibility.map((a) => `- ${a}`),
    "",
    "## 9. Milestones (urutan eksekusi untuk AI agent)",
    "",
  );

  for (const m of prd.milestones) {
    lines.push(`### ${m.name}`);
    lines.push("");
    lines.push(`Goal: ${m.goal}`);
    lines.push("");
    lines.push(...m.items.map((i) => `- [ ] ${i}`));
    lines.push("");
  }

  lines.push(
    "## 10. Open Questions",
    "",
    "Jangan mengasumsikan jawaban untuk poin di bawah — tanyakan dulu atau tandai sebagai keputusan terbuka:",
    "",
    ...prd.openQuestions.map((q) => `- ${q}`),
    "",
    "## 11. Non-Goals",
    "",
    ...prd.nonGoals.map((n) => `- ${n}`),
    "",
  );

  return lines.join("\n");
}

export async function generateBuildPack(
  input: BuildPackInput,
): Promise<Record<string, string>> {
  const { prd, toggles, idea, answers } = input;
  const coreFeature = answers[1] ?? "fitur utama aplikasi";
  const targetUser = answers[0] ?? "pengguna umum";
  const blocks = collectBlocks(toggles);

  const requirementTasks = prd.functionalRequirements
    .map((fr) => `- [ ] ${fr.id} [${fr.priority}] ${fr.statement}`)
    .join("\n");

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

  const files: Record<string, string> = {
    "PRD.md": renderPrdMarkdown(prd),
    "rules/CLAUDE.md": renderTemplate(claudeTpl, slots),
    "rules/.cursorrules": renderTemplate(cursorTpl, slots),
    "prompt-lovable.md": renderTemplate(lovableTpl, slots),
    "schema.sql": generateSchemaSql(toggles, idea, coreFeature),
    "tasks.md": renderTemplate(tasksTpl, {
      ...slots,
      requirement_tasks: requirementTasks,
    }),
    "CHECKLIST-UU-PDP.md": renderTemplate(uupdpTpl, {
      ...slots,
      stores_personal_data: toggles.hasPersonalData
        ? "YA"
        : "BELUM (tinjau ulang bila berubah)",
    }),
  };

  return files;
}
