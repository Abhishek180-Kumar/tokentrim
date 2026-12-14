# Metrics

**North Star: qualified calls booked per week** (calls from reports with ≥$1k/month projected savings). A calculator used a few times a year makes daily/weekly active users meaningless, and raw reports reward vanity traffic. A qualified call is the closest measurable event to Meterline revenue and also requires the tool to be trusted.

**Three input metrics**
1. **Report completion rate** (visitors who start the form → report created). Measures whether intake and the form are easy; the main place visitors drop.
2. **High-savings report share** (reports with >$1k/month savings ÷ all reports). Measures audience quality and whether the channels reach real spenders.
3. **Share rate and share-driven visits** (reports whose public URL gets ≥1 visit from outside the creator ÷ reports; new reports started from a shared link). Measures the growth loop.
Supporting: report→email rate, email→call rate, AI-intake success rate (valid JSON ÷ attempts), LLM spend per report.

**Instrument first** (privacy-friendly events, no prompt text): `form_started`, `intake_used`, `intake_failed`, `report_created`, `report_viewed` (with `is_creator` flag), `lead_submitted` (kind), `call_cta_clicked`, `share_clicked`. Add UTM source on the first event so every report carries its channel. Log LLM tokens/cost per intake call.

**What would change direction**
- Report completion <10% after two weeks of iteration: stop promoting, fix the intake and form.
- High-savings share <8%: the audience is hobbyists, so shift channels to engineering-lead communities or add a "spend over $5k" prompt in copy.
- Share rate <3% by week 4: the loop is not working; redesign the report page and share prompt before more distribution.
- LLM cost per report above $0.02, or call→close under 10% across 30 calls: revisit intake model choice or the whole lead-gen premise.
