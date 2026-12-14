# TokenTrim

TokenTrim is a free web app that turns a plain-English description of your LLM workload into a line-by-line cost breakdown: what you spend now, which cheaper model fits, which pricing levers (caching, batch, routing) you are missing, and what it adds up to per year. It is built for engineers and founders whose LLM bill is growing, and it is a lead-generation asset for Meterline (a fictional company selling discounted committed API capacity).

**Live app:** `<ADD DEPLOYED URL>`  ·  **Demo video:** `<ADD VIDEO LINK>`

## Screenshots
`<ADD 3+ SCREENSHOTS: home/intake, results page, share preview (OG image)>`
Example: `![Results](docs/results.png)`

## Quick start
```bash
npm install
cp .env.example .env.local   # fill what you have; everything degrades gracefully
npm run dev                  # http://localhost:3000
npm run lint && npm run typecheck && npm test
```
Deploy: import the repo into Vercel, set the env vars below, run `supabase/schema.sql` in your Supabase project.

| Variable | Purpose | If missing |
|---|---|---|
| `ANTHROPIC_API_KEY` | Plain-English intake (server only) | AI intake disabled, manual form works |
| `INTAKE_MODEL` | Intake model id (default `claude-haiku-5-5`) | default |
| `DAILY_LLM_CAP_USD` | App-level daily spend guard (default 2) | default |
| `SUPABASE_URL`, `SUPABASE_SERVICE_KEY` | Reports + leads storage | in-memory store (dev only; data lost on restart) |
| `RESEND_API_KEY`, `RESEND_FROM` | Transactional email | emails skipped, lead still saved |
| `NEXT_PUBLIC_SITE_URL` | Absolute URLs for share previews | localhost |
| `NEXT_PUBLIC_BOOKING_URL` | "Book a call" link | link hidden |

## Decisions
1. **LLM only at the door.** AI fills the form; the form is shown for review; all math is deterministic TypeScript. Trust and testability beat cleverness.
2. **Levers applied sequentially** (downgrade → cache → batch → route → commit), each measured on the output of the previous one, so savings sum exactly and never double-count.
3. **Report is recomputed from stored inputs**, not stored outputs. Prices can change, and the client is never trusted for numbers.
4. **In-memory rate limiter + provider-side hard cap** instead of Redis. Zero extra infra for a free tool; the real $ ceiling is the spend limit on the API key (see ARCHITECTURE.md).
5. **No chart library.** The lever chart is CSS bars with text values: smaller bundle, accessible, fast on mobile.

See ARCHITECTURE.md, PRICING_SOURCES.md, MODEL_TIERS.md, PROMPTS.md, TESTS.md and the entrepreneurial docs.
