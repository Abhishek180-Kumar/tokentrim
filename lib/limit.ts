/**
 * In-memory limiter + daily spend guard. Per-instance on serverless, so the REAL hard cap is the
 * provider-side spend limit set on the LLM key (see ARCHITECTURE.md). This is the fast first line.
 */
const hits = new Map<string, number[]>();

export function rateLimit(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const arr = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (arr.length >= max) { hits.set(key, arr); return false; }
  arr.push(now); hits.set(key, arr);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < windowMs)) hits.delete(k);
  return true;
}

export const clientIp = (req: Request) =>
  req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";

let day = ""; let spent = 0;
const today = () => new Date().toISOString().slice(0, 10);
export const dailyCap = () => Number(process.env.DAILY_LLM_CAP_USD ?? 2);
/** Reserve worst-case cost before calling the LLM; returns false if the cap would be exceeded. */
export function reserveSpend(usd: number): boolean {
  if (day !== today()) { day = today(); spent = 0; }
  if (spent + usd > dailyCap()) return false;
  spent += usd; return true;
}
export function adjustSpend(delta: number) { spent = Math.max(0, spent + delta); }
export const _resetSpend = () => { day = ""; spent = 0; };
