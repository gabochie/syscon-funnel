# SystemsGabochie — Systems Consciousness 101 presale funnel

Live target: **https://sys.gabochie.com** (connected and serving)
Launch: **2026-11-30 09:00 UTC**
Source prompt: `../master-prompt.md` · follow-up requests: `../ref.txt`

Zero-build static site on Cloudflare Pages, with two Pages Functions for email capture.

---

## What is here

| Path | Purpose |
|---|---|
| `index.html` | Sales page, lead magnet form, trust/guarantee section, currency toggle, read-aloud, sticky CTA |
| `thank-you.html` | Post-payment confirmation + buyer email fallback |
| `refund.html` | 14-days-from-delivery refund policy |
| `free-audit.html` | **Lead magnet** — 6-question interactive audit, gated branded PDF, ecosystem offers, full playbook unlock, private audit application |
| `styles.css` | SystemsGabochie design, PWA/mobile styles |
| `app.js` | UTMs, USD/GHS toggle, countdown, read aloud, both forms, service worker |
| `manifest.webmanifest`, `sw.js`, `assets/icon-*.png` | Installable PWA |
| `functions/api/selar-webhook.ts` | Verified Selar webhook → Brevo buyer contact + `presale_purchase` |
| `functions/api/lead.ts` | Lead/playbook/private capture → Brevo contact + `lead_magnet_request` / `full_audit_request` / `private_audit_request` |
| `LEAD_MAGNET.md` | Magnet strategy, promise, fields, setup |
| `BREVO_EMAIL_SEQUENCE.md` | Four complete email automations (audit nurture, full-audit follow-up, buyer, private application) |
| `PRELAUNCH_TASKS.md` | **Manual prelaunch checklist** — start here |
| `wrangler.jsonc` | Pages config and non-secret vars |
| `.dev.vars.example` | Secret names only |

Title and identity everywhere are **SystemsGabochie**, an independent project by **Gideon Abochie — Systems Designer · Architect · Consultant**. There is no corporate imprint or parent-company link in the footer.

Cover source: `../covers/Systems Consciousness 101 Book Cover.png` (portrait, 1024×1536), optimized to `assets/cover.webp` by `tools/convert_cover.py`.

---

## 1. Secrets — required before go-live

Do **not** put these in the repo or in chat.

```bash
npx wrangler pages secret put BREVO_API_KEY --project-name syscon-funnel
npx wrangler pages secret put SELAR_WEBHOOK_SECRET --project-name syscon-funnel
```

Non-secret vars in `wrangler.jsonc`:

- `PUBLIC_SITE_ORIGIN` — `https://sys.gabochie.com` (also used for form origin checks)
- `BREVO_LIST_ID` — numeric buyer list ID
- `BREVO_LEAD_LIST_ID` — numeric lead list ID
- `BREVO_AUTOMATION_ID` — unused; automations trigger on events

Local dev: copy `.dev.vars.example` to `.dev.vars`, fill values, never commit it.

---

## 2. Brevo email

Sender `SystemsGabochie · Gideon Abochie` / `hello@gabochie.com`. Reply-to `sys@gabochie.com` — **this inbox must exist and be tested before go-live**.

No automation exists inside Brevo yet. Build the four automations from `BREVO_EMAIL_SEQUENCE.md`:

| Automation | Trigger | Emails |
|---|---|---|
| SC101 — Interactive Audit Nurture | `lead_magnet_request` | 5 |
| SC101 — Full Audit Follow-up | `full_audit_request` | 4 |
| SC101 — Presale Buyer | `presale_purchase` | 6 |
| SC101 — Private Audit Application | `private_audit_request` | 4 |

Attributes written by the site:

