import { readFile } from "fs/promises";
import path from "path";

export async function loadTemplate(name: string): Promise<string> {
  return readFile(
    path.join(process.cwd(), "templates", "rules", name),
    "utf8",
  );
}

export function renderTemplate(
  template: string,
  slots: Record<string, string>,
): string {
  return template.replace(/\{\{(\w+)\}\}/g, (match, key: string) =>
    key in slots ? slots[key] : match,
  );
}
