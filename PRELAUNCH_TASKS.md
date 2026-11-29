# SystemsGabochie — prelaunch manual tasks

Launch target: **2026-11-30 09:00 UTC** (tomorrow).
Legend: ✅ done · ⬜ manual, needs a human · 🔁 recurring

Everything in this list cannot be automated from the repo because it needs dashboard access, a secret, or a real inbox.

---

## A. Infrastructure

| # | Task | Owner | Status |
|---|---|---|---|
| A1 | GitHub repo `gabochie/syscon-funnel` public, `main` branch | — | ✅ Done |
| A2 | Cloudflare Pages project `syscon-funnel` created, production branch `main` | — | ✅ Done |
| A3 | Site deployed and serving | — | ✅ Done |
| A4 | DNS `sys.gabochie.com` CNAME → `syscon-funnel.pages.dev`, proxied | — | ✅ Done — verified resolving to Cloudflare and returning 200 |
| A5 | SSL certificate active for `sys.gabochie.com` | — | ⬜ Open dashboard → SSL/TLS → confirm “Active” |
| A6 | Enable Cloudflare Web Analytics for the zone (no script needed, beacon auto-injected) | — | ⬜ Enable, then confirm beacon appears in page source |
| A7 | Set Pages secret `BREVO_API_KEY` | — | ⬜ `npx wrangler pages secret put BREVO_API_KEY --project-name syscon-funnel` |
| A8 | Set Pages secret `SELAR_WEBHOOK_SECRET` | — | ⬜ Same command; use a long random string. Give the same value to Selar. |
| A9 | Set Pages var `BREVO_LEAD_LIST_ID` | — | ⬜ Dashboard → Pages → Settings → Variables, or edit `wrangler.jsonc` and redeploy |
| A10 | Set Pages var `BREVO_LIST_ID` | — | ⬜ Same as above |
| A11 | Confirm Worker logs are visible | — | ⬜ `npx wrangler pages deployment tail --project-name syscon-funnel` |

---

## B. Email and support

| # | Task | Owner | Status |
|---|---|---|---|
| B1 | Create and test inbox `sys@gabochie.com` | — | ⬜ **Hard blocker.** Reply-to and support address on every page and email. |
| B2 | Confirm `hello@gabochie.com` sender is authenticated in Brevo | — | ⬜ Per brief it is; verify in dashboard |
| B3 | Create lead list **SC101 — Free Audit Leads** and paste numeric ID into `BREVO_LEAD_LIST_ID` | — | ⬜ |
| B4 | Create buyer list **SC101 — Presale Buyers** and paste numeric ID into `BREVO_LIST_ID` | — | ⬜ |
| B5 | Build **SC101 — Interactive Audit Nurture** from `BREVO_EMAIL_SEQUENCE.md` | — | ⬜ 5 emails |
| B5b | Build **SC101 — Full Audit Follow-up** from `BREVO_EMAIL_SEQUENCE.md` | — | ⬜ 4 emails, trigger `full_audit_request` |
| B5c | Build **SC101 — Private Audit Application** from `BREVO_EMAIL_SEQUENCE.md` | — | ⬜ 4 emails, trigger `private_audit_request`; exclude from generic/full nurture |
| B6 | Build **SC101 — Presale Buyer** from `BREVO_EMAIL_SEQUENCE.md` | — | ⬜ 6 emails |
| B7 | Set reply-to `sys@gabochie.com` on all four automations | — | ⬜ |
| B8 | Replace `DELIVERY_LINK_HERE` in buyer email 5 with the real download URL | — | ⬜ Before Jan 15 |
| B9 | Send a test of every email to `sys@gabochie.com`, check inbox, links, and reply-to | — | ⬜ Do before T-1h |
| B10 | Opt-in / consent wording matches Brevo list settings | — | ⬜ Gate says follow-up is unsubscribe-anytime; playbook and private forms also say so |
| B11 | Pre-create `AUDIT_*` contact attributes and confirm `AUDIT_REPORT_URL` reopens the report | — | ⬜ |
| B12 | Pre-create `PRIVATE_SEGMENT`, `PRIVATE_URGENCY`, `PRIVATE_NOTES`, `PRIVATE_STATUS`, `PRIVATE_APPLICATION_DATE`; confirm no price is quoted in the private sequence | — | ⬜ |
| B13 | Pre-create `FIRSTNAME`, `PHONE`, `PHONE_WHATSAPP` and confirm the PDF gate writes name, email and phone before releasing the report | — | ⬜ |

---

## C. Payment and offer

