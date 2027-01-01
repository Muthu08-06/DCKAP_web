/*
 * Reusable Resend-ready email delivery service (SERVER-SIDE ONLY).
 * NEVER import or invoke with real credentials from browser/frontend code.
 * Supports pluggable `transport` for unit testing with mock providers.
 */

export function readResendConfig(env = {}) {
  const apiKey = String(env.RESEND_API_KEY || '').trim();
  const fromEmail = String(env.RESEND_FROM_EMAIL || '').trim();
  const adminEmail = String(env.RESEND_ADMIN_EMAIL || '').trim();
  const missing = [];
  if (!apiKey) missing.push('RESEND_API_KEY');
  if (!fromEmail) missing.push('RESEND_FROM_EMAIL');
  return {
    configured: missing.length === 0,
    apiKey,
    fromEmail,
    adminEmail,
    missing,
  };
}

export async function defaultResendTransport({ apiKey, payload }) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  if (!res.ok) {
    const err = new Error(data?.message || data?.error || `Resend returned HTTP ${res.status}`);
    err.status = res.status;
    throw err;
  }

  return { id: data?.id || '' };
}

export async function sendResendEmail({
  to,
  subject,
  html,
  text,
  replyTo = '',
  env = {},
  transport = defaultResendTransport,
  dedupeKey = '',
  sentKeys = null,
}) {
  if (dedupeKey && sentKeys instanceof Set && sentKeys.has(dedupeKey)) {
    return {
      status: 'skipped_duplicate',
      sent: false,
      provider: 'resend',
      messageId: '',
      error: '',
      dedupeKey,
    };
  }

  const config = readResendConfig(env);
  if (!config.configured) {
    return {
      status: 'skipped_unconfigured',
      sent: false,
      provider: 'resend',
      messageId: '',
      error: `Email service not configured (missing: ${config.missing.join(', ')}).`,
      dedupeKey,
    };
  }

  const recipients = Array.isArray(to) ? to.filter(Boolean) : [to].filter(Boolean);
  if (recipients.length === 0) {
    return {
      status: 'failed',
      sent: false,
      provider: 'resend',
      messageId: '',
      error: 'No valid recipient email address provided.',
      dedupeKey,
    };
  }

  const payload = {
    from: config.fromEmail,
    to: recipients,
    subject,
    html,
    text,
    ...(replyTo ? { reply_to: replyTo } : {}),
  };

  try {
    const result = await transport({ apiKey: config.apiKey, payload });
    if (dedupeKey && sentKeys instanceof Set) {
      sentKeys.add(dedupeKey);
    }
    return {
      status: 'sent',
      sent: true,
      provider: 'resend',
      messageId: result?.id || '',
      error: '',
      dedupeKey,
    };
  } catch (err) {
    return {
      status: 'failed',
      sent: false,
      provider: 'resend',
      messageId: '',
      error: err?.message || 'Email delivery failed.',
      dedupeKey,
    };
  }
}
