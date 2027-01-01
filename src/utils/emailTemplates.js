/*
 * Centralized DCKAP-branded HTML + plain-text email templates.
 * All dynamic fields are strictly HTML-escaped to prevent injection.
 */

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const STATUS_DISPLAY = {
  new: 'New',
  under_review: 'Under Review',
  shortlisted: 'Shortlisted',
  accepted: 'Accepted',
  rejected: 'Not Selected',
};

function wrapLayout(heading, bodyHtml) {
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

export function buildApplicantConfirmationEmail(app) {
  const ref = escapeHtml(app.reference_code);
  const name = escapeHtml(app.applicant_name);
  const startup = escapeHtml(app.startup_name);
  const stage = escapeHtml(app.stage);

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
    `Our team will review your submission and reach out if additional details are needed.`,
    '',
    `Regards,`,
    `DCKAP Incubation Centre`,
    `GCT Coimbatore`,
  ].join('\n');

  const html = wrapLayout(
    'Application Received',
    `<p style="margin:0 0 14px;">Hello <strong>${name}</strong>,</p>
     <p style="margin:0 0 14px;">Thank you for applying to the DCKAP Incubation Centre at GCT, Coimbatore. We have received your application for <strong>${startup}</strong>.</p>
     <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#F7F7F5;border:1px solid #E5E7EB;border-radius:8px;padding:14px 16px;margin:16px 0;">
       <tr><td style="font-size:13px;padding:4px 0;"><strong>Reference Code:</strong> ${ref}</td></tr>
       <tr><td style="font-size:13px;padding:4px 0;"><strong>Venture Stage:</strong> ${stage}</td></tr>
       <tr><td style="font-size:13px;padding:4px 0;"><strong>Status:</strong> New</td></tr>
     </table>
     <p style="margin:14px 0 0;">Our team will review your submission and reach out with next steps.</p>`,
  );

  return { subject, html, text };
}

export function buildAdminNotificationEmail(app, adminDashboardUrl = '') {
  const safeUrl = /^https?:\/\//i.test(adminDashboardUrl) ? adminDashboardUrl : '';
  const subject = `[New Application] ${app.startup_name} — ${app.applicant_name}`;
  const text = [
    `A new incubation application has been submitted.`,
    '',
    `Reference: ${app.reference_code}`,
    `Applicant: ${app.applicant_name}`,
    `Email: ${app.email}`,
    `Phone: ${app.phone}`,
    `Startup: ${app.startup_name}`,
    `Stage: ${app.stage}`,
    `Team Size: ${app.team_size}`,
    '',
    `Problem:`,
    app.problem_statement,
    ...(safeUrl ? ['', `Review in Admin Console: ${safeUrl}`] : []),
  ].join('\n');

  const cta = safeUrl
    ? `<p style="margin:20px 0 0;"><a href="${escapeHtml(safeUrl)}" style="display:inline-block;padding:10px 18px;border-radius:999px;background:#C94B24;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:13px;">Open Admin Console</a></p>`
    : '';

  const html = wrapLayout(
    'New Incubation Application',
    `<p style="margin:0 0 12px;">A new application has been submitted:</p>
     <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#F7F7F5;border:1px solid #E5E7EB;border-radius:8px;padding:14px 16px;margin:12px 0;">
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

export function buildStatusUpdateEmail(app, newStatus, customMessage = '') {
  const statusLabel = STATUS_DISPLAY[newStatus] || newStatus;
  const noteText = String(customMessage || '').trim();
  const subject = `Application Status Update: ${app.startup_name} — ${statusLabel}`;

  const text = [
    `Hello ${app.applicant_name},`,
    '',
    `The status of your application "${app.startup_name}" (${app.reference_code}) has been updated to: ${statusLabel}.`,
    ...(noteText ? ['', `Message from the team:`, noteText] : []),
    '',
    `Regards,`,
    `DCKAP Incubation Centre`,
    `GCT Coimbatore`,
  ].join('\n');

  const noteHtml = noteText
    ? `<p style="margin:14px 0 4px;"><strong>Message from the team:</strong></p>
       <div style="background:#F7F7F5;border-left:3px solid #C94B24;padding:12px 14px;border-radius:4px;white-space:pre-line;">${escapeHtml(noteText)}</div>`
    : '';

  const html = wrapLayout(
    `Status Update: ${statusLabel}`,
    `<p style="margin:0 0 14px;">Hello <strong>${escapeHtml(app.applicant_name)}</strong>,</p>
     <p style="margin:0 0 14px;">Your application for <strong>${escapeHtml(app.startup_name)}</strong> (<code>${escapeHtml(app.reference_code)}</code>) is now <strong>${escapeHtml(statusLabel)}</strong>.</p>
     ${noteHtml}
     <p style="margin:18px 0 0;">Thank you for your interest in building with DCKAP Incubation Centre.</p>`,
  );

  return { subject, html, text };
}
