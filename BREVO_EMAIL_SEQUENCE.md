# Brevo email sequences

## Honest answer to “do we have a sequence on Brevo?”

**Not yet.** No Brevo API key was available in this environment, so nothing was created inside your Brevo account. The site is already wired to create contacts and fire the events that trigger the sequences below. Create the automations in Brevo using this copy, then the selling continues automatically.

Two audiences, two automations. Do not mix them.

| Automation | Trigger | Goal |
|---|---|---|
| **SC101 — Free Audit Nurture** | `lead_magnet_request` event or list `BREVO_LEAD_LIST_ID` | Turn a free worksheet user into a $47 presale buyer |
| **SC101 — Presale Buyer** | `presale_purchase` event or list `BREVO_LIST_ID` | Deliver, keep trust high, and protect against refunds |

Sender for both: **SystemsGabochie · Gideon Abochie** · `hello@gabochie.com`
Reply-to for both: `sys@gabochie.com`

---

## Automation 1 — Free Audit Nurture (5 emails)

Add every contact to the lead list on `lead_magnet_request`. Emails go out at the intervals below.

### Email 1 — Immediate

**Subject:** Your 5-Minute Systems Audit (start here)
**Preheader:** One page, one recurring problem, one small upgrade.

> Hello {{ params.FIRSTNAME | default: "there" }},
>
> Here is your worksheet: **[Open the 5-Minute Systems Audit](https://sys.gabochie.com/free-audit)**
>
> Print it. Pick the one thing that annoys you every week — lateness, money stress, family friction, a bottleneck at work — and fill the six rows. It takes about five minutes.
>
> Most people find the same thing: the problem is not the person, it is the loop. Once you can see the loop, you can change it with one small move instead of a complete life overhaul.
>
> Over the next few days I will show you the four steps behind that worksheet.
>
> — Gideon Abochie, Systems Designer · Architect · Consultant
>
> P.S. Reply to this email if the worksheet surfaces something surprising. I read them.

CTA: `https://sys.gabochie.com/free-audit`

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
> If it is not for you, no problem — the free worksheet is still yours.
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
> Start with the Field Kit's System Audit Sheet on the one friction you mapped in your free worksheet.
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

## Setup checklist in Brevo

1. Verify sender domain `gabochie.com` and sender `hello@gabochie.com` (already authenticated per brief).
2. Set reply-to `sys@gabochie.com` on both automations.
3. Create list **SC101 — Free Audit Leads** → put ID in `BREVO_LEAD_LIST_ID`.
4. Create list **SC101 — Presale Buyers** → put ID in `BREVO_LIST_ID`.
5. Create a custom event named `lead_magnet_request` and one named `presale_purchase` (they are created automatically on first send, but pre-creating avoids a first-event race).
6. Build the two automations above. Trigger on the event, not only on list join, so data lands before email 1 sends.
7. Add `FIRSTNAME` as a contact attribute and map it in every email.
8. Send a test to `sys@gabochie.com` and confirm the reply-to works before launch.
