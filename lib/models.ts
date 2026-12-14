export type Task = "chat" | "classification" | "summarisation" | "code" | "rag" | "agentic";
export type Quality = "frontier" | "good" | "cheapest";
export type Tier = 1 | 2 | 3; // 1 = frontier-grade, 2 = near-frontier, 3 = lightweight
export type Provider = "OpenAI" | "Anthropic" | "Google" | "Mistral" | "DeepSeek" | "Groq (Llama)";

export const TASKS: Task[] = ["chat", "classification", "summarisation", "code", "rag", "agentic"];
export const TASK_LABEL: Record<Task, string> = {
  chat: "Chat", classification: "Classification / extraction", summarisation: "Summarisation",
  code: "Code generation", rag: "RAG / Q&A", agentic: "Agentic / multi-step",
};
export const QUALITY_LABEL: Record<Quality, string> = {
  frontier: "Must stay frontier", good: "Good enough is fine", cheapest: "Cheapest that works",
};

export interface Model {
  id: string; provider: Provider; name: string; size: "flagship" | "mid" | "small";
  /** USD per 1M tokens */
  in: number; out: number; cacheRead?: number; cacheWrite?: number;
  /** provider offers a ~50% async batch API */
  batch: boolean;
  /** tier per task, order: chat, classification, summarisation, code, rag, agentic */
  tiers: Record<Task, Tier>;
}

const t = (a: [Tier, Tier, Tier, Tier, Tier, Tier]): Record<Task, Tier> => ({
  chat: a[0], classification: a[1], summarisation: a[2], code: a[3], rag: a[4], agentic: a[5],
});
const F = t([1, 1, 1, 1, 1, 1]);
const MID = t([2, 1, 2, 2, 2, 2]);
const SMALL = t([3, 2, 3, 3, 3, 3]);

// Prices & tiers: see PRICING_SOURCES.md and MODEL_TIERS.md. RE-VERIFY before submitting.
export const MODELS: Model[] = [
  { id: "gpt-5", provider: "OpenAI", name: "GPT-5", size: "flagship", in: 1.25, out: 10, cacheRead: 0.125, batch: true, tiers: F },
  { id: "gpt-5-mini", provider: "OpenAI", name: "GPT-5 mini", size: "mid", in: 0.25, out: 2, cacheRead: 0.025, batch: true, tiers: MID },
  { id: "gpt-5-nano", provider: "OpenAI", name: "GPT-5 nano", size: "small", in: 0.05, out: 0.4, cacheRead: 0.005, batch: true, tiers: SMALL },
  { id: "claude-opus-4-5", provider: "Anthropic", name: "Claude Opus 4.5", size: "flagship", in: 5, out: 25, cacheRead: 0.5, cacheWrite: 6.25, batch: true, tiers: F },
  { id: "claude-sonnet-4-5", provider: "Anthropic", name: "Claude Sonnet 4.5", size: "mid", in: 3, out: 15, cacheRead: 0.3, cacheWrite: 3.75, batch: true, tiers: t([1, 1, 1, 1, 1, 1]) },
  { id: "claude-haiku-4-5", provider: "Anthropic", name: "Claude Haiku 4.5", size: "small", in: 1, out: 5, cacheRead: 0.1, cacheWrite: 1.25, batch: true, tiers: t([2, 1, 2, 2, 2, 2]) },
  { id: "gemini-2.5-pro", provider: "Google", name: "Gemini 2.5 Pro", size: "flagship", in: 1.25, out: 10, cacheRead: 0.125, batch: true, tiers: F },
  { id: "gemini-2.5-flash", provider: "Google", name: "Gemini 2.5 Flash", size: "mid", in: 0.3, out: 2.5, cacheRead: 0.03, batch: true, tiers: MID },
  { id: "gemini-2.5-flash-lite", provider: "Google", name: "Gemini 2.5 Flash-Lite", size: "small", in: 0.1, out: 0.4, cacheRead: 0.01, batch: true, tiers: SMALL },
  { id: "mistral-large", provider: "Mistral", name: "Mistral Large 3", size: "flagship", in: 0.5, out: 1.5, batch: true, tiers: t([2, 1, 2, 2, 2, 3]) },
  { id: "mistral-medium", provider: "Mistral", name: "Mistral Medium 3", size: "mid", in: 0.4, out: 2, batch: true, tiers: t([2, 1, 2, 2, 2, 3]) },
  { id: "mistral-small", provider: "Mistral", name: "Mistral Small 3.2", size: "small", in: 0.1, out: 0.3, batch: true, tiers: SMALL },
  { id: "deepseek-reasoner", provider: "DeepSeek", name: "DeepSeek V3.2 (reasoner)", size: "flagship", in: 0.28, out: 0.42, cacheRead: 0.028, batch: false, tiers: t([2, 1, 2, 1, 2, 2]) },
  { id: "deepseek-chat", provider: "DeepSeek", name: "DeepSeek V3.2 (chat)", size: "mid", in: 0.28, out: 0.42, cacheRead: 0.028, batch: false, tiers: t([2, 1, 2, 2, 2, 3]) },
  { id: "llama-3.3-70b", provider: "Groq (Llama)", name: "Llama 3.3 70B (Groq)", size: "flagship", in: 0.59, out: 0.79, batch: true, tiers: t([2, 1, 2, 2, 2, 3]) },
  { id: "llama-4-scout", provider: "Groq (Llama)", name: "Llama 4 Scout (Groq)", size: "mid", in: 0.11, out: 0.34, batch: true, tiers: t([3, 2, 3, 3, 3, 3]) },
  { id: "llama-3.1-8b", provider: "Groq (Llama)", name: "Llama 3.1 8B (Groq)", size: "small", in: 0.05, out: 0.08, batch: true, tiers: SMALL },
];

export const modelById = (id: string): Model | undefined => MODELS.find((m) => m.id === id);
export const MODEL_IDS = MODELS.map((m) => m.id) as [string, ...string[]];
