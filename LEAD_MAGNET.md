# Lead magnet — The 2-Minute Systems Audit

**Status:** Built and wired.
**Live page:** `https://sys.gabochie.com/free-audit`
**PDF gate capture:** `POST /api/lead` with source `interactive-audit-pdf`
**Playbook capture:** `POST /api/lead` with source `interactive-audit-full`
**Private capture:** `POST /api/lead` with source `private-audit-application`
**Legacy capture:** `POST /api/lead` with source `interactive-audit-basic` or `5-minute-systems-audit`
**Endpoint:** Brevo contact + `lead_magnet_request`; the PDF gate requires name, email and phone/WhatsApp; full unlock also fires `full_audit_request`; private application fires `private_audit_request` instead of the generic lead event.

## Why this changed

The old magnet asked people to print a worksheet. That adds friction outside the website and does not match how people actually read now. The new magnet keeps the whole experience on the page:

1. Six multiple-choice questions, one at a time.
2. A contact gate for name, email and phone/WhatsApp before any result is revealed.
3. A SystemsGabochie-branded PDF report generated in the browser from those answers, with the reader's name on it.
4. An ecosystem section after the PDF with honest CTAs to the book, applications and interest lists.
5. An optional unlock for the full audit + solutions playbook, generated from the same answers.
6. A follow-up sequence that sells to the people who self-identified as committed.
7. A private-lane application for cases that touch several people, material money or recurring conflict.

It still teaches the core loop — Recognize → Audit → Document → Upgrade — but it does it by making the reader see their own loop first.

## Promise

> Six quick questions. Add your name, email and WhatsApp. Download a SystemsGabochie-branded PDF report built from your answers.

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

### Branded PDF report — free after contact gate

- Generated in the browser; no server-side document to maintain
- Header with **SYSTEMSGABOCHIE**, reader's name, and independent-project credit
- Friction score out of 100
- Area, real cost, bottleneck and leak
- Recommended move: Hone / Redesign / Exit
- One specific seven-day move
- A 7-day test plan
- A next-steps section linking to the book and application lanes
- Download: `systems-gabochie-audit-<name>.pdf`

The gate collects full name, email and phone/WhatsApp. If Brevo is unavailable, the PDF still opens with an honest fallback message; the site does not pretend the follow-up was saved.

### Full audit + solutions playbook — one-click unlock

- Uses the contact details already collected for the PDF
- Full answer map
- Score breakdown in plain English
- Three solution paths: Hone, Redesign, Exit
- Day-by-day 7-day implementation plan
- Exact reading next in *Systems Consciousness 101*
- When to reply for a human systems audit
- `.txt` download: `systems-gabochie-full-playbook.txt`

The full playbook is generated in the browser from the reader's own answers. Nothing is fabricated and there is no extra file to maintain.

### Ecosystem section

After the PDF is generated, the page reveals a dark ecosystem panel. It sells the next honest step rather than dumping every offer at once:

- **Systems Consciousness 101** — available now, Selar CTA, live $47 early-bird price.
- **Private Systems Audit** — application CTA, fee after scoping.
- **Business Systems Audit** — application CTA pre-filled for business owners/operators.
- **Blueprint Template Pack** — planned; mailto CTA to register interest.
- **Upgrade Sprint & Licence** — planned; mailto CTA to register interest.

No price is invented for unvalidated solutions and there is no order bump at Selar checkout.

### Private systems audit — application only

Below the playbook bump, readers can apply for a private systems audit when the loop is bigger than a self-serve fix. The form asks for:

- name (pre-filled from the PDF gate)
- email (pre-filled)
- phone / WhatsApp (pre-filled)
- segment: business owner / operator, executive / manager, private client / household, advisor / family office, community / NGO leader, or other
- urgency: this week / this month / exploring
- the loop in five lines: trigger, owner, steps, check, output

