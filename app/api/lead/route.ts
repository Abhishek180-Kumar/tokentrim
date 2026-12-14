import { NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/limit";
import { leadSchema } from "@/lib/schema";
import { getReport, saveLead } from "@/lib/store";
import { siteUrl } from "@/lib/format";

export async function POST(req: Request) {
  if (!rateLimit(`lead:${clientIp(req)}`, 5, 60 * 60_000)) return NextResponse.json({ error: "Too many submissions. Try again later." }, { status: 429 });
  const parsed = leadSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 });
  const { website, ...lead } = parsed.data;
  if (website) return NextResponse.json({ ok: true }); // honeypot tripped: pretend success
  if (!(await getReport(lead.reportId))) return NextResponse.json({ error: "Report not found." }, { status: 404 });
  try { await saveLead(lead); } catch { return NextResponse.json({ error: "Could not save. Try again." }, { status: 500 }); }

  if (process.env.RESEND_API_KEY) {
    const link = `${siteUrl()}/r/${lead.reportId}`;
    await fetch("https://api.resend.com/emails", {
      method: "POST", signal: AbortSignal.timeout(8000),
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.RESEND_FROM, to: lead.email,
        subject: lead.kind === "alert" ? "You're on the TokenTrim price-drop list" : "Your TokenTrim savings report",
        text: `Your report is saved here:\n${link}\n\nPrices and assumptions are documented in the report. Reply to this email with any questions.`,
      }),
    }).catch(() => undefined); // email failure must not lose the lead
  }
  return NextResponse.json({ ok: true });
}
