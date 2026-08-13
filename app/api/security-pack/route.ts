import { readFile } from "fs/promises";
import path from "path";
import JSZip from "jszip";
import { NextResponse } from "next/server";
import { track } from "@/lib/analytics";

export async function GET() {
  const dir = path.join(process.cwd(), "templates", "lead-magnet");

  const [claudeMd, cursorRules, readme] = await Promise.all([
    readFile(path.join(dir, "CLAUDE.md"), "utf8"),
    readFile(path.join(dir, "cursorrules"), "utf8"),
    readFile(path.join(dir, "README.md"), "utf8"),
  ]);

  const zip = new JSZip();
  zip.file("CLAUDE.md", claudeMd);
  zip.file(".cursorrules", cursorRules);
  zip.file("README.md", readme);

  track("lead_pack_downloaded", { file_count: 3 });

  const raw = await zip.generateAsync({ type: "uint8array" });
  const buffer = new ArrayBuffer(raw.byteLength);
  new Uint8Array(buffer).set(raw);

  return new NextResponse(new Blob([buffer], { type: "application/zip" }), {
    headers: {
      "Content-Disposition": 'attachment; filename="tameng-security-pack.zip"',
      "Cache-Control": "public, max-age=3600",
    },
  });
}
