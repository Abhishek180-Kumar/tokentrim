import { type Report } from "@/lib/engine";
import { usd } from "@/lib/format";

const LEVERS: { key: keyof Report["levers"]; name: string }[] = [
  { key: "downgrade", name: "Model downgrade" }, { key: "caching", name: "Prompt caching" },
  { key: "batch", name: "Batch API" }, { key: "routing", name: "Routing" }, { key: "committed", name: "Committed (20%)" },
];

export default function Results({ report }: { report: Report }) {
  const max = Math.max(...LEVERS.map((l) => report.levers[l.key]), 0.01);
  return (
    <div className="receipt">
      <div className="big">
        <div className="cur"><div className="v num">{usd(report.current)}</div><div className="k">you spend today / month</div></div>
        <div><div className="v num">{usd(report.optimised)}</div><div className="k">optimised / month</div></div>
        <div className="save"><div className="v num">{usd(report.annualSavings)}</div><div className="k">saved per year ({usd(report.monthlySavings)}/month)</div></div>
      </div>

      <h2>Where the savings come from</h2>
      <p className="small">Applied in this order so nothing is counted twice: downgrade, then caching and batch on the model we recommend, then routing, then Meterline&apos;s flat 20% on what remains.</p>
      {LEVERS.map((l) => (
        <div className="bar" key={l.key}>
          <span>{l.name}</span>
          <span aria-hidden="true"><i style={{ width: `${Math.max(0, (report.levers[l.key] / max) * 100)}%` }} /></span>
          <span className="num">{usd(report.levers[l.key])}</span>
        </div>
      ))}

      <h2>Line by line</h2>
      {report.lines.map((l, i) => (
        <div className="panel" key={i}>
          <strong>{l.label}</strong>
          <p className="num" style={{ margin: "6px 0" }}>
            {l.currentModel} {usd(l.current)} → {l.recommendedModel}{l.routedTo ? ` + ${l.routedTo}` : ""} {usd(l.optimised)}/mo · saves {usd(l.savings)}
          </p>
          <p className="small" style={{ margin: "0 0 10px" }}>{l.reason}</p>
          <div style={{ overflowX: "auto" }}>
            <table>
              <caption className="small" style={{ textAlign: "left" }}>Top three options (cost with caching and batch applied)</caption>
              <thead><tr><th>Model</th><th>Tier</th><th>Monthly</th><th>Trade-off</th></tr></thead>
              <tbody>{l.options.map((o) => (
                <tr key={o.modelId}><td>{o.name}</td><td>{o.tier}</td><td className="num">{usd(o.effectiveCost)}</td><td>{o.tradeoff}</td></tr>
              ))}</tbody>
            </table>
          </div>
        </div>
      ))}
      <p className="small">Assumptions: list prices, 90% cache hit rate on the repeated prefix, 50% batch discount, router split by task, Meterline 20% off. Quality tiers are judgment calls backed by public benchmarks; test on your own data before switching.</p>
    </div>
  );
}
