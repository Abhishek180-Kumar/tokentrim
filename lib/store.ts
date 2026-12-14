import { randomBytes } from "node:crypto";
import type { Line } from "./engine";

type G = typeof globalThis & { __reports?: Map<string, Line[]>; __leads?: unknown[] };
const g = globalThis as G;
g.__reports ??= new Map(); g.__leads ??= [];

const url = () => process.env.SUPABASE_URL;
const headers = () => ({
  apikey: process.env.SUPABASE_SERVICE_KEY ?? "", Authorization: `Bearer ${process.env.SUPABASE_SERVICE_KEY ?? ""}`,
  "Content-Type": "application/json", Prefer: "return=minimal",
});

export async function saveReport(lines: Line[]): Promise<string> {
  const id = randomBytes(6).toString("base64url");
  if (url()) {
    const r = await fetch(`${url()}/rest/v1/reports`, { method: "POST", headers: headers(), body: JSON.stringify({ id, lines }) });
    if (!r.ok) throw new Error(`store ${r.status}`);
  } else g.__reports!.set(id, lines);
  return id;
}

export async function getReport(id: string): Promise<Line[] | null> {
  if (!/^[\w-]{4,32}$/.test(id)) return null;
  if (url()) {
    const r = await fetch(`${url()}/rest/v1/reports?id=eq.${id}&select=lines`, { headers: headers(), cache: "no-store" });
    if (!r.ok) return null;
    const rows = (await r.json()) as { lines: Line[] }[];
    return rows[0]?.lines ?? null;
  }
  return g.__reports!.get(id) ?? null;
}

export interface Lead { reportId: string; kind: string; email: string; company?: string; role?: string; spendBand?: string }
export async function saveLead(l: Lead): Promise<void> {
  if (url()) {
    const r = await fetch(`${url()}/rest/v1/leads`, {
      method: "POST", headers: headers(),
      body: JSON.stringify({ report_id: l.reportId, kind: l.kind, email: l.email, company: l.company, role: l.role, spend_band: l.spendBand }),
    });
    if (!r.ok) throw new Error(`store ${r.status}`);
  } else g.__leads!.push(l);
}
