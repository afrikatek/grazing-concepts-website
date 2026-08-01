// Vercel Function (Node.js): POST /api/contact
// Validates a contact-form submission and emails it to CONTACT_TO via Resend,
// with Cloudflare Turnstile spam protection and an origin allowlist.
//
// Required env vars (set per Vercel project environment):
//   RESEND_API_KEY        - server secret
//   CONTACT_FROM          - verified Resend sender, e.g. "Grazing Concepts <enquiries@grazingconcepts.africa>"
//   CONTACT_TO            - recipient, e.g. grazingconceptszw@gmail.com
//   TURNSTILE_SECRET_KEY  - server secret (omit to skip Turnstile verification locally)
//   ALLOWED_ORIGIN        - e.g. https://grazingconcepts.africa (comma-separate to allow multiple)
//
// The matching public site key lives in PUBLIC_TURNSTILE_SITE_KEY (build-time,
// exposed to the browser by Astro).

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { VercelRequest, VercelResponse } from '@vercel/node';

// Why: `vercel dev` doesn't always inject `.env.local` into the function process.
// This loader fills the gap for local dev and never overrides existing env vars.
(function loadDotEnvLocal() {
  const path = join(process.cwd(), '.env.local');
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (!m) continue;
    const [, key, raw] = m;
    if (process.env[key] !== undefined) continue;
    process.env[key] = raw.replace(/^"(.*)"$|^'(.*)'$/, (_m: string, a?: string, b?: string) => a ?? b ?? '');
  }
})();

const MAX = { name: 120, contact: 200, need: 100, land: 200, message: 5000 };

const CONTROL_CHARS = /[\x00-\x1F\x7F]/g;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const clean = (v: unknown, max: number): string => {
  if (typeof v !== 'string') return '';
  const s = v.replace(CONTROL_CHARS, ' ').trim();
  return s.length > max ? s.slice(0, max) : s;
};

const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
};
const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => HTML_ESCAPES[c]);

async function verifyTurnstile(token: string, secret: string, ip: string) {
  const body = new URLSearchParams();
  body.set('secret', secret);
  body.set('response', token);
  if (ip) body.set('remoteip', ip);
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body,
  });
  if (!res.ok) return false;
  const data = (await res.json()) as { success?: boolean };
  return data?.success === true;
}

function originAllowed(origin: string, allowedCsv: string) {
  if (!origin || !allowedCsv) return false;
  return allowedCsv.split(',').map((s) => s.trim()).filter(Boolean).includes(origin);
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).send('Method Not Allowed');
  }

  const env = {
    RESEND_API_KEY: process.env.RESEND_API_KEY?.trim(),
    CONTACT_FROM: process.env.CONTACT_FROM?.trim(),
    CONTACT_TO: process.env.CONTACT_TO?.trim(),
    TURNSTILE_SECRET_KEY: process.env.TURNSTILE_SECRET_KEY?.trim(),
    ALLOWED_ORIGIN: process.env.ALLOWED_ORIGIN?.trim(),
  };

  const origin = (req.headers.origin as string) || '';
  if (env.ALLOWED_ORIGIN && !originAllowed(origin, env.ALLOWED_ORIGIN)) {
    return res.status(403).json({ ok: false, error: 'origin_not_allowed' });
  }

  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return res.status(400).json({ ok: false, error: 'bad_request' });
  }

  // Honeypot: bots fill hidden fields; humans don't see this one.
  if (clean(body.website, 1) !== '') {
    return res.status(200).json({ ok: true });
  }

  const fields = {
    name: clean(body.name, MAX.name),
    contact: clean(body.contact, MAX.contact),
    need: clean(body.need, MAX.need),
    land: clean(body.land, MAX.land),
    message: clean(body.message, MAX.message),
  };

  if (!fields.name || !fields.contact) {
    return res.status(400).json({ ok: false, error: 'missing_or_invalid_fields' });
  }

  if (env.TURNSTILE_SECRET_KEY) {
    const token = clean(body['cf-turnstile-response'], 4000);
    const ip =
      (req.headers['cf-connecting-ip'] as string) ||
      (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
      '';
    const ok = token && (await verifyTurnstile(token, env.TURNSTILE_SECRET_KEY, ip));
    if (!ok) return res.status(400).json({ ok: false, error: 'turnstile_failed' });
  }

  if (!env.RESEND_API_KEY || !env.CONTACT_FROM || !env.CONTACT_TO) {
    console.error('Contact form misconfigured: missing RESEND_API_KEY / CONTACT_FROM / CONTACT_TO');
    return res.status(500).json({ ok: false, error: 'server_misconfigured' });
  }

  const rows: [string, string][] = [
    ['Name', fields.name],
    ['Phone or email', fields.contact],
    ['What they need', fields.need || '—'],
    ['Land (district / ha / herd)', fields.land || '—'],
  ];

  const text =
    rows.map(([k, v]) => `${k}: ${v}`).join('\n') + `\n\nMessage:\n${fields.message || '—'}`;

  const html = `
    <div style="font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;color:#2B291F;line-height:1.6">
      <h2 style="color:#100F0B;margin:0 0 16px">New website enquiry</h2>
      <table style="border-collapse:collapse;width:100%;max-width:560px">
        <tbody>
          ${rows
            .map(
              ([k, v]) =>
                `<tr><td style="padding:8px 16px 8px 0;color:#6B4A1C;width:200px">${escapeHtml(k)}</td><td style="padding:8px 0"><strong>${escapeHtml(v)}</strong></td></tr>`
            )
            .join('')}
        </tbody>
      </table>
      <h3 style="color:#100F0B;margin:24px 0 8px;font-size:13px;letter-spacing:0.06em;text-transform:uppercase">Message</h3>
      <p style="margin:0;white-space:pre-wrap;color:#2B291F">${escapeHtml(fields.message || '—')}</p>
    </div>
  `;

  const resendRes = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      authorization: `Bearer ${env.RESEND_API_KEY}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      from: env.CONTACT_FROM,
      to: [env.CONTACT_TO],
      // Reply straight to the enquirer when they gave an email address.
      reply_to: EMAIL_RE.test(fields.contact) ? fields.contact : undefined,
      subject: `Website enquiry — ${fields.name}`,
      text,
      html,
    }),
  });

  if (!resendRes.ok) {
    const detail = await resendRes.text().catch(() => '');
    console.error('Resend failed', resendRes.status, detail);
    return res.status(502).json({ ok: false, error: 'send_failed' });
  }

  return res.status(200).json({ ok: true });
}
