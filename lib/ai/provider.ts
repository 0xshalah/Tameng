import { mockProvider } from "./mock-provider";
import type { AiProvider } from "./types";

export function getProvider(): AiProvider {
  // GROQ_API_KEY / GEMINI_API_KEY: pasang di .env.local untuk provider asli
  return mockProvider;
}
