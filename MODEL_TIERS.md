# Model tiers
Tier 1 = frontier-grade for the task, Tier 2 = near-frontier (good enough for most production use), Tier 3 = lightweight. Encoded in `lib/models.ts`. Eligibility: "must stay frontier" → tier 1; "good enough" → tier ≤2; "cheapest that works" → tier ≤3.

## Sources used for placements
- General chat / reasoning: LMArena text leaderboard https://lmarena.ai/leaderboard ; Artificial Analysis https://artificialanalysis.ai/leaderboards/models
- Code & agentic: SWE-bench https://www.swebench.com ; LiveBench https://livebench.ai
- Provider model guidance: https://platform.openai.com/docs/models · https://docs.claude.com/en/docs/about-claude/models · https://ai.google.dev/gemini-api/docs/models · https://docs.mistral.ai/getting-started/models · https://api-docs.deepseek.com · https://console.groq.com/docs/models

## Placement rules
| Class | chat | classification/extraction | summarisation | code | RAG/Q&A | agentic |
|---|---|---|---|---|---|---|
| Flagship | 1 | 1 | 1 | 1 | 1 | 1 |
| Mid (mini / Haiku / Flash / Medium / Scout) | 2 | 1 | 2 | 2 | 2 | 2 |
| Small (nano / Flash-Lite / Small / 8B) | 3 | 2 | 3 | 3 | 3 | 3 |

Exceptions: Claude Sonnet 4.5 is tier 1 across tasks (near-flagship on SWE-bench-style and agentic leaderboards); Mistral Large, Mistral Medium, DeepSeek chat and Llama 3.3 70B are tier 2 for chat/summarisation/RAG and tier 3 for agentic; DeepSeek reasoner is tier 1 for code; Llama 4 Scout is tier 3 for chat.

## Where I used judgment
- Classification/extraction is a narrow task: mid-size models are placed at tier 1 because leaderboards rarely separate them from flagships here. **Validate on your own labelled data.**
- Agentic tiers are conservative: long-horizon tool use degrades fastest in smaller models.
- Leaderboards move monthly. `<ADD for each row the exact leaderboard page/date you checked and any placement you changed after reading it.>`
