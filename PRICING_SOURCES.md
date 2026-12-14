# Pricing sources
All prices are USD per 1M tokens, list price, in `lib/models.ts`.

> **ACTION REQUIRED BEFORE SUBMITTING:** these values were entered from the author's knowledge of mid-2026 pricing, not live-checked. Open each URL, confirm the model list is still current (add newer flagship/mid/small models if released), correct `lib/models.ts`, and replace every `checked` date with the real date you verified.

## OpenAI — https://openai.com/api/pricing/
- gpt-5: in $1.25 / out $10 / cached in $0.125 — checked YYYY-MM-DD
- gpt-5-mini: $0.25 / $2 / cached $0.025 — checked YYYY-MM-DD
- gpt-5-nano: $0.05 / $0.40 / cached $0.005 — checked YYYY-MM-DD
- Batch API: 50% off — checked YYYY-MM-DD

## Anthropic — https://docs.claude.com/en/docs/about-claude/pricing
- claude-opus-4-5: $5 / $25 — checked YYYY-MM-DD
- claude-sonnet-4-5: $3 / $15 — checked YYYY-MM-DD
- claude-haiku-4-5: $1 / $5 — checked YYYY-MM-DD
- Prompt caching: write 1.25× input, read 0.1× input (e.g. Sonnet write $3.75 / read $0.30) — checked YYYY-MM-DD
- Batch: 50% off — checked YYYY-MM-DD

## Google Gemini — https://ai.google.dev/gemini-api/docs/pricing
- gemini-2.5-pro: $1.25 / $10 (≤200k prompt), cache read $0.125 — checked YYYY-MM-DD
- gemini-2.5-flash: $0.30 / $2.50, cache read $0.03 — checked YYYY-MM-DD
- gemini-2.5-flash-lite: $0.10 / $0.40, cache read $0.01 — checked YYYY-MM-DD
- Batch: 50% off — checked YYYY-MM-DD

## Mistral — https://mistral.ai/pricing#api-pricing
- Mistral Large 3: $0.50 / $1.50 — checked YYYY-MM-DD
- Mistral Medium 3: $0.40 / $2 — checked YYYY-MM-DD
- Mistral Small 3.2: $0.10 / $0.30 — checked YYYY-MM-DD
- Batch: 50% off; no prompt caching modelled — checked YYYY-MM-DD

## DeepSeek — https://api-docs.deepseek.com/quick_start/pricing
- deepseek-chat and deepseek-reasoner (V3.2): $0.28 / $0.42, cache hit $0.028 — checked YYYY-MM-DD
- No batch API modelled. DeepSeek exposes two models, so "flagship/mid" map to reasoner/chat and there is no distinct "smallest" (documented deviation).

## Groq (open-weight Llama) — https://groq.com/pricing
- Llama 3.3 70B: $0.59 / $0.79 — checked YYYY-MM-DD
- Llama 4 Scout: $0.11 / $0.34 — checked YYYY-MM-DD
- Llama 3.1 8B: $0.05 / $0.08 — checked YYYY-MM-DD
- Batch: 50% off; no prompt caching modelled — checked YYYY-MM-DD

## Meterline discount
Flat 20% off list price: an assumption given by the assignment brief, not a real price.
