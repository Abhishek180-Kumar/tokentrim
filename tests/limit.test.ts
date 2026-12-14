import { beforeEach, describe, expect, it } from "vitest";
import { _resetSpend, rateLimit, reserveSpend } from "@/lib/limit";

describe("abuse protection", () => {
  beforeEach(() => { _resetSpend(); process.env.DAILY_LLM_CAP_USD = "0.03"; });
  it("rate limits per key", () => {
    expect([1, 2, 3, 4].map(() => rateLimit("k-test", 3, 60_000))).toEqual([true, true, true, false]);
  });
  it("refuses LLM calls once the daily cap would be exceeded", () => {
    expect([1, 2, 3, 4].map(() => reserveSpend(0.01))).toEqual([true, true, true, false]);
  });
});
