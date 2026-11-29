# Lead magnet — The 2-Minute Systems Audit

**Status:** Built and wired.
**Live page:** `https://sys.gabochie.com/free-audit`
**Home capture:** `POST /api/lead` with source `interactive-audit-basic`
**Playbook capture:** `POST /api/lead` with source `interactive-audit-full`
**Endpoint:** Brevo contact + `lead_magnet_request`; full unlock also fires `full_audit_request`.

## Why this changed

The old magnet asked people to print a worksheet. That adds friction outside the website and does not match how people actually read now. The new magnet keeps the whole experience on the page:

1. Six multiple-choice questions, one at a time.
2. An instant plain-English report with a `.txt` download.
3. No email required for the basic result.
4. An optional unlock for the full audit + solutions playbook, generated from the same answers.
5. A follow-up sequence that sells to the people who self-identified as committed.

It still teaches the core loop — Recognize → Audit → Document → Upgrade — but it does it by making the reader see their own loop first.

## Promise

> Six quick questions. A plain-English report you can download instantly. No printing, no signup.

## The six questions

| # | Question | What it captures |
|---|---|---|
| 1 | Where does this keep happening? | Personal / Family / Business / Community |
| 2 | What does it actually cost you? | Time / Money / Energy and trust / Compounding |
| 3 | How predictable is the outcome? | System health signal |
| 4 | What is the real bottleneck? | Owner / Unwritten steps / Hand-offs / Decision rule |
| 5 | Where is the leak hiding? | Time / Money / Attention / Trust |
| 6 | Which move feels most honest? | Hone / Redesign / Exit / Show me |

## What the reader gets

### Basic report — free, no email

- Friction score out of 100
- Area, real cost, bottleneck and leak
- Recommended move: Hone / Redesign / Exit
- One specific 24-hour action
- A 7-day test plan
- `.txt` download: `systems-gabochie-audit.txt`

### Full audit + solutions playbook — email unlock

- Full answer map
- Score breakdown in plain English
- Three solution paths: Hone, Redesign, Exit
- Day-by-day 7-day implementation plan
- Exact reading next in *Systems Consciousness 101*
- When to reply for a human systems audit
- `.txt` download: `systems-gabochie-full-playbook.txt`

The full playbook is generated in the browser from the reader's own answers. Nothing is fabricated and there is no extra file to maintain.

## Shareable report URL

Every result can be reopened with a URL like:

`https://sys.gabochie.com/free-audit?report=<encoded-answers>`

That URL is sent to Brevo as `AUDIT_REPORT_URL` when someone unlocks the playbook, so Email 1 of the follow-up can link back to the reader's own report on any device.

## Brevo fields written

For both sources:

| Attribute | Value |
|---|---|
| `LEAD_MAGNET` | `2-Minute Systems Audit` or `Full Systems Audit + Solutions Playbook` |
| `LEAD_DATE` | ISO timestamp |
| `UTM_SOURCE` / `UTM_MEDIUM` / `UTM_CAMPAIGN` | captured from URL or session |
| `UTM_CONTENT` / `UTM_TERM` | captured when present |

Additional attributes on full unlock:

| Attribute | Value |
|---|---|
| `AUDIT_SCORE` | 0–100 |
| `AUDIT_DIMENSION` | Personal / Family / Business / Community |
| `AUDIT_LEAK` | Time / Money / Attention / Trust |
| `AUDIT_BOTTLENECK` | Owner / steps / hand-offs / decision rule |
| `AUDIT_MOVE` | Hone / Redesign / Exit |
| `AUDIT_REPORT_URL` | Shareable report link |
| `AUDIT_ANSWERS` | JSON snapshot of the six answers |

## Events

| Event | When | Automation |
|---|---|---|
| `lead_magnet_request` | Home email form or full unlock | **SC101 — Interactive Audit Nurture** |
| `full_audit_request` | Full playbook unlock only | **SC101 — Full Audit Follow-up** |

## Honest limits

- The score is a self-report heuristic, not a psychometric test or professional diagnosis.
- The playbook recommends next steps; it does not promise an outcome.
- The human audit CTA says “reply AUDIT” rather than quoting an unvalidated price.
- No upsell or order bump is added to the Selar book checkout.

## Manual setup required

1. Keep Brevo list **SC101 — Free Audit Leads** and set `BREVO_LEAD_LIST_ID`.
2. Build the three automations in `BREVO_EMAIL_SEQUENCE.md`.
3. Pre-create `full_audit_request` and the `AUDIT_*` contact attributes.
4. Test that `AUDIT_REPORT_URL` reopens the correct report.
