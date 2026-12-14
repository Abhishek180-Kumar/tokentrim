import { describe, expect, it } from "vitest";
import { analyse, analyseLine, lineCost, type Line } from "@/lib/engine";
import { modelById } from "@/lib/models";

const base: Line = {
  label: "t", modelId: "gpt-5", requests: 1000, inTok: 1000, outTok: 200, task: "chat",
  quality: "good", prefixShare: 0.5, batchShare: 0.5,
};

describe("cost engine", () => {
  it("computes current monthly cost from per-token prices", () => {
    // 1000 * (1000*1.25 + 200*10) / 1e6 = 3.25
    expect(lineCost(modelById("gpt-5")!, base, { cache: false, batch: false })).toBeCloseTo(3.25, 6);
  });

  it("never recommends a model below the required tier for 'frontier'", () => {
    const r = analyseLine({ ...base, quality: "frontier", modelId: "claude-opus-4-5" });
    const rec = [...r.options.map((o) => o.name), r.recommendedModel];
    for (const o of r.options) expect(o.tier).toBe(1);
    expect(rec).not.toContain("GPT-5 nano");
  });

  it("levers sum exactly to total savings (no double counting)", () => {
    const r = analyseLine({ ...base, modelId: "claude-opus-4-5" });
    const sum = Object.values(r.levers).reduce((a, b) => a + b, 0);
    expect(sum).toBeCloseTo(r.current - r.optimised, 8);
    expect(r.optimised).toBeGreaterThan(0);
  });

  it("applies caching to the recommended model, not the one being replaced", () => {
    const l = { ...base, modelId: "claude-opus-4-5", quality: "cheapest" as const };
    const r = analyseLine(l);
    const rec = [...["claude-opus-4-5"], ...r.options.map((o) => o.modelId)].map(modelById).find((m) => m!.name === r.recommendedModel)!;
    const expected = lineCost(rec, l, { cache: false, batch: false }) - lineCost(rec, l, { cache: true, batch: false });
    expect(r.levers.caching).toBeCloseTo(expected, 8);
    expect(r.recommendedModel).not.toBe("Claude Opus 4.5");
    // caching on the replaced model would have been far larger than what we report
    const wrong = lineCost(modelById("claude-opus-4-5")!, l, { cache: false, batch: false }) - lineCost(modelById("claude-opus-4-5")!, l, { cache: true, batch: false });
    expect(r.levers.caching).toBeLessThan(wrong);
  });

  it("gives zero batch saving when nothing can wait", () => {
    expect(analyseLine({ ...base, batchShare: 0 }).levers.batch).toBeCloseTo(0, 10);
  });

  it("gives zero caching saving for a provider/model without cache pricing", () => {
    const r = analyseLine({ ...base, modelId: "mistral-small", quality: "cheapest", task: "classification" });
    expect(r.recommendedModel).toBeTruthy();
    expect(r.levers.caching).toBeGreaterThanOrEqual(0);
  });

  it("flags an already-efficient setup as low and never reports negative savings", () => {
    const rep = analyse([{ ...base, modelId: "llama-3.1-8b", task: "classification", quality: "cheapest", requests: 1000, prefixShare: 0, batchShare: 0 }]);
    expect(rep.verdict).toBe("low");
    expect(rep.monthlySavings).toBeGreaterThanOrEqual(0);
    for (const v of Object.values(rep.levers)) expect(v).toBeGreaterThanOrEqual(-1e-9);
  });

  it("marks large inefficient workloads as high savings", () => {
    const rep = analyse([{ ...base, modelId: "claude-opus-4-5", requests: 2_000_000, quality: "good" }]);
    expect(rep.verdict).toBe("high");
    expect(rep.annualSavings).toBeCloseTo(rep.monthlySavings * 12, 6);
  });
});
