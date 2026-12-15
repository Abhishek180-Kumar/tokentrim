# Build Log

## Assumptions
- AI intake uses a Haiku-class Anthropic model through a server route, with a manual-form fallback.
- Supabase is used for storage, Resend for email, Vercel for hosting.
- Model prices and tier placements were entered from memory and must be re-verified against the official pages before submission.
- Routing split percentages are my own assumptions, documented in ARCHITECTURE.md.
- DeepSeek exposes only two models, so it has no distinct smallest model.

## Day 1 — 2026-12-11
**Hours worked:** 0.5
**Shipped today:** Received the assignment and read the brief and the deliverables list. No code written.
**Learned:** The evaluation weights entrepreneurial files and honest documentation heavily, not only code.
**Stuck on:** Nothing.
**Tomorrow:** Confirm participation and plan the architecture.

## Day 2 — 2026-12-12
**Hours worked:** 0.25
**Shipped today:** Confirmed to the Credex team that I would submit before the deadline. No code written.
**Learned:** Nothing new.
**Stuck on:** Other commitments.
**Tomorrow:** Start the project setup.

## Day 3 — 2026-12-13
**Hours worked:** 0
**Shipped today:** No work done on this day because of other commitments.
**Learned:** Nothing new.
**Stuck on:** Time.
**Tomorrow:** Set up the project and repository.

## Day 4 — 2026-12-14
**Hours worked:** 4
**Shipped today:** Generated the initial project scaffold with an AI coding tool and verified it myself: installed dependencies, ran the 14 automated tests locally and started the dev server. Created the public GitHub repository, pushed the commits and confirmed that the CI run is green.
**Learned:** A project placed one folder too deep breaks both npm and git paths. I fixed it by moving the files up one level, recreating the git history and checking with ls -a before running commands.
**Stuck on:** The nested folder mistake, and the build log edit not being detected by git.
**Tomorrow:** Create the Supabase, Anthropic and Resend accounts, test the intake and lead form locally, deploy to Vercel and contact people for customer conversations.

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
