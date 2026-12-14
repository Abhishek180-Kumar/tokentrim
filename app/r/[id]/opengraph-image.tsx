import { ImageResponse } from "next/og";
import { analyse } from "@/lib/engine";
import { usd } from "@/lib/format";
import { getReport } from "@/lib/store";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "LLM cost savings report";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const lines = await getReport((await params).id);
  const r = lines ? analyse(lines) : null;
  const low = !r || r.verdict === "low";
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#0e1612", color: "#e8f0ec", padding: 64, fontFamily: "sans-serif" }}>
        <div style={{ fontSize: 34, fontWeight: 800 }}>TokenTrim</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 34, color: "#9db1a7" }}>{low ? "This LLM setup is" : "Potential LLM savings per year"}</div>
          <div style={{ fontSize: low ? 120 : 170, fontWeight: 800, color: "#5fd3a4", lineHeight: 1.05 }}>{low ? "already lean" : usd(r!.annualSavings)}</div>
          {r && !low && <div style={{ fontSize: 34, color: "#9db1a7" }}>{`${usd(r.current)}/mo today → ${usd(r.optimised)}/mo`}</div>}
        </div>
        <div style={{ fontSize: 28, color: "#9db1a7" }}>Run your own numbers in a minute. Free, no login.</div>
      </div>
    ),
    size,
  );
}
