import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Results from "@/components/Results";
import LeadForm from "@/components/LeadForm";
import { analyse } from "@/lib/engine";
import { usd } from "@/lib/format";
import { getReport } from "@/lib/store";

type P = { params: Promise<{ id: string }> };
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const lines = await getReport((await params).id);
  if (!lines) return { title: "Report not found" };
  const r = analyse(lines);
  const t = r.verdict === "low" ? "This LLM setup is already efficient" : `This team could save ${usd(r.annualSavings)}/year on LLM costs`;
  return { title: `${t} | TokenTrim`, description: "See the line-by-line breakdown and run your own numbers in a minute.", twitter: { card: "summary_large_image", title: t } };
}

export default async function ReportPage({ params }: P) {
  const { id } = await params;
  const lines = await getReport(id);
  if (!lines) notFound();
  const r = analyse(lines);
  const booking = process.env.NEXT_PUBLIC_BOOKING_URL;
  return (
    <>
      <h1 style={{ maxWidth: "none" }}>{r.verdict === "low" ? "You're already running lean." : `Cut ${usd(r.monthlySavings)} a month.`}</h1>
      {r.verdict === "low" && <p className="sub">We found under {usd(50)}/month of savings, so we won&apos;t invent more. Prices move often; we can tell you when they drop for your stack.</p>}
      <Results report={r} />

      {r.verdict === "high" && (
        <section className="cta" aria-label="Talk to Meterline">
          <h2 style={{ marginTop: 0 }}>Capture the rest with Meterline</h2>
          <p>Routing and committed capacity are where {usd(r.levers.routing + r.levers.committed)}/month of this sits, and they take a gateway and a contract, not a config change. Book 20 minutes and we&apos;ll walk through your numbers.</p>
          <LeadForm reportId={id} kind="call" cta="Book a call" />
          {booking && <p className="small">Or <a href={booking}>pick a time directly</a>.</p>}
        </section>
      )}
      {r.verdict === "low" ? (
        <section className="panel"><h2 style={{ marginTop: 0 }}>Tell me when prices drop for my stack</h2><LeadForm reportId={id} kind="alert" cta="Notify me" /></section>
      ) : (
        <section className="panel"><h2 style={{ marginTop: 0 }}>Save this report</h2><p className="small">We&apos;ll email the link. Your email is never shown on the public page.</p><LeadForm reportId={id} kind="report" cta="Email me this report" /></section>
      )}
      <p><Link className="btn ghost" href="/">Run your own numbers</Link></p>
    </>
  );
}
