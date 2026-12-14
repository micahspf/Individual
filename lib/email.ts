/** Escape visitor text before it goes into email HTML. */
export function escapeHtml(text: string) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function sendEmail({
  to,
  subject,
  html,
  text,
}: {
  to: string;
  subject: string;
  html: string;
  /** Plain-text version for clients that skip HTML. */
  text?: string;
}) {
  // Safe when Resend is not installed or key is missing
  if (!process.env.RESEND_API_KEY) {
    console.log('Email skipped (no RESEND_API_KEY):', { to, subject });
    return { success: false, error: 'No API key' };
  }

  try {
    const { Resend } = await import('resend');
    const resend = new Resend(process.env.RESEND_API_KEY);

    // The Resend SDK does not throw when the API rejects a send (bad key,
    // sandbox recipient restriction, rate limit) — it returns { data: null,
    // error }. Treat that as a failure so callers show their fallback and log
    // the enquiry, instead of telling the visitor it was sent.
    const { data, error } = await resend.emails.send({
      from: 'Individual <onboarding@resend.dev>',
      to,
      subject,
      html,
      ...(text ? { text } : {}),
    });

    if (error) {
      console.error('Email rejected by Resend:', { to, subject, error });
      return { success: false, error };
    }

    return { success: true, data };
  } catch (error) {
    console.error('Email error:', error);
    return { success: false, error };
  }
}

/** `body` is plain text and may hold visitor input; it is escaped here. */
export async function notifyFounder(subject: string, body: string) {
  const founderEmail = process.env.FOUNDER_EMAIL || 'madebyindividual@gmail.com';
  return sendEmail({
    to: founderEmail,
    subject: `[Individual] ${subject}`,
    html: `<pre style="font-family: system-ui; white-space: pre-wrap;">${escapeHtml(body)}</pre>`,
    text: body,
  });
}
