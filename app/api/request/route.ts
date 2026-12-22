import { NextRequest, NextResponse } from 'next/server';
import { notifyFounder } from '@/lib/email';

/**
 * POST /api/request
 * Commission and AI project requests from the site request form, plus the
 * footer's shop-reopening signup (requestType "subscribe").
 * Body: { message: string, email?: string, phone?: string, name?: string,
 *         requestType?: string, company_website?: string, filled_ms?: number }
 * At least one of email or phone is required.
 */

const REQUEST_TYPES: Record<string, string> = {
  product: 'Personalized product',
  ai: 'AI tool or automation',
  unsure: 'Not sure yet',
  // Footer signup (components/ui/EmailCapture.tsx) — a waitlist for the shop
  subscribe: 'Shop reopening list',
};

const MAX_NAME = 120;
const MAX_EMAIL = 200;
const MAX_PHONE = 40;
const MAX_MESSAGE = 5000;

/** Plain shape check — one @, a dot in the domain, no spaces. */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Submissions faster than this after the form rendered are almost always bots. */
const MIN_FILL_MS = 2000;

/**
 * Best-effort rate limit: 5 requests per IP per 10 minutes.
 * In-memory, so on serverless it is per instance — a cold start or a second
 * instance resets it. Enough to blunt a single noisy script, nothing more.
 */
const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const hits = new Map<string, number[]>();

function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  // Keep the map from growing without bound on a long-lived instance
  if (hits.size > 1000) {
    for (const [key, times] of hits) {
      if (times.every((t) => now - t >= RATE_WINDOW_MS)) hits.delete(key);
    }
  }
  return recent.length > RATE_LIMIT;
}

/** US numbers only: 10 digits, or 11 starting with 1. Returns 256-590-6534 style, or null. */
function normalisePhone(raw: string) {
  let digits = raw.replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('1')) digits = digits.slice(1);
  if (digits.length !== 10) return null;
  return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
}

/** Same numbers shown in the footer and on /contact. */
const CONTACT_PHONE = '256-590-6534';
const CONTACT_EMAIL = 'madebyindividual@gmail.com';

/**
 * A mailto the visitor can send themselves, pre-filled with what they typed.
 * Used only when delivery fails — better than asking them to retype it.
 */
function fallbackMailto(typeLabel: string, name: string, phone: string, message: string) {
  const subject = `Request — ${typeLabel}`;
  const body = [`Name: ${name}`, `Phone: ${phone}`, '', message].join('\n');
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;
}

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    if (rateLimited(ip)) {
      return NextResponse.json(
        { error: `Too many requests. Please call ${CONTACT_PHONE} instead.` },
        { status: 429 }
      );
    }

    const body = await req.json();
    const { email, phone, message, name, requestType, company_website, filled_ms } =
      body ?? {};

    // Honeypot and timing check: pretend it worked so bots learn nothing.
    // filled_ms is only sent by the quote form; the footer signup omits it. It is
    // measured in the browser because comparing the visitor's clock with ours threw
    // away real enquiries from anyone whose clock ran a few seconds fast.
    if (typeof company_website === 'string' && company_website.trim()) {
      return NextResponse.json({ ok: true });
    }
    if (typeof filled_ms === 'number' && filled_ms < MIN_FILL_MS) {
      return NextResponse.json({ ok: true });
    }

    const rawEmail = typeof email === 'string' ? email.trim() : '';
    const rawPhone = typeof phone === 'string' ? phone.trim() : '';

    if (!rawEmail && !rawPhone) {
      return NextResponse.json(
        { error: 'Add an email or a phone number so we can reply' },
        { status: 400 }
      );
    }
    if (rawEmail.length > MAX_EMAIL || rawPhone.length > MAX_PHONE) {
      return NextResponse.json({ error: 'Request is too long' }, { status: 400 });
    }
    if (rawEmail && !EMAIL_RE.test(rawEmail)) {
      return NextResponse.json({ error: 'That email does not look right' }, { status: 400 });
    }
    const cleanPhone = rawPhone ? normalisePhone(rawPhone) : null;
    if (rawPhone && !cleanPhone) {
      return NextResponse.json(
        { error: 'Use a 10-digit US phone number' },
        { status: 400 }
      );
    }
    if (!message || typeof message !== 'string' || !message.trim()) {
      return NextResponse.json({ error: 'Tell us what you need' }, { status: 400 });
    }
    if (message.length > MAX_MESSAGE) {
      return NextResponse.json({ error: 'Request is too long' }, { status: 400 });
    }

    const typeLabel = REQUEST_TYPES[requestType] ?? REQUEST_TYPES.unsure;
    const cleanName =
      typeof name === 'string' && name.trim() ? name.trim().slice(0, MAX_NAME) : 'Not given';
    const cleanEmail = rawEmail || 'Not given';
    const phoneLine = cleanPhone ?? 'Not given';

    // Founder gets the request type in the subject so it triages at a glance
    const result = await notifyFounder(
      `Request — ${typeLabel}`,
      [
        `Type:  ${typeLabel}`,
        `Name:  ${cleanName}`,
        `Email: ${cleanEmail}`,
        `Phone: ${phoneLine}`,
        '',
        message.trim(),
      ].join('\n')
    );

    // Without a key the helper only logs. Fine locally, a lost lead in production.
    if (!result.success) {
      // Log the whole request, not just the address — this is the only copy left,
      // and a lead nobody can read is the same as a lead nobody received.
      console.error(
        'Request notification failed — lead not delivered. Full request follows:',
        JSON.stringify({
          type: typeLabel,
          name: cleanName,
          email: cleanEmail,
          phone: phoneLine,
          message: message.trim(),
          at: new Date().toISOString(),
        })
      );

      if (process.env.NODE_ENV === 'production') {
        // Still a 502 — nothing here pretends the send worked — but the visitor
        // leaves with two routes that do not depend on our email working.
        return NextResponse.json(
          {
            error: 'That did not send. Here are two ways to reach me directly.',
            fallback: {
              phone: CONTACT_PHONE,
              email: CONTACT_EMAIL,
              mailto: fallbackMailto(typeLabel, cleanName, phoneLine, message.trim()),
            },
          },
          { status: 502 }
        );
      }
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Request route error:', error);
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
  }
}
