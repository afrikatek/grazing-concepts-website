# Grazing Concepts — website

Production website for **Grazing Concepts**, a training, consultancy and monitoring
company in regenerative agriculture and environmental management, based in Gweru,
Zimbabwe.

Built with **Astro 5** (static output) · **Tailwind CSS v4** · self-hosted
**Archivo** + **Newsreader** fonts · content-collection blog · sitemap + RSS.

---

## Quick start

```bash
npm install
npm run dev        # local dev at http://localhost:4321
npm run build      # type-checks (astro check) then builds to ./dist
npm run preview    # serve the production build locally
```

`npm run build` runs `astro check` first, so a green build means the whole site —
including the type-safe blog collection — is sound.

---

## Adding a journal post (the only thing you need day to day)

1. Create a new Markdown file in **`src/content/journal/`**, e.g.
   `src/content/journal/my-new-post.md`. **The file name becomes the URL**
   (`/journal/my-new-post`).
2. Copy the frontmatter block below, edit the fields, and write the post under it
   in normal Markdown.
3. Commit and push. That's it — the index, category filters, RSS feed, sitemap and
   "related posts" all update automatically.

```markdown
---
title: 'Your headline'
description: 'One or two sentences shown on cards and in search results.'
pubDate: 2026-08-01
category: 'Practice' # Practice | Monitoring | Community | Livestock | Wildlife | Markets
author: 'Mupenyu Mberi'
heroImage: '/images/my-photo.jpg' # a file in /public, or an https:// URL
heroAlt: 'Plain-language description of the photo for screen readers.'
readingTime: '5 min'
featured: false # set true on ONE post to feature it at the top of the journal
draft: false # true hides it from the built site
---

Write the post here. Use `>` block quotes for the Newsreader italic pull-quotes,
`##` for section headings, **bold**, lists — all standard Markdown.
```

- **Categories are fixed** (the six above). To add a new one, extend the `category`
  enum in `src/content.config.ts`.
- A post with `draft: true` is excluded from the build, RSS and sitemap.

---

## Where everything lives

| Thing | File |
|---|---|
| All contact details / NAP, nav, partners, courses, team | `src/data/site.ts` |
| Photography sources (swap Unsplash → real photos here) | `src/data/images.ts` |
| Brand tokens, type scale, buttons | `src/styles/global.css` |
| Blog schema | `src/content.config.ts` |
| Blog posts | `src/content/journal/*.md` |
| Page components | `src/components/` |
| Pages | `src/pages/` |

> **No contact details are hard-coded in components.** Change a phone number or
> address once in `src/data/site.ts` and it updates everywhere, including the
> structured data (JSON-LD) and the map.

---

## Imagery

The client's field photographs and logo are in place (`/public`, optimised from
the originals in `/sources`) and mapped in `src/data/images.ts`:

| Slot | File |
|---|---|
| Home hero (the herd) | `public/cattle-herd.jpeg` |
| Biomonitoring band | `public/biomonitoring.jpeg` |
| Goats / kraal | `public/goats-kraal.jpeg` |
| Recovered veld (grass close-up) | `public/veld-grass.jpeg` |
| Recovered veld (tall grassland) | `public/veld-tall-grass.jpeg` |
| Brand seal (header/footer/favicon) | `public/logo.jpeg` (clipped to a circle) |

**Still placeholders** (swap when available):

| Placeholder | Replace with | Referenced in |
|---|---|---|
| `public/team/*.svg` | real `public/team/*.jpg` portraits | `src/data/site.ts` (`team[].image`) |
| `public/og.svg` | `public/og.png` (1200×630 share card) | `src/layouts/BaseLayout.astro` (`ogImage`) |
| Partner name text | official logo lockups at `public/partners/*.svg` | `src/components/Partners.astro` |

The "One fence line, two managements" block (`src/components/Comparison.astro`)
currently uses the two veld photos; for maximum impact replace them with a
**matched pair from one monitored site** — same transect, same month, different
year. It carries a `TODO` to that effect.

Credit photographers on the `/credits` page as needed.

---

## Contact form (Vercel Function + Resend + Turnstile)

The contact form (`/contact`) submits JSON to a **Vercel Function**
(`api/contact.ts`) that verifies **Cloudflare Turnstile**, then emails the enquiry
via **Resend**. On success the form shows an inline thank-you (with a WhatsApp
fallback); on failure it shows a retry + WhatsApp message. The function also
enforces an **origin allowlist** and a **honeypot** field.

**Environment variables** (Vercel → Project → *Settings → Environment Variables*;
copy `.env.local.example` → `.env.local` for local dev):

| Variable | Scope | Value |
|---|---|---|
| `RESEND_API_KEY` | Server (Secret) | key from resend.com/api-keys |
| `CONTACT_FROM` | Server | verified Resend sender, e.g. `Grazing Concepts <enquiries@grazingconcepts.africa>` |
| `CONTACT_TO` | Server | inbox for enquiries, e.g. `grazingconceptszw@gmail.com` |
| `TURNSTILE_SECRET_KEY` | Server (Secret) | Cloudflare Turnstile secret |
| `ALLOWED_ORIGIN` | Server | `https://grazingconcepts.africa` (comma-separate for more) |
| `PUBLIC_TURNSTILE_SITE_KEY` | Build (public) | Cloudflare Turnstile **site** key |

- **Resend sender:** add your domain in Resend and paste its SPF/DKIM records into
  your DNS. Until verified, test with `CONTACT_FROM="Grazing Concepts <onboarding@resend.dev>"`.
- **Turnstile:** create a widget at Cloudflare → Turnstile to get the site +
  secret key pair. If `PUBLIC_TURNSTILE_SITE_KEY` is unset the widget is skipped
  and (with no `TURNSTILE_SECRET_KEY`) the server skips verification — handy for
  local dev.

**Local testing:**

```bash
cp .env.local.example .env.local   # fill in the keys
npx vercel dev                     # runs the Astro build + /api function together
```

> The `/journal` newsletter box is separate and still uses Formspree/`mailto:`
> via `PUBLIC_FORMSPREE_ENDPOINT` (optional).

---

## Deploying (Vercel)

> **Full step-by-step: [`DEPLOYMENT.md`](./DEPLOYMENT.md)** — Resend + Turnstile
> setup, environment variables, custom domain, verification and troubleshooting.

The site is static Astro plus one Vercel serverless function (`api/contact.ts`) —
Vercel auto-detects Astro (build `npm run build`, output `dist`) and deploys the
`/api` directory as functions. No adapter needed.

```bash
npm i -g vercel
vercel            # first run links/creates the project, deploys a preview
vercel --prod     # production
```

Then set the environment variables from the table above in the Vercel dashboard
(or `vercel env add …`) and redeploy. Or connect the Git repo in the Vercel
dashboard for automatic deploys with per-branch previews.

`vercel.json` sets `cleanUrls` + `trailingSlash: false`. Set the production URL in
`astro.config.mjs` (`site:`) so the sitemap, RSS and canonical URLs are correct —
currently `https://grazingconcepts.africa`.

---

## Map

The contact map is a keyless OpenStreetMap embed — no API key required. The plot
coordinates live in `src/data/site.ts` (`site.geo`); drop in the exact surveyed
coordinates there. A Leaflet + OSM-tiles alternative (for a custom pin style) is
left commented in `src/components/Map.astro`.

---

## Accessibility & performance notes

- Semantic landmarks, skip link, visible Moss focus rings, real alt text
  throughout, keyboard-navigable nav and form.
- Client-side JavaScript is limited to the mobile nav drawer toggle, the contact
  form submit (fetch + Turnstile widget on `/contact` only), and the lazy map
  iframe. Everything else is static HTML/CSS — built to hit Lighthouse ≥ 95.
- No rounded corners, gradients or drop shadows: separation is hairlines, colour
  fields and photography, per the brand.
