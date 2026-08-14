import { mockProvider } from "./mock-provider";
import { qwenProvider } from "./qwen-provider";
import type { AiProvider } from "./types";

export function getProvider(): AiProvider {
  const hasLlmKey = Boolean(
    process.env.QWEN_API_KEY ?? process.env.LLM_API_KEY,
  );
  if (hasLlmKey) return qwenProvider;
  return mockProvider;
}
