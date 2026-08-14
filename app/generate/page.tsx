import type { Metadata } from "next";
import { ToastProvider } from "@/app/components/toast";
import { Generator } from "./generator";

export const metadata: Metadata = {
  title: "Generate PRD — Tameng",
  description:
    "Ceritakan ide aplikasimu, jawab beberapa pertanyaan, dan dapatkan PRD dengan standar keamanan tertanam.",
};

export const maxDuration = 300;

export default function GeneratePage() {
  return (
    <ToastProvider>
      <Generator />
    </ToastProvider>
  );
}
