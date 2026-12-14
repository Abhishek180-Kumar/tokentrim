import { MODELS, type Model, type Quality, type Task, type Tier, modelById } from "./models";

/** Documented assumptions (also in ARCHITECTURE.md). */
export const BATCH_DISCOUNT = 0.5; // providers' async batch APIs are ~50% off
export const CACHE_HIT_RATE = 0.9; // of cacheable tokens, 90% are reads, 10% are writes/misses
export const COMMIT_DISCOUNT = 0.2; // Meterline flat 20% off list price
/** Share of requests assumed "easy" enough for a small model, per task. */
export const ROUTE_SPLIT: Record<Task, number> = {
  chat: 0.4, rag: 0.35, summarisation: 0.3, code: 0.2, agentic: 0.1, classification: 0,
};
export const FRONTIER_ROUTE_FACTOR = 0.5; // be more careful when the user insists on frontier

export interface Line {
  label: string; modelId: string; requests: number; inTok: number; outTok: number;
  task: Task; quality: Quality; prefixShare: number; batchShare: number;
}

export const requiredTier = (q: Quality): Tier => (q === "frontier" ? 1 : q === "good" ? 2 : 3);

export function lineCost(m: Model, l: Line, o: { cache: boolean; batch: boolean }): number {
  const p = o.cache && m.cacheRead !== undefined ? l.prefixShare : 0;
  const cachedRate = m.cacheRead !== undefined
    ? CACHE_HIT_RATE * m.cacheRead + (1 - CACHE_HIT_RATE) * (m.cacheWrite ?? m.in) : m.in;
  const inRate = (1 - p) * m.in + p * cachedRate;
  let c = (l.requests * (l.inTok * inRate + l.outTok * m.out)) / 1e6;
  if (o.batch && m.batch) c *= 1 - l.batchShare * BATCH_DISCOUNT;
  return c;
}

export interface Option { modelId: string; name: string; tier: Tier; listCost: number; effectiveCost: number; tradeoff: string }
export interface Levers { downgrade: number; caching: number; batch: number; routing: number; committed: number }
export interface LineResult {
  label: string; currentModel: string; recommendedModel: string; routedTo?: string;
  current: number; optimised: number; savings: number; levers: Levers; reason: string; options: Option[];
}
export type Verdict = "high" | "mid" | "low";
export interface Report {
  lines: LineResult[]; current: number; optimised: number; monthlySavings: number; annualSavings: number;
  levers: Levers; verdict: Verdict;
}

const tradeoff = (tier: Tier, m: Model) =>
  tier === 1 ? "Frontier-grade for this task" :
  tier === 2 ? `Near-frontier; validate on your own evals${m.batch ? "" : " (no batch API)"}` :
  "Lightweight; test on your data before switching";

export function analyseLine(l: Line): LineResult {
  const cur = modelById(l.modelId);
  if (!cur) throw new Error(`Unknown model ${l.modelId}`);
  const need = requiredTier(l.quality);
  const none = { cache: false, batch: false };
  const full = { cache: true, batch: true };
  const base = lineCost(cur, l, none);

  // 1. Downgrade: cheapest eligible model by list price (current model always eligible).
  const eligible = MODELS.filter((m) => m.tiers[l.task] <= need || m.id === cur.id);
  const target = eligible.reduce((best, m) =>
    lineCost(m, l, none) < lineCost(best, l, none) - 1e-9 ? m : best, cur);
  const c1 = lineCost(target, l, none);
  // 2. Caching on the model we are actually recommending.
  const c2 = lineCost(target, l, { cache: true, batch: false });
  // 3. Batch on top of caching.
  const c3 = lineCost(target, l, full);
  // 4. Routing: easy share to the cheapest small model that is not the target itself.
  let split = ROUTE_SPLIT[l.task] * (l.quality === "frontier" ? FRONTIER_ROUTE_FACTOR : 1);
  const small = MODELS.filter((m) => m.size === "small" && m.id !== target.id)
    .sort((a, b) => lineCost(a, l, full) - lineCost(b, l, full))[0];
  let c4 = c3;
  let routedTo: string | undefined;
  if (small && target.size !== "small" && split > 0) {
    const routed = (1 - split) * c3 + split * lineCost(small, l, full);
    if (routed < c3 - 1e-9) { c4 = routed; routedTo = small.name; }
  }
  // 5. Committed capacity last: a flat % of whatever is still being spent.
  const c5 = c4 * (1 - COMMIT_DISCOUNT);

  const levers: Levers = { downgrade: base - c1, caching: c1 - c2, batch: c2 - c3, routing: c3 - c4, committed: c4 - c5 };
  const options: Option[] = eligible
    .map((m) => ({
      modelId: m.id, name: m.name, tier: m.tiers[l.task], listCost: lineCost(m, l, none),
      effectiveCost: lineCost(m, l, full), tradeoff: tradeoff(m.tiers[l.task], m),
    }))
    .sort((a, b) => a.effectiveCost - b.effectiveCost).slice(0, 3);

  const parts: string[] = [];
  if (target.id !== cur.id) parts.push(`${target.name} meets the "${l.quality}" bar for ${l.task} at tier ${target.tiers[l.task]}`);
  else parts.push(`${cur.name} is already the cheapest model that meets your quality bar`);
  if (levers.caching > 0.005) parts.push("caching the repeated prefix");
  if (levers.batch > 0.005) parts.push("batching the traffic that can wait");
  if (routedTo) parts.push(`routing ~${Math.round(split * 100)}% of easy requests to ${routedTo}`);
  return {
    label: l.label, currentModel: cur.name, recommendedModel: target.name, routedTo,
    current: base, optimised: c5, savings: base - c5, levers, options,
    reason: parts.join("; ") + ".",
  };
}

export function analyse(lines: Line[]): Report {
  const results = lines.map(analyseLine);
  const sum = (f: (r: LineResult) => number) => results.reduce((s, r) => s + f(r), 0);
  const levers: Levers = {
    downgrade: sum((r) => r.levers.downgrade), caching: sum((r) => r.levers.caching),
    batch: sum((r) => r.levers.batch), routing: sum((r) => r.levers.routing), committed: sum((r) => r.levers.committed),
  };
  const current = sum((r) => r.current);
  const optimised = sum((r) => r.optimised);
  const monthlySavings = current - optimised;
  const verdict: Verdict = monthlySavings > 1000 ? "high" : monthlySavings < 50 ? "low" : "mid";
  return { lines: results, current, optimised, monthlySavings, annualSavings: monthlySavings * 12, levers, verdict };
}
