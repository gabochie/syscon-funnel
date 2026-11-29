# Brevo email sequences

## Honest answer to “do we have a sequence on Brevo?”

**Not yet.** No Brevo API key was available in this environment, so nothing was created inside your Brevo account. The site is already wired to create contacts and fire the events that trigger the sequences below. Create the automations in Brevo using this copy, then the selling continues automatically.

Four audiences, four automations. Do not mix them.

| Automation | Trigger | Goal |
|---|---|---|
| **SC101 — Interactive Audit Nurture** | `lead_magnet_request` event or list `BREVO_LEAD_LIST_ID` | Turn a gated PDF audit user into a $47 presale buyer |
| **SC101 — Full Audit Follow-up** | `full_audit_request` event | Sell to the committed: playbook use, book, then a human systems audit |
| **SC101 — Presale Buyer** | `presale_purchase` event or list `BREVO_LIST_ID` | Deliver, keep trust high, and protect against refunds |
| **SC101 — Private Audit Application** | `private_audit_request` event | Qualify B2B/private-client applications and book a scoping call |

Sender for all four: **SystemsGabochie · Gideon Abochie** · `hello@gabochie.com`
Reply-to for all four: `sys@gabochie.com`

---

## Automation 1 — Interactive Audit Nurture (5 emails)

Add every contact to the lead list on `lead_magnet_request`. The gated PDF form and the full-playbook unlock both fire this event. Emails go out at the intervals below.

### Email 1 — Immediate

**Subject:** Your SystemsGabochie audit PDF (start here)
**Preheader:** Your name on the cover. Your loop on the page.

> Hello {{ params.FIRSTNAME | default: "there" }},
>
> Your branded PDF is ready. **[Open your audit report]({{ params.AUDIT_REPORT_URL | default: "https://sys.gabochie.com/free-audit" }})**
>
> It was generated from your six answers, with your name on it and the SystemsGabochie brand. Friction score: {{ params.AUDIT_SCORE | default: "?" }}/100. Bottleneck: {{ params.AUDIT_BOTTLENECK | default: "the one you named" }}.
>
> Most people find the same thing: the problem is not the person, it is the loop. Once you can see the loop, you can change it with one small move instead of a complete life overhaul.
>
> If you want the full answer map and solutions playbook, unlock it on the report page. It opens there immediately.
>
> — Gideon Abochie, Systems Designer · Architect · Consultant
>
> P.S. Reply to this email if the audit surfaces something surprising. I read them.

CTA: `{{ params.AUDIT_REPORT_URL | default: "https://sys.gabochie.com/free-audit" }}`

### Email 2 — +2 days

**Subject:** Why hard work inside a broken system just makes you tired
**Preheader:** Effort cannot fix a design problem.

