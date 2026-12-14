import { NextResponse } from "next/server";
import { INTAKE_SYSTEM, MAX_INTAKE_CHARS } from "@/lib/intake-prompt";
import { adjustSpend, clientIp, rateLimit, reserveSpend } from "@/lib/limit";
import { parseIntake } from "@/lib/schema";

export const maxDuration = 20;
const RESERVE_USD = 0.01; // worst case for one call at MAX_INTAKE_CHARS with Haiku-class pricing
const fallback = (message: string, status = 200) => NextResponse.json({ ok: false, fallback: true, message }, { status });

export async function POST(req: Request) {
  if (!process.env.ANTHROPIC_API_KEY) return fallback("AI intake is turned off. Use the manual form below.");
  if (!rateLimit(`intake:${clientIp(req)}`, 8, 60 * 60_000)) return fallback("Too many AI requests from your network this hour. Use the manual form.", 429);

  let text = "";
  try { text = String(((await req.json()) as { text?: unknown }).text ?? "").trim(); } catch { /* handled below */ }
  if (!text) return fallback("Describe your workload first.", 400);
  if (text.length > MAX_INTAKE_CHARS) return fallback(`Description is too long (max ${MAX_INTAKE_CHARS} characters). Shorten it or use the manual form.`, 400);
  if (!reserveSpend(RESERVE_USD)) return fallback("AI intake hit today's free quota. The manual form still works.", 503);

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      signal: AbortSignal.timeout(12_000),
      headers: { "x-api-key": process.env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({
        model: process.env.INTAKE_MODEL ?? "claude-haiku-5-5", max_tokens: 1200, temperature: 0,
        system: INTAKE_SYSTEM, messages: [{ role: "user", content: `<description>\n${text}\n</description>` }],
      }),
    });
    if (!res.ok) throw new Error(`upstream ${res.status}`);
    const data = (await res.json()) as { content?: { type: string; text?: string }[]; usage?: { input_tokens: number; output_tokens: number } };
    // true up the reservation with actual usage (Haiku-class rates, conservative)
    if (data.usage) adjustSpend((data.usage.input_tokens * 1 + data.usage.output_tokens * 5) / 1e6 - RESERVE_USD);
    const raw = data.content?.find((c) => c.type === "text")?.text ?? "";
    const parsed = parseIntake(raw);
    if (!parsed.ok) return fallback("The AI returned something we couldn't validate. Please fill the form manually.");
    return NextResponse.json({ ok: true, lines: parsed.lines });
  } catch {
    return fallback("AI intake failed or timed out. Please fill the form manually.");
  }
}
