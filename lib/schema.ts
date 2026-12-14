import { z } from "zod";
import { MODEL_IDS, TASKS } from "./models";

export const lineSchema = z.object({
  label: z.string().trim().min(1).max(60),
  modelId: z.enum(MODEL_IDS),
  requests: z.number().int().min(1).max(10_000_000_000),
  inTok: z.number().int().min(1).max(2_000_000),
  outTok: z.number().int().min(1).max(200_000),
  task: z.enum(TASKS as [string, ...string[]]),
  quality: z.enum(["frontier", "good", "cheapest"]),
  prefixShare: z.number().min(0).max(1),
  batchShare: z.number().min(0).max(1),
});
export const linesSchema = z.array(lineSchema).min(1).max(8);

export const intakeLineSchema = lineSchema.extend({ inferred: z.array(z.string()).default([]) });
export const intakeSchema = z.object({ lines: z.array(intakeLineSchema).min(1).max(8) });
export type IntakeLine = z.infer<typeof intakeLineSchema>;

/** Parse raw LLM text into validated lines. Never throws. */
export function parseIntake(raw: string): { ok: true; lines: IntakeLine[] } | { ok: false; error: string } {
  const s = raw.indexOf("{"), e = raw.lastIndexOf("}");
  if (s < 0 || e <= s) return { ok: false, error: "no JSON object found" };
  let json: unknown;
  try { json = JSON.parse(raw.slice(s, e + 1)); } catch { return { ok: false, error: "invalid JSON" }; }
  const r = intakeSchema.safeParse(json);
  return r.success ? { ok: true, lines: r.data.lines } : { ok: false, error: r.error.issues[0]?.message ?? "schema mismatch" };
}

export const leadSchema = z.object({
  reportId: z.string().min(4).max(32),
  kind: z.enum(["report", "call", "alert"]),
  email: z.string().trim().email().max(254),
  company: z.string().trim().max(100).optional(),
  role: z.string().trim().max(100).optional(),
  spendBand: z.string().trim().max(40).optional(),
  website: z.string().max(0).optional(), // honeypot: must stay empty
});
