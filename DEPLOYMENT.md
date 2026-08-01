# Deployment guide — Grazing Concepts

This site deploys to **Vercel**. It is a static Astro build plus **one serverless
function** (`api/contact.ts`) that powers the contact form via **Resend** (email)
and **Cloudflare Turnstile** (spam protection).

```
Browser ──POST /api/contact (JSON)──▶ Vercel Function ──▶ Turnstile verify
                                                     └──▶ Resend ──▶ CONTACT_TO inbox
Static pages (dist/) ─────────────────▶ Vercel CDN
```

You will do this once, in order:

1. [Resend](#1-resend-email-delivery) — get an API key and verify a sending domain
2. [Cloudflare Turnstile](#2-cloudflare-turnstile-spam-protection) — get a key pair
3. [Deploy to Vercel](#3-deploy-to-vercel) — CLI or Git
4. [Set environment variables](#4-environment-variables) — then redeploy
5. [Add the custom domain](#5-custom-domain)
6. [Verify](#6-verify-the-contact-form) the contact form end-to-end

> **Just want the site up first?** Skip steps 1–2, deploy (step 3), and the pages
> render immediately. The contact form needs the env vars from step 4 to send mail.

---

## Prerequisites

- **Node.js 18+** and npm (`node -v`).
- A **Vercel** account — <https://vercel.com/signup> (free Hobby plan is fine).
- A **Resend** account — <https://resend.com> (free tier is fine).
- A **Cloudflare** account — <https://dash.cloudflare.com> (Turnstile is free).
- Access to **DNS** for `grazingconcepts.africa` (to verify the Resend sender and,
  optionally, point the domain at Vercel).

Confirm the build is healthy before deploying:

```bash
npm install
npm run build      # runs astro check + astro build; must finish with 0 errors
```

---

## 1. Resend (email delivery)

1. Sign in to Resend → **API Keys** → **Create API Key**. Copy it (starts with
   `re_…`). This becomes `RESEND_API_KEY`. Keep it secret.
2. Resend → **Domains** → **Add Domain** → enter `grazingconcepts.africa`.
3. Resend shows a set of **DNS records** (SPF `TXT`, DKIM `TXT`/`CNAME`, and a
   `MX` for the bounce subdomain). Add each one in your DNS provider, then click
   **Verify** in Resend. Verification usually completes within minutes.
4. Your sender address must be **on that verified domain**, e.g.
   `Grazing Concepts <enquiries@grazingconcepts.africa>`. This becomes
   `CONTACT_FROM`.

> **Test before the domain is verified:** use
> `CONTACT_FROM="Grazing Concepts <onboarding@resend.dev>"`. Resend's shared test
> domain sends immediately, but only delivers to the address that owns the Resend
> account — fine for a smoke test, not for production.

`CONTACT_TO` is simply the inbox that should receive enquiries, e.g.
`grazingconceptszw@gmail.com` (any address — it does **not** need to be on the
verified domain).

---

## 2. Cloudflare Turnstile (spam protection)

1. Cloudflare dashboard → **Turnstile** → **Add widget**.
2. Name it (e.g. "Grazing Concepts contact"), and add the hostnames it may run on:
   `grazingconcepts.africa` and `localhost` (for local testing).
3. Cloudflare gives you two keys:
   - **Site Key** → `PUBLIC_TURNSTILE_SITE_KEY` (public; embedded in the page).
   - **Secret Key** → `TURNSTILE_SECRET_KEY` (server-side; keep secret).

> If you skip Turnstile, leave both keys empty. The widget won't render and the
> function won't require verification. You can add it later without code changes —
> just set the two variables and redeploy.

---

## 3. Deploy to Vercel

Vercel auto-detects Astro (build `npm run build`, output `dist`) and deploys the
top-level `api/` directory as serverless functions. **No adapter or extra config
is needed** — `vercel.json` (already in the repo) just sets clean URLs.

### Option A — Vercel CLI (fastest)

```bash
npm i -g vercel        # install/update the CLI
vercel login           # authenticate in the browser
vercel                 # from the project root: links/creates the project + PREVIEW deploy
vercel --prod          # promote to PRODUCTION
```

On the first `vercel` run, accept the detected settings (Framework: **Astro**,
Build: `npm run build`, Output: `dist`).

### Option B — Git + dashboard (best for ongoing work)

```bash
git init && git add -A && git commit -m "Grazing Concepts website"
# create a repo on GitHub/GitLab/Bitbucket and push, then:
```

In the Vercel dashboard → **Add New → Project → Import** the repo → **Deploy**.
Every push to the default branch then deploys to production, and every other
branch/PR gets its own preview URL.

---

## 4. Environment variables

Set these in **Vercel → your Project → Settings → Environment Variables**, for the
**Production** (and ideally **Preview**) environments. Mark the secrets as
*Sensitive*.

| Variable | Type | Example / notes |
|---|---|---|
| `RESEND_API_KEY` | Secret | `re_…` (from step 1) |
| `CONTACT_FROM` | Plain | `Grazing Concepts <enquiries@grazingconcepts.africa>` (verified sender) |
| `CONTACT_TO` | Plain | `grazingconceptszw@gmail.com` |
| `TURNSTILE_SECRET_KEY` | Secret | Turnstile secret (from step 2) |
| `ALLOWED_ORIGIN` | Plain | `https://grazingconcepts.africa` (comma-separate to allow more) |
| `PUBLIC_TURNSTILE_SITE_KEY` | Plain (build) | Turnstile **site** key (from step 2) |

Or via the CLI:

```bash
vercel env add RESEND_API_KEY production
vercel env add CONTACT_FROM production
vercel env add CONTACT_TO production
vercel env add TURNSTILE_SECRET_KEY production
vercel env add ALLOWED_ORIGIN production
vercel env add PUBLIC_TURNSTILE_SITE_KEY production
```

> **Important:** `PUBLIC_TURNSTILE_SITE_KEY` is read at **build time** (Astro bakes
> it into the page). After adding or changing it you must **redeploy** for it to
> take effect. The server-side vars are read at request time, but a redeploy is
> still the clean way to apply everything:

```bash
vercel --prod        # redeploy production with the new variables
```

(If you deploy via Git, just push a commit or hit **Redeploy** in the dashboard.)

---

## 5. Custom domain

1. Vercel → Project → **Settings → Domains → Add** → `grazingconcepts.africa`
   (and `www.grazingconcepts.africa` if wanted).
2. Follow Vercel's instructions to point DNS at Vercel — either an `A` record to
   Vercel's IP, or a `CNAME` for `www`, or delegate the domain's nameservers.
3. Make sure `ALLOWED_ORIGIN` matches the final production URL exactly
   (scheme + host, no trailing slash), e.g. `https://grazingconcepts.africa`.
4. The site URL in `astro.config.mjs` (`site:`) is already
   `https://grazingconcepts.africa`, so the sitemap, RSS and canonical URLs are
   correct. Update it there if the production domain ever changes.

---

## 6. Verify the contact form

1. Open the deployed **/contact** page.
2. If Turnstile is configured, the widget should appear above the button.
3. Submit a test enquiry. On success the form is replaced by an inline thank-you
   message; the enquiry arrives at `CONTACT_TO`, and you can hit **Reply** to
   answer the sender (when they provided an email).
4. If it fails, check **Vercel → Project → Logs** (or `vercel logs <url>`) for the
   function output — see [Troubleshooting](#troubleshooting).

---

## Local development

```bash
cp .env.local.example .env.local   # fill in the keys you have
npx vercel dev                     # serves the site + /api/contact together
```

- `.env.local` is git-ignored; the function also reads it directly for local runs.
- Leave `TURNSTILE_SECRET_KEY` / `PUBLIC_TURNSTILE_SITE_KEY` empty locally to skip
  Turnstile entirely.
- Add your local origin to `ALLOWED_ORIGIN` (the example already includes
  `http://localhost:3000` and `http://localhost:4321`).
- For static-only preview without the function, `npm run build && npm run preview`.

---

## Redeploys, rollbacks, promotions

- **Redeploy:** `vercel --prod`, or push a commit, or **Redeploy** in the dashboard.
- **Rollback:** Vercel → Project → **Deployments** → pick a previous good
  deployment → **Promote to Production** (instant).
- **Preview a change:** open a PR (Git flow) — Vercel comments a preview URL.

---

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Form shows the error message every time | Missing/incorrect env vars | Confirm all six vars are set for the **Production** env, then redeploy |
| `origin_not_allowed` in logs | `ALLOWED_ORIGIN` doesn't match the request origin | Set it to the exact production URL (`https://…`, no trailing slash); add localhost for local |
| `turnstile_failed` in logs | Site/secret key mismatch, or hostname not allowed in the Turnstile widget | Verify the key pair and that the domain is listed on the widget |
| `server_misconfigured` in logs | One of `RESEND_API_KEY` / `CONTACT_FROM` / `CONTACT_TO` missing | Set them and redeploy |
| `send_failed` in logs | Resend rejected the send | Usually an unverified `CONTACT_FROM` domain — verify it in Resend, or test with `onboarding@resend.dev` |
| Turnstile widget doesn't appear | `PUBLIC_TURNSTILE_SITE_KEY` unset at build time | Set it and **redeploy** (it's baked at build) |
| Email never arrives but no error | Delivered to spam, or wrong `CONTACT_TO` | Check spam; confirm the recipient address |

Function logs: **Vercel dashboard → Project → Logs**, or `vercel logs <deployment-url>`.

---

## What each file does

| File | Role |
|---|---|
| `api/contact.ts` | Vercel serverless function: validates + Turnstile-verifies + emails via Resend |
| `vercel.json` | Vercel config (`cleanUrls`, `trailingSlash: false`) |
| `.env.local.example` | Template for local env vars (copy to `.env.local`) |
| `astro.config.mjs` | `site:` URL used for sitemap / RSS / canonical links |
| `src/pages/contact.astro` | The form UI + client submit script + Turnstile widget |