| # | Task | Owner | Status |
|---|---|---|---|
| C1 | Selar product `https://selar.com/525zm7235j` live | — | ⬜ Verify by opening in a private window |
| C2 | Price is **$47 USD** early-bird | — | ⬜ Verify on the checkout page, not just the marketing copy |
| C3 | No order bump / upsell enabled on the Selar checkout | — | ⬜ Confirm in Selar settings |
| C4 | Confirm Selar webhook support and signature format | — | ⬜ If supported: set URL `https://sys.gabochie.com/api/selar-webhook`, send `x-selar-signature: sha256=<HMAC>` or `x-webhook-token`, using `SELAR_WEBHOOK_SECRET` |
| C5 | If webhooks unavailable, rely on thank-you-page fallback form — test it manually | — | ⬜ Submit a real test email and confirm Brevo contact appears |
| C6 | Sell in USD only; GHS toggle is display-only and labelled approximate | — | ⬜ Confirm FAQ wording is acceptable |
| C7 | **Dec 7, 2026 23:59 UTC** — change Selar price to $67 | — | 🔁 Hard reminder |
| C8 | Dec 8 — update site price labels and countdown wording to public price $67 | — | 🔁 Edit `index.html`, commit, redeploy |

---

## D. Product, legal, and trust

| # | Task | Owner | Status |
|---|---|---|---|
| D1 | Ebook + Field Kit finished and uploaded to a deliverable URL | — | ⬜ Due Jan 15, 2027 |
| D2 | Interactive 6-question audit + gated SystemsGabochie-branded PDF + ecosystem offers + playbook unlock + private application at `/free-audit` | — | ✅ Done |
| D3 | Refund policy live at `/refund`, 14 days from delivery | — | ✅ Done |
| D4 | Neutral legal/contact wording confirmed — no corporate legal links | — | ⬜ Add neutral privacy/terms pages only if required |
| D5 | Presale disclosed clearly (book in progress, digital only) | — | ✅ On sales page, FAQ, refund page, emails |
| D6 | Add real testimonials **only when you have them** — do not invent any | — | ⬜ Post-launch |
| D7 | Keep footer independent: Gideon Abochie, Systems Designer · Architect · Consultant | — | ✅ Done |

---

## E. Launch-day verification (T-2h → T+24h)

| # | Task | Status |
|---|---|---|
| E1 | `curl -I https://sys.gabochie.com/` returns 200 and valid TLS | ⬜ |
| E2 | `/`, `/thank-you`, `/refund`, `/free-audit`, `/assets/cover.webp`, `/manifest.webmanifest`, `/sw.js` all return 200 | ⬜ |
| E3 | `GET /api/selar-webhook` returns 405; `GET /api/lead` returns 405 | ⬜ |
| E4 | Unauthenticated POST to both endpoints returns 401 / 403 | ⬜ |
| E5 | All CTAs open `https://selar.com/525zm7235j` with UTM parameters | ⬜ |
| E6 | USD/GHS toggle updates every price and persists after reload | ⬜ |
| E7 | “Listen” button starts and stops speech on a real phone | ⬜ |
| E8 | Add to Home Screen on iOS Safari and Android Chrome; app opens full screen with the SG icon | ⬜ |
| E9 | Offline: load once, disable network, reload — cached page appears | ⬜ |
| E10 | Mobile layout: sticky CTA visible, no horizontal scroll, buttons tappable | ⬜ |
| E11 | Keyboard navigation and focus states work | ⬜ |
| E12 | No secrets in Git: `git grep -E 'BREVO_API_KEY|SELAR_WEBHOOK_SECRET'` returns only template names | ⬜ |
| E12b | Test private application: valid submit returns `route: private`, missing name/phone/notes/segment are rejected, no price is shown | ⬜ |
| E12c | Test PDF gate: nothing revealed before submit; missing name/email/phone rejected; downloaded PDF opens and shows the reader's name and SystemsGabochie brand; ecosystem CTAs appear | ⬜ |
| E13 | At 09:00 UTC, announce; watch logs and Brevo contacts | ⬜ |
| E14 | T+1h: report clicks, leads, sales, errors | ⬜ |
| E15 | T+24h: send launch report | ⬜ |

---

## F. Known gaps to be honest about

1. **No testimonials or social proof yet.** Trust section uses guarantee, secure checkout, transparent presale disclosure, and real support. Do not fabricate quotes.
2. **No email sequence exists inside Brevo yet.** The full copy for all four automations is in `BREVO_EMAIL_SEQUENCE.md` and needs to be built manually.
3. **Currency conversion is display-only.** The free public rate API has a static fallback; Selar charges USD.
4. **Selar webhook capability is unconfirmed.** The fallback form is live and safe.
5. **`sys@gabochie.com` must exist before go-live.** This is the single hardest blocker.
