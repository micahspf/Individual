'use client';

import { useEffect, useRef, useState } from 'react';

const INPUT_CLASS =
  'w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-400 focus:border-pink-500/50 focus:outline-none';

export type RequestType = 'product' | 'ai' | 'unsure';

const REQUEST_TYPES: { value: RequestType; label: string }[] = [
  { value: 'product', label: 'Personalized product' },
  { value: 'ai', label: 'AI tool or automation' },
  { value: 'unsure', label: 'Not sure yet' },
];

const PLACEHOLDERS: Record<RequestType, string> = {
  product:
    'What to personalize (names, monogram, date, message), size, material, quantity, and target date…',
  ai: 'The task you keep repeating, the apps involved, roughly how often, and what a good result looks like…',
  unsure: 'Describe what you need and roughly when you need it — we will work out the details.',
};

export default function RequestForm({
  initialType = 'product',
  context = '',
}: {
  /** Which option starts selected. */
  initialType?: RequestType;
  /** Sent under the visitor's message, e.g. their answers from the fit quiz. */
  context?: string;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  /** Honeypot: hidden from people, filled by bots. */
  const [website, setWebsite] = useState('');
  /** When the form first rendered — the API ignores sends under ~2 seconds. */
  const [renderedAt] = useState(() => performance.now());
  const [message, setMessage] = useState('');
  const [requestType, setRequestType] = useState<RequestType>(initialType);
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [error, setError] = useState('');
  /** Direct-contact routes returned by the API when delivery fails. */
  const [fallback, setFallback] = useState<{
    phone: string;
    email: string;
    mailto: string;
  } | null>(null);

  // The confirmation is much shorter than the form, so without this the page
  // collapses under a phone visitor and leaves them looking at the footer.
  const confirmation = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (status !== 'sent') return;
    confirmation.current?.focus({ preventScroll: true });
    confirmation.current?.scrollIntoView({ block: 'nearest' });
  }, [status]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() && !phone.trim()) {
      setError('Add an email or a phone number so we can reply.');
      setStatus('error');
      return;
    }
    if (!message.trim()) {
      setError('Tell us what you need.');
      setStatus('error');
      return;
    }
    setStatus('sending');
    setError('');
    setFallback(null);

    try {
      const res = await fetch('/api/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          phone,
          message: context ? `${message.trim()}\n\n${context}` : message,
          requestType,
          company_website: website,
          filled_ms: Math.round(performance.now() - renderedAt),
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || 'Something went wrong. Please try again.');
        // Keep whatever they typed — they may need it for the mailto fallback.
        if (data.fallback) setFallback(data.fallback);
        setStatus('error');
        return;
      }

      setStatus('sent');
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch {
      setError('Could not reach the server. Please check your connection and try again.');
      setStatus('error');
    }
  }

  if (status === 'sent') {
    return (
      <div
        ref={confirmation}
        tabIndex={-1}
        className="glass-pink scroll-my-24 p-8 text-center focus:outline-none"
      >
        <div className="mb-2 text-2xl" aria-hidden="true">✓</div>
        <p className="font-medium">Request received</p>
        <p className="mt-1 text-sm text-zinc-300">
          We’ll reply with a quote and timeline. Nothing is built or produced until you
          approve it.
        </p>
        <button
          type="button"
          onClick={() => setStatus('idle')}
          className="mt-4 text-sm text-pink-400 hover:text-pink-300"
        >
          Send another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="relative space-y-4">
      <fieldset>
        <legend className="mb-1.5 block text-sm text-zinc-400">What is this for?</legend>
        <div className="flex flex-wrap gap-2">
          {REQUEST_TYPES.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => setRequestType(t.value)}
              aria-pressed={requestType === t.value}
              className={`rounded-full border px-4 py-2 text-sm transition ${
                requestType === t.value
                  ? 'border-pink-500/60 bg-pink-500/15 text-pink-200'
                  : 'border-white/10 bg-white/5 text-zinc-400 hover:border-white/25 hover:text-zinc-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </fieldset>

      <div>
        <label className="mb-1.5 block text-sm text-zinc-400" htmlFor="rf-name">
          Your name (optional)
        </label>
        <input
          id="rf-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-400 focus:border-pink-500/50 focus:outline-none"
          placeholder="Your name"
        />
      </div>
      <div>
        <label className="mb-1.5 block text-sm text-zinc-400" htmlFor="rf-email">
          Email
        </label>
        <input
          id="rf-email"
          type="email"
          autoComplete="email"
          aria-describedby="rf-contact-hint rf-error"
          aria-invalid={status === 'error' && !email.trim() && !phone.trim()}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-400 focus:border-pink-500/50 focus:outline-none"
          placeholder="you@email.com"
        />
      </div>
      <div>
        <label className="mb-1.5 block text-sm text-zinc-400" htmlFor="rf-phone">
          Phone (we&apos;ll call or text back)
        </label>
        <input
          id="rf-phone"
          type="tel"
          autoComplete="tel"
          aria-describedby="rf-contact-hint rf-error"
          aria-invalid={status === 'error' && !email.trim() && !phone.trim()}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className={INPUT_CLASS}
          placeholder="256-555-0123"
        />
        <p id="rf-contact-hint" className="mt-1.5 text-xs text-zinc-400">
          Email or phone, whichever you prefer. One is enough.
        </p>
      </div>
      {/* Honeypot: off-screen and skipped by keyboard and autofill. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="rf-company-website">Company website</label>
        <input
          id="rf-company-website"
          name="company_website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>
      <div>
        <label className="mb-1.5 block text-sm text-zinc-400" htmlFor="rf-message">
          What do you need? *
        </label>
        <textarea
          id="rf-message"
          required
          aria-describedby="rf-error"
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full resize-none rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-400 focus:border-pink-500/50 focus:outline-none"
          placeholder={PLACEHOLDERS[requestType]}
        />
        {context && (
          <p className="mt-1.5 text-xs text-zinc-400">Your quiz answers will be sent too.</p>
        )}
      </div>

      {/* Always rendered so screen readers announce errors as they appear. */}
      <p id="rf-error" aria-live="assertive" className="text-sm text-pink-300 empty:hidden">
        {status === 'error' && error && !fallback ? error : ''}
      </p>

      {status === 'error' && fallback && (
        <div
          role="alert"
          className="rounded-2xl border border-pink-400/30 bg-pink-500/5 p-5"
        >
          <p className="text-sm font-medium text-pink-200">{error}</p>
          <p className="mt-1.5 text-sm text-zinc-400">
            What you typed is still in the form — nothing was lost.
          </p>
          <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <a
              href={fallback.mailto}
              className="btn-pill-pink inline-block px-6 py-3 text-center text-sm"
            >
              Send it as an email
            </a>
            <a
              href={`tel:+1${fallback.phone.replace(/\D/g, '')}`}
              className="inline-block rounded-full border border-white/15 bg-white/5 px-6 py-3 text-center text-sm font-medium text-zinc-100 transition hover:border-[#ffe14a]/40 hover:bg-[#ffe14a]/10"
            >
              Call {fallback.phone}
            </a>
          </div>
          <p className="mt-3 break-words text-xs text-zinc-400">
            Or write to{' '}
            <a href={`mailto:${fallback.email}`} className="text-pink-300">
              {fallback.email}
            </a>
          </p>
        </div>
      )}

      <button
        type="submit"
        disabled={status === 'sending'}
        className="btn-pill-pink w-full py-3.5 disabled:opacity-60"
      >
        {status === 'sending' ? 'Sending…' : 'Request quote'}
      </button>
      <p className="text-center text-xs text-zinc-400">
        Micah or Emma replies within one business day.
      </p>
    </form>
  );
}
