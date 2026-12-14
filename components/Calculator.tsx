"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MODELS, QUALITY_LABEL, TASKS, TASK_LABEL, type Provider } from "@/lib/models";
import type { Line } from "@/lib/engine";
import { MAX_INTAKE_CHARS } from "@/lib/intake-prompt";

type Row = Line & { inferred?: string[] };
const KEY = "tokentrim:v1";
const blank = (): Row => ({
  label: "My workload", modelId: "gpt-5", requests: 50000, inTok: 1500, outTok: 300,
  task: "chat", quality: "good", prefixShare: 0.3, batchShare: 0,
});
const providers = [...new Set(MODELS.map((m) => m.provider))] as Provider[];

export default function Calculator() {
  const router = useRouter();
  const [rows, setRows] = useState<Row[]>([blank()]);
  const [text, setText] = useState("");
  const [note, setNote] = useState<{ kind: "ok" | "warn"; text: string } | null>(null);
  const [busy, setBusy] = useState<"" | "ai" | "calc">("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) ?? "null") as { rows?: Row[]; text?: string } | null;
      if (s?.rows?.length) setRows(s.rows);
      if (s?.text) setText(s.text);
    } catch { /* ignore corrupt storage */ }
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) try { localStorage.setItem(KEY, JSON.stringify({ rows, text })); } catch { /* storage full/blocked */ }
  }, [rows, text, ready]);

  const update = (i: number, patch: Partial<Row>) =>
    setRows((rs) => rs.map((r, j) => {
      if (j !== i) return r;
      const touched = Object.keys(patch);
      return { ...r, ...patch, inferred: (r.inferred ?? []).filter((f) => !touched.includes(f)) };
    }));

  async function runIntake() {
    setBusy("ai"); setNote(null);
    try {
      const res = await fetch("/api/intake", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }) });
      const d = (await res.json()) as { ok: boolean; lines?: Row[]; message?: string };
      if (d.ok && d.lines) {
        setRows(d.lines);
        setNote({ kind: "ok", text: "We filled the form from your description. Values marked “guessed” are estimates. Review and edit them before calculating." });
      } else setNote({ kind: "warn", text: d.message ?? "AI intake unavailable. Please use the manual form." });
    } catch { setNote({ kind: "warn", text: "AI intake unavailable. Please use the manual form." }); }
    setBusy("");
  }

  async function calculate() {
    setBusy("calc"); setNote(null);
    const lines = rows.map(({ inferred: _i, ...l }) => l);
    try {
      const res = await fetch("/api/report", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lines }) });
      const d = (await res.json()) as { id?: string; error?: string };
      if (!d.id) throw new Error(d.error);
      router.push(`/r/${d.id}`);
    } catch (e) {
      setNote({ kind: "warn", text: e instanceof Error && e.message ? e.message : "Something went wrong. Check the numbers and try again." });
      setBusy("");
    }
  }

  const guess = (r: Row, f: string) => r.inferred?.includes(f);
  const tag = (r: Row, f: string) => (guess(r, f) ? <span className="tag">guessed</span> : null);
  const cls = (r: Row, f: string) => (guess(r, f) ? "inferred" : undefined);
  const num = (v: string) => Number(v.replace(/[^0-9.]/g, "")) || 0;

  return (
    <section aria-label="Workload">
      <div className="panel">
        <label htmlFor="desc">Describe your workload in your own words (optional)</label>
        <textarea id="desc" value={text} maxLength={MAX_INTAKE_CHARS} onChange={(e) => setText(e.target.value)}
          placeholder="We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets." />
        <div className="row" style={{ marginTop: 10 }}>
          <button className="btn ghost" type="button" disabled={!text.trim() || busy !== ""} onClick={runIntake}>{busy === "ai" ? "Reading…" : "Fill the form from this"}</button>
          <span className="small">AI only fills the form. The savings math is plain code.</span>
        </div>
      </div>
      <div role="status" aria-live="polite">{note && <p className={`msg ${note.kind === "warn" ? "warn" : ""}`}>{note.text}</p>}</div>

      {rows.map((r, i) => (
        <fieldset key={i} className="panel" style={{ border: "1px solid var(--line)" }}>
          <legend className="small">Line {i + 1}</legend>
          <div className="grid">
            <div><label htmlFor={`l${i}`}>Name</label><input id={`l${i}`} value={r.label} maxLength={60} onChange={(e) => update(i, { label: e.target.value })} /></div>
            <div><label htmlFor={`m${i}`}>Current model{tag(r, "modelId")}</label>
              <select id={`m${i}`} className={cls(r, "modelId")} value={r.modelId} onChange={(e) => update(i, { modelId: e.target.value })}>
                {providers.map((p) => <optgroup key={p} label={p}>{MODELS.filter((m) => m.provider === p).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</optgroup>)}
              </select></div>
            <div><label htmlFor={`r${i}`}>Requests / month{tag(r, "requests")}</label><input id={`r${i}`} className={cls(r, "requests")} inputMode="numeric" value={r.requests} onChange={(e) => update(i, { requests: Math.round(num(e.target.value)) })} /></div>
            <div><label htmlFor={`i${i}`}>Avg input tokens{tag(r, "inTok")}</label><input id={`i${i}`} className={cls(r, "inTok")} inputMode="numeric" value={r.inTok} onChange={(e) => update(i, { inTok: Math.round(num(e.target.value)) })} /></div>
            <div><label htmlFor={`o${i}`}>Avg output tokens{tag(r, "outTok")}</label><input id={`o${i}`} className={cls(r, "outTok")} inputMode="numeric" value={r.outTok} onChange={(e) => update(i, { outTok: Math.round(num(e.target.value)) })} /></div>
            <div><label htmlFor={`t${i}`}>Task{tag(r, "task")}</label>
              <select id={`t${i}`} className={cls(r, "task")} value={r.task} onChange={(e) => update(i, { task: e.target.value as Row["task"] })}>{TASKS.map((t) => <option key={t} value={t}>{TASK_LABEL[t]}</option>)}</select></div>
            <div><label htmlFor={`q${i}`}>Quality needed{tag(r, "quality")}</label>
              <select id={`q${i}`} className={cls(r, "quality")} value={r.quality} onChange={(e) => update(i, { quality: e.target.value as Row["quality"] })}>
                {(Object.keys(QUALITY_LABEL) as Row["quality"][]).map((q) => <option key={q} value={q}>{QUALITY_LABEL[q]}</option>)}</select></div>
            <div><label htmlFor={`p${i}`}>Repeated prefix: {Math.round(r.prefixShare * 100)}%{tag(r, "prefixShare")}</label><input id={`p${i}`} type="range" min={0} max={100} value={Math.round(r.prefixShare * 100)} onChange={(e) => update(i, { prefixShare: Number(e.target.value) / 100 })} /></div>
            <div><label htmlFor={`b${i}`}>Can wait 24h: {Math.round(r.batchShare * 100)}%{tag(r, "batchShare")}</label><input id={`b${i}`} type="range" min={0} max={100} value={Math.round(r.batchShare * 100)} onChange={(e) => update(i, { batchShare: Number(e.target.value) / 100 })} /></div>
          </div>
          {rows.length > 1 && <button className="btn ghost" style={{ marginTop: 12 }} type="button" onClick={() => setRows((rs) => rs.filter((_, j) => j !== i))}>Remove line</button>}
        </fieldset>
      ))}
      <div className="row">
        {rows.length < 8 && <button className="btn ghost" type="button" onClick={() => setRows((rs) => [...rs, { ...blank(), label: `Workload ${rs.length + 1}` }])}>Add another line</button>}
        <button className="btn" type="button" disabled={busy !== ""} onClick={calculate}>{busy === "calc" ? "Calculating…" : "Show my savings"}</button>
      </div>
    </section>
  );
}
