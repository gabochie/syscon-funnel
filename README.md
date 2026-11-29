# Systems Consciousness 101 — Presale Funnel

Live target: **https://sys.gabochie.com**
Launch: **2026-11-30 09:00 UTC**
Source prompt: `../master-prompt.md`

Zero-build static site on Cloudflare Pages, plus one Pages Function for buyer capture.

---

## Files

| Path | Purpose |
|---|---|
| `index.html` | Sales page |
| `thank-you.html` | Post-payment confirmation + email fallback form |
| `refund.html` | 14-day-from-delivery refund policy |
| `styles.css` | Gabochie-matched design tokens |
| `app.js` | UTM decoration of Selar links + confirmation form |
| `assets/cover.webp` | Optimized Selar cover image |
| `functions/api/selar-webhook.ts` | Verified webhook → Brevo contact + event |
| `wrangler.jsonc` | Pages Function config, vars, observability |
| `.dev.vars.example` | Secret names only |

---

## 1. Secrets — required before go-live

Do **not** put these in the repo or in chat. Set them with Wrangler interactively:

```bash
npx wrangler pages secret put BREVO_API_KEY --project-name syscon-funnel
npx wrangler pages secret put SELAR_WEBHOOK_SECRET --project-name syscon-funnel
```

- `BREVO_API_KEY` — Brevo API key with contacts + events permissions.
- `SELAR_WEBHOOK_SECRET` — long random string shared with Selar webhook config.

Optional vars already in `wrangler.jsonc`:

- `BREVO_LIST_ID` — numeric Brevo list ID. If left empty, contacts are still created/updated but not added to a list; configure the automation to trigger on the `presale_purchase` event instead.
- `BREVO_AUTOMATION_ID` — currently unused; automation is triggered by the Brevo event.
- `PUBLIC_SITE_ORIGIN` — `https://sys.gabochie.com`.

Local development: copy `.dev.vars.example` to `.dev.vars`, fill values, and never commit it.

---

## 2. Brevo setup

1. Sender name: `Gabochie Books`
2. Sender email: `hello@gabochie.com` (domain already authenticated per brief)
3. Reply-to: `sys@gabochie.com` — **this inbox must exist and be tested before go-live**
4. Create automation `SC101 Presale Buyer` with these emails:

| # | Send | Subject |
|---|---|---|
| 1 | Immediately | You’re in — your copy is locked at $47 |
| 2 | +2 days | Why hard work inside a broken system just makes you tired |
| 3 | +5 days | The four steps you’ll use on everything |
| 4 | Dec 7, 2026 | You paid $47. The public price is now $67. |
| 5 | Jan 15, 2027 | Your copy of Systems Consciousness 101 is here |
| 6 (optional) | Jan 22, 2027 | One week left to decide |

Trigger the automation on the custom event `presale_purchase`, or add contacts to the list referenced by `BREVO_LIST_ID`.

The webhook writes these contact attributes: `FIRSTNAME`, `PURCHASE_DATE`, `PRICE_PAID`, `DELIVERY_DATE`, `SOURCE`.

---

## 3. Selar setup

- Product URL: `https://selar.com/525zm7235j`
- Price: **$47 USD** early-bird; public price $67 from Dec 8, 2026.
- Checkout mode: hosted link. All site CTAs append UTMs.
- Webhook URL: `https://sys.gabochie.com/api/selar-webhook`
- Send `x-selar-signature: sha256=<HMAC_SHA256_of_raw_body>` using `SELAR_WEBHOOK_SECRET`, or send `x-webhook-token: <secret>`.

If Selar cannot post webhooks, the thank-you page fallback form posts the buyer's email to the same endpoint with `mode: manual-confirm`. The endpoint accepts that mode only from the site origin.

---

## 4. Deploy

```bash
# Create project once
npx wrangler pages project create syscon-funnel --production-branch main

# Deploy
npx wrangler pages deploy . --project-name syscon-funnel --branch main
```

DNS (Cloudflare dashboard → `gabochie.com` → DNS):

- Type `CNAME`
- Name `sys`
- Target `<syscon-funnel>.pages.dev`
- Proxy: **Proxied (orange cloud)**

Enable Cloudflare Web Analytics for the zone; it injects its beacon automatically.

---

## 5. Tests before go-live

```bash
# Unverified webhook → expect 401
curl -i -X POST https://sys.gabochie.com/api/selar-webhook \
  -H "content-type: application/json" \
  -d '{"email":"test@example.com","amount":47,"currency":"USD"}'

# Verified webhook → expect 200 (use your real secret locally; never paste it in chat)
# Buyer email should appear in Brevo.

# GET webhook → expect 405
curl -i https://sys.gabochie.com/api/selar-webhook

# DNS + TLS
nslookup sys.gabochie.com
```

Also verify:

- Every CTA opens `https://selar.com/525zm7235j` with UTMs.
- Selar page shows $47 USD.
- `sys@gabochie.com` receives a test email.
- `refund.html` loads.
- Mobile layout and keyboard navigation work.
- No secrets in repo: `git grep -E 'BREVO_API_KEY|SELAR_WEBHOOK_SECRET'`.

---

## 6. Launch timeline

- **T-2h** — Deploy production build; verify DNS/TLS.
- **T-1h** — Set secrets; configure Selar webhook; test Brevo contact creation; confirm support inbox.
- **T0 (09:00 UTC)** — Announce; monitor Workers logs with `npx wrangler tail syscon-funnel`.
- **T+1h** — Report clicks, contacts, errors.
- **T+24h** — Send launch report.

Rollback: remove the `sys` CNAME record, or redeploy the last known-good Pages deployment.

---

## 7. Known blockers at hand-off

1. `BREVO_API_KEY` and `SELAR_WEBHOOK_SECRET` are not present in this environment and must be set via Wrangler before the webhook can write contacts.
2. `sys@gabochie.com` must be created and tested by the owner before go-live.
3. Selar webhook availability/signature format needs confirmation in the Selar dashboard; the fallback form is active and safe if webhooks are unavailable.
4. Brevo automation must be created in the Brevo dashboard; the site only creates/updates contacts and posts the `presale_purchase` event.
