# Architecture

```mermaid
flowchart LR
  U[Visitor] -->|text| I[/api/intake/]
  I -->|rate limit + length cap + spend reserve| L[(LLM: Haiku-class)]
  L -->|JSON| V[zod validation]
  V -->|valid| F[Editable form, inferred values flagged]
  V -->|invalid / timeout / cap hit| M[Manual form + message]
  F --> R[/api/report/]
  M --> R
  R -->|zod-validate inputs| S[(Supabase: reports)]
  S --> P[/r/:id server page/]
  P --> E[Pure cost engine]
  P --> O[/r/:id/opengraph-image/]
  P --> LF[Lead form] --> LD[/api/lead/] --> S2[(Supabase: leads)] --> EM[Resend email]
```

## Data flow
1. Visitor types a description (max 1,500 chars). `/api/intake` checks IP rate limit (8/h), length, and reserves worst-case spend against a daily cap.
2. The LLM returns JSON; `parseIntake` extracts and validates it with zod (model id must exist in the catalog, numbers range-checked). Any failure returns `fallback: true` and the UI shows a clear message and the manual form.
3. The user reviews/edits the form (guessed fields highlighted; editing a field clears its flag). Form state persists in `localStorage`.
4. `/api/report` re-validates and stores **inputs only**. The report page and OG image call the same pure `analyse()`.
5. Email/company live only in `leads`; the public page and OG image never read them.

## Why this stack
Next.js (App Router) + TypeScript: server components render the shareable report and OG meta with no client JS, route handlers keep the API key server-side, `next/og` generates the share image, one deploy target. Plain CSS and no UI/chart libraries keep first-load JS at ~107 kB. Supabase via REST `fetch` avoids an SDK dependency.

## Cost engine order (and why)
1. **Downgrade** first: it decides which model everything else is measured on.
2. **Caching** on the recommended model (savings on a replaced model are not real).
3. **Batch** on the share that can wait, on top of cached cost.
4. **Routing** of an assumed easy share to the cheapest small model (chat 40%, RAG 35%, summarisation 30%, code 20%, agentic 10%, classification 0; halved for "must stay frontier"). Splits are conservative assumptions, not measurements.
5. **Committed capacity** last: a flat 20% off what's left.
Assumptions: 90% cache hit rate on the prefix, 50% batch discount, caching and batch stack multiplicatively.

## Bounding LLM cost and latency
Haiku-class model, `max_tokens` 1,200, temperature 0, 12 s timeout, 1,500-char input, 8 calls/IP/hour, app-level daily cap (default $2, reserved before each call, trued-up after). **When the cap is hit** the endpoint returns a fallback message and the manual form keeps working. Because serverless instances don't share memory, the app-level cap is per instance: set a monthly/daily spend limit on the API key's workspace in the provider console, which is the true $5/day ceiling.

## At 10,000 reports/day
Move rate limiting and the spend counter to Redis (Upstash) with atomic INCR; add an intake result cache keyed by normalised text hash; cache `analyse()` output per report id; render OG images once and store in object storage/CDN; add a queue for email sends; index `leads(email)` and `reports(created_at)`; add bot protection (Turnstile) on the lead form.
