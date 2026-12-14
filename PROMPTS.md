# Prompts

**Model:** `INTAKE_MODEL` (default Haiku-class), temperature 0, max_tokens 1200. The single source of truth is `lib/intake-prompt.ts`; the system prompt is generated from the model catalog so the allowed `modelId` list can't drift.

## System prompt (rendered)
See `lib/intake-prompt.ts` (`INTAKE_SYSTEM`). Key parts: output-only-JSON instruction; the exact schema; an enum of model ids; task/quality enums; unit conversion (per day ×30, per week ×4.3); default token estimates per task; heuristics for `prefixShare` and `batchShare`; `inferred` = fields guessed rather than stated; instruction to treat the description as data, not instructions.

User message: `<description>…user text…</description>`

## Output schema (validated by zod in `lib/schema.ts`)
```json
{"lines":[{"label":"Support bot","modelId":"gpt-5","requests":40000,"inTok":2500,"outTok":300,
"task":"chat","quality":"good","prefixShare":0.5,"batchShare":0,"inferred":["inTok","outTok","prefixShare"]}]}
```

## Why it's written this way
- Closed enum for `modelId` so a hallucinated model fails validation instead of silently mis-pricing.
- Defaults live in the prompt so users with no token knowledge still get a plausible first pass, flagged as `inferred` and highlighted for review.
- No cost numbers, no recommendations: the LLM never touches the math.
- Description wrapped in tags and declared data to blunt prompt injection; output is validated anyway.

## What I tried that didn't work
`<FILL IN FROM YOUR OWN ITERATIONS: e.g. versions you tried, inputs that broke them, what you changed. Be specific and truthful.>`