- Buyer: `FIRSTNAME`, `PURCHASE_DATE`, `PRICE_PAID`, `DELIVERY_DATE`, `SOURCE`
- Lead: `LEAD_MAGNET`, `LEAD_DATE`, `UTM_SOURCE`, `UTM_MEDIUM`, `UTM_CAMPAIGN`, `UTM_CONTENT`, `UTM_TERM`
- Contact gate, full unlock and private application: `FIRSTNAME`, `PHONE`, `PHONE_WHATSAPP`
- PDF gate, full playbook and private application: `AUDIT_SCORE`, `AUDIT_DIMENSION`, `AUDIT_LEAK`, `AUDIT_BOTTLENECK`, `AUDIT_MOVE`, `AUDIT_REPORT_URL`, `AUDIT_ANSWERS`
- Private application only: `PRIVATE_SEGMENT`, `PRIVATE_URGENCY`, `PRIVATE_NOTES`, `PRIVATE_STATUS`, `PRIVATE_APPLICATION_DATE`

---

## 3. Selar

- Product: `https://selar.com/525zm7235j`
- Price **$47 USD** early-bird, $67 from Dec 7, 2026 23:59 UTC
- No order bump, no upsell
- Webhook URL: `https://sys.gabochie.com/api/selar-webhook`
- Signature: `x-selar-signature: sha256=<HMAC_SHA256(raw_body)>` or `x-webhook-token: <secret>`, using `SELAR_WEBHOOK_SECRET`

If Selar cannot post webhooks, the thank-you-page fallback form posts `mode: manual-confirm` to the same endpoint, accepted only from the site origin.

---

## 4. PWA and interaction notes

- Installable: manifest + 192/512/maskable icons + service worker. Offline shell is cached.
- Persistent **bottom bar menu** on mobile and in standalone mode: Book, Free Audit, Listen, Buy. Shared `app.js` injects it on every page; the Listen item controls the same speech engine as the header button, and the Buy item carries UTMs and the live price.
- Manifest shortcuts: Book, Free Audit, and Buy.
- Shared `styles.css` / `app.js` are referenced as `?v=4`. Bump that query and the service-worker `CACHE` version together whenever either file changes, so returning visitors get the new code on the first load.
- **Read aloud** uses the browser's built-in speech synthesis — no third-party script, no data sent anywhere.
- **Currency toggle** is display-only, open, and dependency-free. It tries the free public endpoint `https://open.er-api.com/v6/latest/USD` and falls back to a documented static rate of 15 GHS/USD if offline. Selar always charges $47 USD. The FAQ says so.
- **Countdown** targets `2026-12-07T23:59:59Z`. When it expires it says “Early-bird pricing has ended” — change the Selar price and the site labels manually (see `PRELAUNCH_TASKS.md`, items C7/C8).
- No GA4, no Meta pixel, no cookie banner. Cloudflare Web Analytics is enabled at the zone level.

---

## 5. Deploy

```bash
# First time only
npx wrangler pages project create syscon-funnel --production-branch main \
  --compatibility-date 2026-11-29 --compatibility-flag nodejs_compat

# Deploy current folder
npx wrangler pages deploy . --project-name syscon-funnel --branch main
```

DNS is already in place: `sys` CNAME → `syscon-funnel.pages.dev`, proxied. SSL should be checked in the dashboard.

---

## 6. Tests

```bash
node --check app.js
npx wrangler pages functions build functions --outdir .wrangler/functions-build

curl.exe -i https://sys.gabochie.com/
curl.exe -i https://sys.gabochie.com/free-audit
curl.exe -i https://sys.gabochie.com/manifest.webmanifest
curl.exe -i https://sys.gabochie.com/sw.js
curl.exe -i https://sys.gabochie.com/api/selar-webhook   # expect 405
curl.exe -i https://sys.gabochie.com/api/lead            # expect 405
nslookup sys.gabochie.com
```

Interactive checks: PDF gate rejects missing name/email/phone → branded PDF downloads with reader name → Brevo contact + `lead_magnet_request`; full playbook unlock; private application; Selar fallback form → buyer contact; GHS toggle; read aloud; Add to Home Screen; offline reload.

---

## 7. Start here

Open **`PRELAUNCH_TASKS.md`**. Items A7, A8, B1, and C2 are the hard blockers for selling tomorrow.
