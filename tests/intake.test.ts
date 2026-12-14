import { describe, expect, it } from "vitest";
import { parseIntake } from "@/lib/schema";

const line = {
  label: "Support bot", modelId: "gpt-5", requests: 40000, inTok: 2500, outTok: 300, task: "chat",
  quality: "good", prefixShare: 0.5, batchShare: 0, inferred: ["inTok", "outTok"],
};

describe("intake validation", () => {
  it("accepts valid JSON, even wrapped in code fences", () => {
    const r = parseIntake("```json\n" + JSON.stringify({ lines: [line] }) + "\n```");
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.lines[0].inferred).toEqual(["inTok", "outTok"]);
  });

  it("rejects a model id that isn't in the catalog", () => {
    expect(parseIntake(JSON.stringify({ lines: [{ ...line, modelId: "gpt-4-turbo-ultra" }] })).ok).toBe(false);
  });

  it("rejects out-of-range numbers and bad enums", () => {
    expect(parseIntake(JSON.stringify({ lines: [{ ...line, prefixShare: 1.7 }] })).ok).toBe(false);
    expect(parseIntake(JSON.stringify({ lines: [{ ...line, requests: -5 }] })).ok).toBe(false);
    expect(parseIntake(JSON.stringify({ lines: [{ ...line, task: "poetry" }] })).ok).toBe(false);
  });

  it("rejects non-JSON text and empty line lists without throwing", () => {
    expect(parseIntake("Sorry, I can't help with that.").ok).toBe(false);
    expect(parseIntake("{not json}").ok).toBe(false);
    expect(parseIntake(JSON.stringify({ lines: [] })).ok).toBe(false);
  });
});
