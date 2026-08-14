"use client";

import { useRef, useState } from "react";
import { useToast } from "@/app/components/toast";

export type ImportedDocument = {
  name: string;
  type: string;
  originalCharCount: number;
  text: string;
  truncated: boolean;
};

type SpeechResultItem = { transcript: string };
type SpeechEvent = { results: ArrayLike<ArrayLike<SpeechResultItem>> };
type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechEvent) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
};
type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}

function AttachIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><path d="m20.2 11.2-7.7 7.7a5 5 0 0 1-7.1-7.1l8.1-8.1a3.5 3.5 0 1 1 5 5L10.2 17a2 2 0 1 1-2.8-2.8l7.1-7.1" /></svg>;
}

function MicIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8" /></svg>;
}

export function InputTools({
  disabled = false,
  onTranscript,
  onDocument,
}: {
  disabled?: boolean;
  onTranscript: (transcript: string) => void;
  onDocument: (document: ImportedDocument) => void;
}) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const showToast = useToast();

  async function upload(file: File) {
    const extension = file.name.toLowerCase().split(".").pop();
    if (!extension || !["txt", "md", "markdown", "docx", "pdf"].includes(extension)) {
      showToast("Format belum didukung. Gunakan .txt, .md, .docx, atau .pdf.", "error");
      return;
    }
    if (file.size === 0 || file.size > 3 * 1024 * 1024) {
      showToast("Ukuran file maksimal 3 MB.", "error");
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch("/api/document-context", { method: "POST", body: formData });
      const payload = await response.json() as { ok: boolean; error?: string; document?: ImportedDocument };
      if (!response.ok || !payload.ok || !payload.document) {
        throw new Error(payload.error ?? "File belum bisa dibaca.");
      }
      onDocument(payload.document);
      showToast(`Konteks dari ${payload.document.name} siap dipakai.`);
    } catch (error) {
      showToast(error instanceof Error ? error.message : "File belum bisa dibaca.", "error");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function toggleVoice() {
    if (isListening) {
      recognitionRef.current?.stop();
      return;
    }
    const Recognition = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    if (!Recognition) {
      showToast("Voice input belum didukung browser ini. Gunakan Chrome atau ketikkan ide kamu.", "error");
      return;
    }

    const recognition = new Recognition();
    recognitionRef.current = recognition;
    recognition.lang = "id-ID";
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      const text = Array.from(event.results)
        .map((result) => result[0]?.transcript ?? "")
        .join(" ")
        .trim();
      if (text) onTranscript(text);
    };
    recognition.onerror = (event) => {
      if (event.error !== "aborted") showToast("Voice input gagal. Periksa izin mikrofon lalu coba lagi.", "error");
    };
    recognition.onend = () => {
      recognitionRef.current = null;
      setIsListening(false);
    };

    try {
      recognition.start();
      setIsListening(true);
    } catch {
      showToast("Voice input belum siap. Coba lagi dalam beberapa saat.", "error");
    }
  }

  return <div className="flex items-center gap-2">
    <input ref={fileInputRef} type="file" accept=".txt,.md,.markdown,.docx,.pdf,text/plain,text/markdown,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" className="sr-only" onChange={(event) => { const file = event.currentTarget.files?.[0]; if (file) void upload(file); }} />
    <button type="button" disabled={disabled || isUploading} onClick={() => fileInputRef.current?.click()} title="Unggah PRD atau dokumen konteks" aria-label="Unggah PRD atau dokumen konteks" className="grid h-11 w-11 place-items-center rounded-[var(--radius-control)] text-zinc-500 transition hover:bg-white/[0.06] hover:text-zinc-200 disabled:cursor-not-allowed disabled:opacity-40"><AttachIcon /></button>
    <button type="button" disabled={disabled} onClick={toggleVoice} title={isListening ? "Hentikan voice input" : "Mulai voice input"} aria-label={isListening ? "Hentikan voice input" : "Mulai voice input"} aria-pressed={isListening} className={`grid h-11 w-11 place-items-center rounded-[var(--radius-control)] transition disabled:cursor-not-allowed disabled:opacity-40 ${isListening ? "bg-pink/15 text-pink ring-1 ring-pink/30" : "text-zinc-500 hover:bg-white/[0.06] hover:text-zinc-200"}`}><MicIcon /></button>
    {isUploading && <span className="ml-1 text-[11px] text-zinc-500">Membaca file…</span>}
    {isListening && <span className="ml-1 hidden text-[11px] font-medium text-pink sm:inline">Mendengarkan…</span>}
  </div>;
}