> Hello {{ params.FIRSTNAME | default: "there" }},
>
> If you have ever worked harder and still ended up in the same place, look at the system, not at yourself.
>
> A leaking bucket does not care how fast you carry water. Most money, time, and relationship problems are like that: a default nobody designed, running quietly in the background.
>
> In the book I call this **systems blindness** — spending your life buying new fixes while overlooking the assets, habits, and relationships already in front of you.
>
> **[See the book →](https://sys.gabochie.com/)**
>
> — Gideon

CTA: `https://sys.gabochie.com/`

### Email 3 — +5 days

**Subject:** The four steps you'll use on everything
**Preheader:** Recognize. Audit. Document. Upgrade.

> Hello {{ params.FIRSTNAME | default: "there" }},
>
> The method is deliberately small enough to remember:
>
> 1. **Recognize** — spot the hidden loop before it costs you again.
> 2. **Audit** — see inputs, outputs, bottlenecks, and leaks on one sheet.
> 3. **Document** — write the real rules and checklists, not bureaucracy.
> 4. **Upgrade** — hone, redesign, or exit. Repeat.
>
> That loop works on your mornings, your family chores, your business hand-offs, your association, and your nation.
>
> **[Get the full field guide at $47 →](https://selar.com/525zm7235j)**
>
> — Gideon

CTA: `https://selar.com/525zm7235j`

### Email 4 — Dec 7, 2026 (or +7 days if later)

**Subject:** Today is the last day at $47
**Preheader:** The public price is $67 from tomorrow.

> Hello {{ params.FIRSTNAME | default: "there" }},
>
> The early-bird window closes tonight at 23:59 UTC. After that, *Systems Consciousness 101* is $67.
>
> This is a presale of a book in progress. You are paying $47 now for the digital ebook and printable Field Kit, delivered January 15, 2027, with a 14-day refund window from delivery.
>
> **[Lock in $47 before it ends →](https://selar.com/525zm7235j)**
>
> If it is not for you, no problem — the free audit is still yours.
>
> — Gideon

CTA: `https://selar.com/525zm7235j`

### Email 5 — Jan 15, 2027 (delivery day, leads only)

**Subject:** The book is here — and the price is now $67
**Preheader:** If you wanted the earlier price, that window has closed.

> Hello {{ params.FIRSTNAME | default: "there" }},
>
> *Systems Consciousness 101* was delivered to presale buyers today. The public price is now $67.
>
> You can still get the digital ebook and Field Kit here: **[Get the book →](https://selar.com/525zm7235j)**
>
> Start with the Field Kit's System Audit Sheet on the one friction you mapped in your free audit.
>
> — Gideon

CTA: `https://selar.com/525zm7235j`

---

## Automation 2 — Presale Buyer (6 emails)

Trigger: `presale_purchase`.

### Email 1 — Immediately

**Subject:** You're in — your copy is locked at $47
**Preheader:** Delivery January 15, 2027. Refund window 14 days from then.

> Hello {{ params.FIRSTNAME | default: "there" }},
>
> Thank you for backing *Systems Consciousness 101*. Your early-bird price is locked at $47 (public price $67).
>
> - **Delivery:** January 15, 2027 — download link emailed to this address.
> - **Refund:** 14 days from delivery, through January 29, 2027. Just reply here.
> - **Questions:** reply here. A real person answers.
>
> Nothing is needed from you right now. **[Read the refund policy](https://sys.gabochie.com/refund)** if you want the details.
>
> — Gideon Abochie, Systems Designer · Architect · Consultant

CTA: `https://sys.gabochie.com/refund`

### Email 2 — +2 days

**Subject:** Why hard work inside a broken system just makes you tired
**Preheader:** A short note while your book is being finished.

> Hello {{ params.FIRSTNAME | default: "there" }},
>
> You bought a book about systems, so here is the core idea in one paragraph.
>
> Effort cannot fix a design problem. If a loop leaks time, money, or goodwill, working harder inside it just makes you tired faster. The first move is always to see the loop clearly.
>
> Bring that lens to your own week. You will start noticing defaults you used to accept as “just how things are.”
>
> — Gideon

### Email 3 — +5 days

**Subject:** The four steps you'll use on everything
**Preheader:** Recognize → Audit → Document → Upgrade.

> Hello {{ params.FIRSTNAME | default: "there" }},
>
> Your book is built around one repeatable loop:
>
> 1. **Recognize** the hidden engine.
> 2. **Audit** inputs, outputs, bottlenecks, leaks.
> 3. **Document** the real rules in plain language.
> 4. **Upgrade** — hone, redesign, or exit.
>
> It is the same loop whether the subject is your energy, your household, your business, your community, or your country. That is the whole point of systems consciousness.
>
> — Gideon

### Email 4 — Dec 7, 2026

**Subject:** You paid $47. The public price is now $67.
**Preheader:** Your early-bird lock held.

> Hello {{ params.FIRSTNAME | default: "there" }},
>
> The early-bird window closed today. The public price is $67 — your copy remains locked at $47.
>
> Nothing to do. Delivery is January 15, 2027, to this address.
>
> — Gideon

### Email 5 — Jan 15, 2027

**Subject:** Your copy of Systems Consciousness 101 is here
**Preheader:** Download link inside, plus the printable Field Kit.

> Hello {{ params.FIRSTNAME | default: "there" }},
>
> It is delivery day. **[Download your ebook and Field Kit](DELIVERY_LINK_HERE)**.
>
> The Field Kit contains the System Audit Sheet, the 1-Page SOP Documenter, the 5-Dimension Upgrade Scorecard, and the Weekly / Quarterly Review Card.
>
> Start with one system — the one you complained about most when you bought. Run the four steps. Then move to the next.
>
> **Important:** your 14-day refund window runs through January 29, 2027. If the book is not for you, reply to this email with “Refund request — Systems Consciousness 101” and we will process it through Selar.
>
> — Gideon

> **Manual step:** replace `DELIVERY_LINK_HERE` with the real deliverable URL before activating this email.

### Email 6 — Jan 22, 2027 (optional)

**Subject:** One week left to decide
**Preheader:** Your 14-day window closes January 29.

> Hello {{ params.FIRSTNAME | default: "there" }},
>
> A gentle reminder: your refund window closes January 29, 2027.
>
> If you have not opened the book yet, start with the System Audit Sheet — five minutes is enough to see whether the method is useful to you.
>
> If it is not, just reply with “Refund request — Systems Consciousness 101”. No explanation needed.
>
> — Gideon

---

## Automation 3 — Full Audit Follow-up (4 emails)

Trigger: `full_audit_request`. This person finished the interactive audit and asked for the playbook. They are warmer than the general list: sell carefully, with proof of work first.

### Email 1 — Immediate

**Subject:** Your full systems playbook is open
**Preheader:** Your answers, three solution paths, one 7-day plan.

> Hello {{ params.FIRSTNAME | default: "there" }},
>
> You asked for the full version, so here it is: **[Open your full audit + solutions playbook]({{ params.AUDIT_REPORT_URL | default: "https://sys.gabochie.com/free-audit" }})**
>
> It maps your six answers, shows the Hone / Redesign / Exit paths, and gives you a day-by-day 7-day plan. Download it while it is fresh.
>
> Your snapshot: {{ params.AUDIT_DIMENSION | default: "your area" }} · leak: {{ params.AUDIT_LEAK | default: "the leak you picked" }} · friction score: {{ params.AUDIT_SCORE | default: "?" }}/100.
>
> — Gideon Abochie, Systems Designer · Architect · Consultant

CTA: `{{ params.AUDIT_REPORT_URL | default: "https://sys.gabochie.com/free-audit" }}`

### Email 2 — +1 day

**Subject:** Do not fix five things
**Preheader:** One loop. One owner. One seven-day test.

> Hello {{ params.FIRSTNAME | default: "there" }},
>
> Most people read a playbook and try to fix everything at once. Then they get tired and conclude the method does not work.
>
> Pick the one move you marked in your playbook. Write the loop in five lines: trigger, owner, steps, check, output. Run it for seven days and score the friction each evening from 1 to 10.
>
> Reply with just your Day 1 and Day 7 scores. I want to know which move actually changed things.
>
> — Gideon

### Email 3 — +3 days

**Subject:** When a book is enough — and when you need a systems audit
**Preheader:** Two honest paths after the playbook.

> Hello {{ params.FIRSTNAME | default: "there" }},
>
> If one loop is the problem, the book is enough. *Systems Consciousness 101* gives you the Recognize → Audit → Document → Upgrade method across personal life, family, business, community and nation. Early-bird is $47 until December 7, 2026; then $67.
>
> **[Get the book →](https://selar.com/525zm7235j)**
>
> If the loop touches several people, money you cannot afford to lose, or a recurring conflict, a book will not do the mapping for you. Reply with the word **AUDIT** and describe the loop in five lines. I will tell you honestly whether a short systems audit is the right next step.
>
> Both paths start with the same five lines, so you lose nothing by writing them today.
>
> — Gideon

CTA: `https://selar.com/525zm7235j`

### Email 4 — Dec 7, 2026 (or +7 days if later)

**Subject:** Last day at $47 for the field guide
**Preheader:** Your playbook stays free either way.

> Hello {{ params.FIRSTNAME | default: "there" }},
>
> The early-bird window closes tonight at 23:59 UTC. After that, *Systems Consciousness 101* is $67.
>
> **[Lock in $47 before it ends →](https://selar.com/525zm7235j)**
>
> If you already bought, ignore this — your price is locked and delivery is January 15, 2027. If not, this is the same four-step method you just used in the free playbook, with the full Field Kit.
>
> — Gideon

CTA: `https://selar.com/525zm7235j`

---

## Automation 4 — Private Audit Application (4 emails)

Trigger: `private_audit_request`. This person finished the audit and applied for a private systems audit. They are not being sold a package here: the job is to qualify the case, protect trust, and book a short scoping call. No fee is quoted in these emails.

### Email 1 — Immediate

**Subject:** I got your private audit application
**Preheader:** What happens next — and what not to send yet.

> Hello {{ params.FIRSTNAME | default: "there" }},
>
> I received your application for a private systems audit. You described yourself as {{ params.PRIVATE_SEGMENT | default: "a private client" }} and your urgency as {{ params.PRIVATE_URGENCY | default: "exploring" }}.
>
> Your audit snapshot is still here: **[Open your report]({{ params.AUDIT_REPORT_URL | default: "https://sys.gabochie.com/free-audit" }})**. Friction score: {{ params.AUDIT_SCORE | default: "?" }}/100. Bottleneck: {{ params.AUDIT_BOTTLENECK | default: "the one you named" }}.
>
> Next: I read the five lines and reply with either two scoping windows, a suggestion that the free playbook or book is enough, or an honest “not now”. **Please do not send documents, account details, or anything sensitive yet.**
>
> No fee is quoted in this email. Scope and fee come after a short call.
>
> — Gideon Abochie, Systems Designer · Architect · Consultant

CTA: `{{ params.AUDIT_REPORT_URL | default: "https://sys.gabochie.com/free-audit" }}`

### Email 2 — +1 day

**Subject:** The five lines I need
**Preheader:** Trigger, owner, steps, check, output.

> Hello {{ params.FIRSTNAME | default: "there" }},
>
> If you replied with a paragraph, no problem. I can work from it. If you prefer the clean version, use these five lines:
>
> 1. **Trigger** — what starts the loop?
> 2. **Owner** — whose name is on it?
> 3. **Steps** — what actually happens, not what the document says?
> 4. **Check** — how do you know it is done?
> 5. **Output** — what should exist at the end?
>
> Reply to this email with **PRIVATE** and the five lines. Plain language is better than polished language. No attachments needed.
>
> — Gideon

CTA: reply to `sys@gabochie.com`

### Email 3 — +3 days

**Subject:** Three honest outcomes after a private audit
**Preheader:** Hone, redesign, or stop.

> Hello {{ params.FIRSTNAME | default: "there" }},
>
> A private audit does not always end in a paid engagement. There are three honest outcomes:
>
> - **Hone** — the loop is sound; fix one owner, hand-off or decision rule.
> - **Redesign** — the steps are wrong; rewrite the loop before more effort goes into it.
> - **Exit** — the system no longer serves the goal; remove it deliberately.
>
> If your case is simple, the free playbook or *Systems Consciousness 101* is enough: **[See the book →](https://selar.com/525zm7235j)**. If it touches several people, money you cannot afford to lose, or a recurring conflict, reply **PRIVATE** with two time windows and your timezone.
>
> — Gideon

CTA: `https://selar.com/525zm7235j`

### Email 4 — +7 days

**Subject:** Close the loop or park it
**Preheader:** No pressure — just a clear next step.

> Hello {{ params.FIRSTNAME | default: "there" }},
>
> If you still want a scoping call, reply **PRIVATE** with two time windows and your timezone. If the issue is settled or the timing is wrong, no action is needed — your report stays here: **[Open your audit]({{ params.AUDIT_REPORT_URL | default: "https://sys.gabochie.com/free-audit" }})**.
>
> I would rather you park it than pay for a system audit you do not need.
>
> — Gideon

CTA: `{{ params.AUDIT_REPORT_URL | default: "https://sys.gabochie.com/free-audit" }}`

---

## Setup checklist in Brevo

1. Verify sender domain `gabochie.com` and sender `hello@gabochie.com` (already authenticated per brief).
2. Set reply-to `sys@gabochie.com` on all four automations.
3. Create list **SC101 — Free Audit Leads** → put ID in `BREVO_LEAD_LIST_ID`.
4. Create list **SC101 — Presale Buyers** → put ID in `BREVO_LIST_ID`.
5. Pre-create custom events: `lead_magnet_request`, `full_audit_request`, `private_audit_request`, `presale_purchase`.
6. Add contact attributes: `FIRSTNAME`, `PHONE`, `PHONE_WHATSAPP`, `AUDIT_SCORE`, `AUDIT_DIMENSION`, `AUDIT_LEAK`, `AUDIT_BOTTLENECK`, `AUDIT_MOVE`, `AUDIT_REPORT_URL`, `AUDIT_ANSWERS`, `PRIVATE_SEGMENT`, `PRIVATE_URGENCY`, `PRIVATE_NOTES`, `PRIVATE_STATUS`, `PRIVATE_APPLICATION_DATE`.
7. Build the four automations above. Trigger on events, not only on list join, so data lands before email 1 sends. The PDF gate fires `lead_magnet_request` with asset `Branded PDF Systems Audit` plus `AUDIT_*` attributes; the full unlock fires both `lead_magnet_request` and `full_audit_request`.
8. Suppress buyers from **Full Audit Follow-up** and **Interactive Audit Nurture** once `presale_purchase` fires. Do not send those two sequences to a `private_audit_request` lead; the private sequence owns that person.
9. Send a test to `sys@gabochie.com` and confirm the reply-to, `AUDIT_REPORT_URL` link and `PRIVATE_*` attributes work before launch.
