# Lead magnet — The 5-Minute Systems Audit

**Status:** Written and built.
**Live page:** `https://sys.gabochie.com/free-audit`
**Capture form:** on the sales page (`#free-kit`) and in Brevo email 1.
**Endpoint:** `POST /api/lead` → Brevo contact + `lead_magnet_request` event.

## Why this magnet

It sells the book without pitching it: the reader applies the core four-step loop to one real problem in five minutes, gets a result, and then reasonably asks “what else can this method do?” That question is the bridge to the presale.

It is deliberately not another PDF attached to an email. It is a printable web page, so:

- there is no file to lose;
- it works on mobile in the PWA;
- it can be improved without re-sending an attachment;
- printing it creates a physical artefact on the reader's desk.

## Promise

> One page. One recurring problem. One small upgrade you can test today.

## What the reader gets

1. Pick one recurring friction (1 minute)
2. Map the hidden loop — trigger, inputs, steps, output, leak, owner (2 minutes)
3. Choose the move — Hone / Redesign / Exit (1 minute)
4. Write one sentence they will do tomorrow (1 minute)
5. Run a 7-day test with a 1–10 score

## Copy used on the sales page

> **Start with the 5-Minute Systems Audit**
> Before you buy anything, see one hidden engine in your own day. Get the one-page worksheet plus a short five-email course that teaches you to Recognize, Audit, Document, and Upgrade what you already have.

## Brevo fields written on signup

| Attribute | Value |
|---|---|
| `LEAD_MAGNET` | `5-Minute Systems Audit` |
| `LEAD_DATE` | ISO timestamp |
| `UTM_SOURCE` / `UTM_MEDIUM` / `UTM_CAMPAIGN` | captured from URL |
| `UTM_CONTENT` / `UTM_TERM` | captured when present |

Custom event: `lead_magnet_request` with `{ asset: "5-Minute Systems Audit", page: "https://sys.gabochie.com/" }`.

## Manual setup required

1. Create a Brevo list called **SC101 — Free Audit Leads**. Put its numeric ID in the Pages variable `BREVO_LEAD_LIST_ID`.
2. Build the five-email nurture sequence in `BREVO_EMAIL_SEQUENCE.md`, triggered by `lead_magnet_request` or by joining that list.
3. Email 1 must link to `https://sys.gabochie.com/free-audit`.
4. Set the reply-to to `sys@gabochie.com` on every email.
