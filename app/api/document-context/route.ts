import { NextResponse } from "next/server";
import mammoth from "mammoth";
import { PDFParse } from "pdf-parse";

export const runtime = "nodejs";

const MAX_FILE_BYTES = 3 * 1024 * 1024;
const MAX_CONTEXT_CHARS = 12000;
const ALLOWED_EXTENSIONS = new Set(["txt", "md", "markdown", "docx", "pdf"]);

function extensionOf(name: string) {
  const parts = name.toLowerCase().split(".");
  return parts.length > 1 ? parts.at(-1) ?? "" : "";
}

function normalizeText(value: string) {
  return value
    .replace(/\u0000/g, "")
    .replace(/\r\n?/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{3,}/g, " ")
    .trim();
}

async function extractText(file: File, extension: string, buffer: Buffer) {
  if (extension === "txt" || extension === "md" || extension === "markdown") {
    return buffer.toString("utf8");
  }

  if (extension === "docx") {
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }

  if (extension === "pdf") {
    const parser = new PDFParse({ data: buffer });
    try {
      const result = await parser.getText();
      return result.text;
    } finally {
      await parser.destroy();
    }
  }

  return "";
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ ok: false, error: "Pilih file PRD terlebih dahulu." }, { status: 400 });
    }

    const extension = extensionOf(file.name);
    if (!ALLOWED_EXTENSIONS.has(extension)) {
      return NextResponse.json(
        { ok: false, error: "Format belum didukung. Gunakan .txt, .md, .docx, atau .pdf." },
        { status: 415 },
      );
    }

    if (file.size === 0 || file.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { ok: false, error: "Ukuran file harus antara 1 byte dan 3 MB." },
        { status: 413 },
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const extracted = normalizeText(await extractText(file, extension, buffer));
    if (extracted.length < 40) {
      return NextResponse.json(
        { ok: false, error: "Tameng belum menemukan teks yang cukup. Pastikan PDF/DOCX tidak terkunci atau berupa hasil scan gambar." },
        { status: 422 },
      );
    }

    const text = extracted.slice(0, MAX_CONTEXT_CHARS);
    return NextResponse.json({
      ok: true,
      document: {
        name: file.name.slice(0, 120),
        type: extension,
        originalCharCount: extracted.length,
        text,
        truncated: extracted.length > text.length,
      },
    });
  } catch (error) {
    console.error("document-context gagal:", error);
    return NextResponse.json(
      { ok: false, error: "File belum bisa dibaca. Coba gunakan .txt, .md, .docx, atau PDF teks." },
      { status: 500 },
    );
  }
}
