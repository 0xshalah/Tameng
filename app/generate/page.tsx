import type { Metadata } from "next";
import { Generator } from "./generator";

export const metadata: Metadata = {
  title: "Generate PRD — Tameng",
  description:
    "Ceritakan ide aplikasimu, jawab beberapa pertanyaan, dan dapatkan PRD dengan standar keamanan tertanam.",
};

export default function GeneratePage() {
  return <Generator />;
}
