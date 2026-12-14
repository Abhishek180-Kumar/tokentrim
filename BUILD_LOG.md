# Build Log

## Assumptions
- AI intake uses a Haiku-class Anthropic model through a server route, with a manual-form fallback.
- Supabase is used for storage, Resend for email, Vercel for hosting.
- Model prices and tier placements were entered from memory and must be re-verified against the official pages before submission.
- Routing split percentages are my own assumptions, documented in ARCHITECTURE.md.
- DeepSeek exposes only two models, so it has no distinct "smallest" model.

## Day 1 — 2026-12-11
**Hours worked:** [your real figure, for example 0.5]
**Shipped today:** [For example: received the assignment and read the brief. No code written.]
**Learned:** [Something real, or "Understood the deliverables and the evaluation rubric."]
**Stuck on:** [Real answer, or "Nothing."]
**Tomorrow:** [What you planned, or "Plan the architecture."]

## Day 2 — 2026-12-12
**Hours worked:** [0 if you did no work]
**Shipped today:** [For example: confirmed participation with the Credex team. No code.]
**Learned:** [Real answer or "Nothing new."]
**Stuck on:** [Real reason, for example other commitments.]
**Tomorrow:** [Real plan.]

## Day 3 — 2026-12-13
**Hours worked:** [0 if you did no work]
**Shipped today:** [Real answer.]
**Learned:** [Real answer.]
**Stuck on:** [Real reason.]
**Tomorrow:** [Real plan.]

## Day 4 — 2026-12-14
**Hours worked:** [your real figure]
**Shipped today:** Generated the initial project scaffold with an AI coding tool (Claude) and then verified it myself: installed dependencies, ran the 14 automated tests locally, and started the dev server. Created the public GitHub repository and pushed four commits covering the project setup, the cost engine, the app pages and the documentation.
**Learned:** A project placed one folder too deep breaks both npm and git paths. I fixed it by moving the files up one level, recreating the git history, and checking with `ls -a` before running commands. I also learned that Git only records changes after the file is saved in the correct folder.
**Stuck on:** The nested folder mistake, and confusion about why the build log edit was not detected by git.
**Tomorrow:** Create the Supabase, Anthropic and Resend accounts, test the AI intake and lead form locally, deploy to Vercel, and contact people for customer conversations.

## Day 5 — 2026-12-15
**Hours worked:** X
**Shipped today:** ...
**Learned:** ...
**Stuck on:** ...
**Tomorrow:** ...

## Day 6 — 2026-12-16
**Hours worked:** X
**Shipped today:** ...
**Learned:** ...
**Stuck on:** ...
**Tomorrow:** ...