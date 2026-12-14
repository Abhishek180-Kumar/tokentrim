# Tests
Run all: `npm test` (Vitest). CI also runs `npm run lint` and `npm run typecheck`.

| File | Test | Covers |
|---|---|---|
| tests/engine.test.ts | computes current monthly cost… | Baseline cost from per-token prices ($3.25 worked example) |
| tests/engine.test.ts | never recommends a model below the required tier… | "Must stay frontier" only yields tier-1 options |
| tests/engine.test.ts | levers sum exactly to total savings | **No double counting**: lever sum == current − optimised |
| tests/engine.test.ts | applies caching to the recommended model… | Caching measured on the new model, smaller than on the replaced one |
| tests/engine.test.ts | zero batch saving when nothing can wait | Batch math edge case |
| tests/engine.test.ts | zero caching saving without cache pricing | Provider capability handling |
| tests/engine.test.ts | flags an already-efficient setup as low… | Honest "no savings", no negative levers |
| tests/engine.test.ts | marks large inefficient workloads as high… | Verdict thresholds, annual = 12 × monthly |
| tests/intake.test.ts | accepts valid JSON, even in code fences | LLM output parsing + schema |
| tests/intake.test.ts | rejects unknown model id | Catalog enum validation |
| tests/intake.test.ts | rejects out-of-range numbers / bad enums | Range validation |
| tests/intake.test.ts | rejects non-JSON and empty lists without throwing | Failure → fallback path |
| tests/limit.test.ts | rate limits per key | Abuse protection |
| tests/limit.test.ts | refuses calls once daily cap exceeded | Spend cap |
