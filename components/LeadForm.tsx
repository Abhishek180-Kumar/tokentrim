"use client";
import { useState } from "react";

type Kind = "report" | "call" | "alert";
export default function LeadForm({ reportId, kind, cta }: { reportId: string; kind: Kind; cta: string }) {
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [err, setErr] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("busy");
    const f = new FormData(e.currentTarget);
    const body = {
      reportId, kind, email: f.get("email"), company: f.get("company") || undefined,
      role: f.get("role") || undefined, spendBand: f.get("spend") || undefined, website: f.get("website") || undefined,
    };
    try {
      const res = await fetch("/api/lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const d = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(d.error);
      setState("done");
    } catch (x) { setErr(x instanceof Error ? x.message : "Try again."); setState("error"); }
  }

  if (state === "done") return <p className="msg" role="status">Done. Check your inbox for the link{kind === "call" ? ", and we&apos;ll reach out to book your call" : ""}.</p>;
  return (
    <form onSubmit={submit}>
      <div className="grid">
        <div><label htmlFor={`e-${kind}`}>Work email</label><input id={`e-${kind}`} name="email" type="email" required autoComplete="email" /></div>
        <div><label htmlFor={`c-${kind}`}>Company (optional)</label><input id={`c-${kind}`} name="company" autoComplete="organization" /></div>
        <div><label htmlFor={`r-${kind}`}>Role (optional)</label><input id={`r-${kind}`} name="role" /></div>
        <div><label htmlFor={`s-${kind}`}>Monthly LLM spend (optional)</label>
          <select id={`s-${kind}`} name="spend" defaultValue=""><option value="">Prefer not to say</option><option>&lt;$500</option><option>$500–5k</option><option>$5k–25k</option><option>$25k+</option></select></div>
      </div>
      <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <div className="row" style={{ marginTop: 12 }}>
        <button className="btn" disabled={state === "busy"}>{state === "busy" ? "Sending…" : cta}</button>
        {state === "error" && <span role="alert" className="small" style={{ color: "var(--red)" }}>{err}</span>}
      </div>
    </form>
  );
}
