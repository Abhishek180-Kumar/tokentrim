import { NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/limit";
import { linesSchema } from "@/lib/schema";
import { saveReport } from "@/lib/store";
import type { Line } from "@/lib/engine";

export async function POST(req: Request) {
  if (!rateLimit(`report:${clientIp(req)}`, 30, 60 * 60_000)) return NextResponse.json({ error: "Too many reports. Try again later." }, { status: 429 });
  const body = (await req.json().catch(() => null)) as { lines?: unknown } | null;
  const parsed = linesSchema.safeParse(body?.lines);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  try {
    const id = await saveReport(parsed.data as Line[]);
    return NextResponse.json({ id });
  } catch {
    return NextResponse.json({ error: "Could not save the report. Try again." }, { status: 500 });
  }
}
