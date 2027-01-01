// Server-side Resend email helper for Supabase Edge Functions.
// Reads RESEND_API_KEY, RESEND_FROM_EMAIL, RESEND_ADMIN_EMAIL strictly from Deno.env.

export function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const STATUS_DISPLAY: Record<string, string> = {
  new: 'New',
  under_review: 'Under Review',
  shortlisted: 'Shortlisted',
  accepted: 'Accepted',
  rejected: 'Not Selected',
};

function wrapLayout(heading: string, bodyHtml: string): string {
  return `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px;background:#F7F7F5;font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;color:#17191D;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#FFFFFF;border:1px solid #E5E7EB;border-radius:12px;overflow:hidden;">
      <tr>
        <td style="background:#17191D;padding:20px 28px;border-bottom:4px solid #C94B24;">
          <p style="margin:0;font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#F28C28;">DCKAP Incubation Centre</p>
          <h1 style="margin:6px 0 0;font-size:20px;line-height:1.3;color:#FFFFFF;">${escapeHtml(heading)}</h1>
        </td>
      </tr>
      <tr>
        <td style="padding:28px;font-size:14px;line-height:1.6;color:#3D434D;">
          ${bodyHtml}
        </td>
      </tr>
      <tr>
        <td style="background:#F7F7F5;padding:16px 28px;border-top:1px solid #E5E7EB;font-size:12px;color:#4B5563;">
          DCKAP Incubation Centre &bull; Government College of Technology (GCT), Coimbatore
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export interface EmailDeliveryResult {
  status: 'sent' | 'skipped_unconfigured' | 'failed';
  messageId: string;
  error: string;
}

export async function sendViaResend({
  to,
  subject,
  html,
  text,
  replyTo = '',
}: {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}): Promise<EmailDeliveryResult> {
  const apiKey = (Deno.env.get('RESEND_API_KEY') || '').trim();
  const fromEmail = (Deno.env.get('RESEND_FROM_EMAIL') || '').trim();

  if (!apiKey || !fromEmail) {
    return {
      status: 'skipped_unconfigured',
      messageId: '',
      error: 'Resend credentials (RESEND_API_KEY / RESEND_FROM_EMAIL) are not configured.',
    };
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [to],
        subject,
        html,
        text,
        ...(replyTo ? { reply_to: replyTo } : {}),
      }),
    });

    const data = await res.json().catch(() => null);
    if (!res.ok) {
      return {
        status: 'failed',
        messageId: '',
        error: data?.message || data?.error || `Resend returned HTTP ${res.status}`,
      };
    }

    return {
      status: 'sent',
      messageId: data?.id || '',
      error: '',
    };
  } catch (err) {
    return {
      status: 'failed',
      messageId: '',
      error: err instanceof Error ? err.message : 'Email delivery error.',
    };
  }
}

export function buildApplicantConfirmation(app: Record<string, unknown>) {
  const subject = `Application Received: ${app.startup_name} (${app.reference_code})`;
  const text = [
    `Hello ${app.applicant_name},`,
    '',
    `Thank you for applying to the DCKAP Incubation Centre at GCT, Coimbatore.`,
    `We have received your application for "${app.startup_name}".`,
    '',
    `Reference Code: ${app.reference_code}`,
    `Stage: ${app.stage}`,
    `Status: New`,
    '',
    `Our team will review your submission and reach out with next steps.`,
  ].join('\n');

  const html = wrapLayout(
    'Application Received',
    `<p style="margin:0 0 14px;">Hello <strong>${escapeHtml(app.applicant_name)}</strong>,</p>
     <p style="margin:0 0 14px;">Thank you for applying to the DCKAP Incubation Centre at GCT, Coimbatore. We have received your application for <strong>${escapeHtml(app.startup_name)}</strong>.</p>
     <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#F7F7F5;border:1px solid #E5E7EB;border-radius:8px;padding:14px 16px;margin:16px 0;">
       <tr><td style="font-size:13px;padding:4px 0;"><strong>Reference Code:</strong> ${escapeHtml(app.reference_code)}</td></tr>
       <tr><td style="font-size:13px;padding:4px 0;"><strong>Venture Stage:</strong> ${escapeHtml(app.stage)}</td></tr>
       <tr><td style="font-size:13px;padding:4px 0;"><strong>Status:</strong> New</td></tr>
     </table>
     <p style="margin:14px 0 0;">Our team will review your submission and reach out with next steps.</p>`,
  );

  return { subject, html, text };
}

export function buildAdminNotification(app: Record<string, unknown>, adminUrl = '') {
  const safeUrl = /^https?:\/\//i.test(adminUrl) ? adminUrl : '';
  const subject = `[New Application] ${app.startup_name} — ${app.applicant_name}`;
  const text = [
    `New incubation application received.`,
    `Reference: ${app.reference_code}`,
    `Applicant: ${app.applicant_name} (${app.email}, ${app.phone})`,
    `Startup: ${app.startup_name} (${app.stage}, team size ${app.team_size})`,
    '',
    `Problem:`,
    String(app.problem_statement || ''),
    ...(safeUrl ? ['', `Review: ${safeUrl}`] : []),
  ].join('\n');

  const cta = safeUrl
    ? `<p style="margin:20px 0 0;"><a href="${escapeHtml(safeUrl)}" style="display:inline-block;padding:10px 18px;border-radius:999px;background:#C94B24;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:13px;">Open Admin Console</a></p>`
    : '';

  const html = wrapLayout(
    'New Incubation Application',
    `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#F7F7F5;border:1px solid #E5E7EB;border-radius:8px;padding:14px 16px;margin:0 0 14px;">
       <tr><td style="font-size:13px;padding:3px 0;"><strong>Reference:</strong> ${escapeHtml(app.reference_code)}</td></tr>
       <tr><td style="font-size:13px;padding:3px 0;"><strong>Applicant:</strong> ${escapeHtml(app.applicant_name)}</td></tr>
       <tr><td style="font-size:13px;padding:3px 0;"><strong>Email:</strong> ${escapeHtml(app.email)}</td></tr>
       <tr><td style="font-size:13px;padding:3px 0;"><strong>Phone:</strong> ${escapeHtml(app.phone)}</td></tr>
       <tr><td style="font-size:13px;padding:3px 0;"><strong>Startup:</strong> ${escapeHtml(app.startup_name)}</td></tr>
       <tr><td style="font-size:13px;padding:3px 0;"><strong>Stage:</strong> ${escapeHtml(app.stage)}</td></tr>
       <tr><td style="font-size:13px;padding:3px 0;"><strong>Team Size:</strong> ${escapeHtml(app.team_size)}</td></tr>
     </table>
     <p style="margin:12px 0 4px;"><strong>Problem Statement:</strong></p>
     <p style="margin:0;white-space:pre-line;">${escapeHtml(app.problem_statement)}</p>
     ${cta}`,
  );

  return { subject, html, text };
}

export function buildStatusUpdate(
  app: Record<string, unknown>,
  newStatus: string,
  customMessage = '',
) {
  const label = STATUS_DISPLAY[newStatus] || newStatus;
  const note = customMessage.trim();
  const subject = `Application Status Update: ${app.startup_name} — ${label}`;
  const text = [
    `Hello ${app.applicant_name},`,
    '',
    `The status of your application "${app.startup_name}" (${app.reference_code}) has been updated to: ${label}.`,
    ...(note ? ['', `Message from the team:`, note] : []),
  ].join('\n');

  const noteHtml = note
    ? `<p style="margin:14px 0 4px;"><strong>Message from the team:</strong></p>
       <div style="background:#F7F7F5;border-left:3px solid #C94B24;padding:12px 14px;border-radius:4px;white-space:pre-line;">${escapeHtml(note)}</div>`
    : '';

  const html = wrapLayout(
    `Status Update: ${label}`,
    `<p style="margin:0 0 14px;">Hello <strong>${escapeHtml(app.applicant_name)}</strong>,</p>
     <p style="margin:0 0 14px;">Your application for <strong>${escapeHtml(app.startup_name)}</strong> (<code>${escapeHtml(app.reference_code)}</code>) is now <strong>${escapeHtml(label)}</strong>.</p>
     ${noteHtml}`,
  );

  return { subject, html, text };
}