No price is shown and no package is promised. Scope and fee follow a short scoping call. This is the qualification layer for B2B operators and later private-client work; it is not an upsell at the Selar checkout.

## Shareable report URL

Every result can be reopened with a URL like:

`https://sys.gabochie.com/free-audit?report=<encoded-answers>`

That URL is sent to Brevo as `AUDIT_REPORT_URL` when someone generates the PDF, unlocks the playbook or applies for a private audit, so Email 1 of a follow-up can link back to the reader's own report on any device.

## Brevo fields written

For all sources:

| Attribute | Value |
|---|---|
| `LEAD_MAGNET` | `Branded PDF Systems Audit`, `Full Systems Audit + Solutions Playbook`, `Private Systems Audit Application`, `2-Minute Systems Audit`, or `5-Minute Systems Audit` |
| `LEAD_DATE` | ISO timestamp |
| `UTM_SOURCE` / `UTM_MEDIUM` / `UTM_CAMPAIGN` | captured from URL or session |
| `UTM_CONTENT` / `UTM_TERM` | captured when present |

Contact details on PDF gate, full unlock and private application:

| Attribute | Value |
|---|---|
| `FIRSTNAME` | Name entered at the gate |
| `PHONE` | Phone / WhatsApp number |
| `PHONE_WHATSAPP` | Same number, kept explicit for follow-up |

Additional attributes on PDF gate, full unlock and private application:

| Attribute | Value |
|---|---|
| `AUDIT_SCORE` | 0–100 |
| `AUDIT_DIMENSION` | Personal / Family / Business / Community |
| `AUDIT_LEAK` | Time / Money / Attention / Trust |
| `AUDIT_BOTTLENECK` | Owner / steps / hand-offs / decision rule |
| `AUDIT_MOVE` | Hone / Redesign / Exit |
| `AUDIT_REPORT_URL` | Shareable report link |
| `AUDIT_ANSWERS` | JSON snapshot of the six answers |

Additional attributes on private application only:

| Attribute | Value |
|---|---|
| `PRIVATE_SEGMENT` | One of the six application choices |
| `PRIVATE_URGENCY` | This week / This month / Exploring |
| `PRIVATE_NOTES` | The five-line loop, clipped to 1,200 characters |
| `PRIVATE_STATUS` | `New` on capture; update manually after the scoping call |
| `PRIVATE_APPLICATION_DATE` | ISO timestamp |

## Events

| Event | When | Automation |
|---|---|---|
| `lead_magnet_request` | PDF gate, full unlock or legacy home capture | **SC101 — Interactive Audit Nurture** |
| `full_audit_request` | Full playbook unlock only | **SC101 — Full Audit Follow-up** |
| `private_audit_request` | Private audit application only | **SC101 — Private Audit Application** |

## Honest limits

- The score is a self-report heuristic, not a psychometric test or professional diagnosis.
- The PDF is generated in the browser; it is not a designer-set print file and uses standard fonts.
- If Brevo is down, the PDF still opens and the page says the follow-up was not saved.
- The playbook recommends next steps; it does not promise an outcome.
- The human audit CTA says “reply AUDIT” or “apply for a private systems audit” rather than quoting an unvalidated price.
- The private lane is an application, not a booked sale; fee and scope follow a scoping call.
- No upsell or order bump is added to the Selar book checkout.

## Manual setup required

1. Keep Brevo list **SC101 — Free Audit Leads** and set `BREVO_LEAD_LIST_ID`.
2. Build the four automations in `BREVO_EMAIL_SEQUENCE.md`.
3. Pre-create `full_audit_request`, `private_audit_request`, the `AUDIT_*`, `PHONE`, `PHONE_WHATSAPP` and `PRIVATE_*` contact attributes.
4. Test that the gate rejects missing name/email/phone, that the PDF filename contains the reader's name, and that `AUDIT_REPORT_URL` reopens the correct report.
5. Confirm a private application does not also enter the generic lead nurture automation.
