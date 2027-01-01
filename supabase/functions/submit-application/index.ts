// Supabase Edge Function: submit-application
// Validates payload server-side, checks payload size, honeypot & duplicate/rate limits,
// inserts into public.applications, and sends Resend confirmation + admin emails.
// Never exposes service_role or Resend keys to the browser.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { getCorsHeaders, jsonResponse } from '../_shared/cors.ts';
import {
  buildAdminNotification,
  buildApplicantConfirmation,
  sendViaResend,
} from '../_shared/email.ts';

const MAX_BODY_BYTES = 16_384; // 16 KB max request payload

const VALID_STAGES = new Set([
  'Idea',
  'Concept Validation',
  'Prototype',
  'MVP',
  'Early Revenue',
]);

function isValidOptionalUrl(value: string): boolean {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function generateReferenceCode(): string {
  const year = new Date().getUTCFullYear();
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  const suffix = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
  return `DCKAP-${year}-${suffix}`;
}

Deno.serve(async (req: Request) => {
  const cors = getCorsHeaders(req);
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: cors });
  }
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed.' }, 405, cors);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  if (!supabaseUrl || !serviceRoleKey) {
    return jsonResponse({ error: 'Server is not configured.' }, 500, cors);
  }

  // Enforce payload size cap before parsing
  const rawText = await req.text();
  if (new TextEncoder().encode(rawText).byteLength > MAX_BODY_BYTES) {
    return jsonResponse({ error: 'Request payload is too large.' }, 413, cors);
  }

  let body: Record<string, unknown>;
  try {
    body = JSON.parse(rawText);
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      throw new Error('Not an object');
    }
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400, cors);
  }

  // Honeypot anti-spam check
  if (String(body.company_website || '').trim()) {
    return jsonResponse({ error: 'Submission rejected.' }, 400, cors);
  }

  const applicantName = String(body.applicant_name || '').trim();
  const email = String(body.email || '').trim().toLowerCase();
  const phone = String(body.phone || '').trim();
  const department = String(body.department || '').trim();
  const yearOfStudy = String(body.year_of_study || '').trim();
  const startupName = String(body.startup_name || '').trim();
  const stage = String(body.stage || 'Idea').trim();
  const problemStatement = String(body.problem_statement || '').trim();
  const proposedSolution = String(body.proposed_solution || '').trim();
  const teamSize = Number(body.team_size ?? 1);
  const deckUrl = String(body.deck_url || '').trim();
  const websiteUrl = String(body.website_url || '').trim();

  if (applicantName.length < 2 || applicantName.length > 120) {
    return jsonResponse({ error: 'Invalid applicant name.' }, 400, cors);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 180) {
    return jsonResponse({ error: 'Invalid email address.' }, 400, cors);
  }
  const phoneDigits = phone.replace(/\D/g, '');
  if (phoneDigits.length < 7 || phoneDigits.length > 15 || phone.length > 24) {
    return jsonResponse({ error: 'Invalid phone number.' }, 400, cors);
  }
  if (department.length > 120) {
    return jsonResponse({ error: 'Department must be 120 characters or fewer.' }, 400, cors);
  }
  if (yearOfStudy.length > 60) {
    return jsonResponse({ error: 'Year of study must be 60 characters or fewer.' }, 400, cors);
  }
  if (startupName.length < 2 || startupName.length > 140) {
    return jsonResponse({ error: 'Invalid startup name.' }, 400, cors);
  }
  if (!VALID_STAGES.has(stage)) {
    return jsonResponse({ error: 'Invalid venture stage.' }, 400, cors);
  }
  if (problemStatement.length < 20 || problemStatement.length > 2000) {
    return jsonResponse({ error: 'Problem statement must be 20–2,000 characters.' }, 400, cors);
  }
  if (proposedSolution.length < 20 || proposedSolution.length > 2000) {
    return jsonResponse({ error: 'Proposed solution must be 20–2,000 characters.' }, 400, cors);
  }
  if (!Number.isInteger(teamSize) || teamSize < 1 || teamSize > 10) {
    return jsonResponse({ error: 'Team size must be between 1 and 10.' }, 400, cors);
  }
  if (!isValidOptionalUrl(deckUrl) || !isValidOptionalUrl(websiteUrl)) {
    return jsonResponse({ error: 'URLs must start with http:// or https://.' }, 400, cors);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey);

  // Rate limit: max 5 submissions per email per hour
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const { count: recentCount } = await supabase
    .from('applications')
    .select('id', { count: 'exact', head: true })
    .eq('email', email)
    .gte('created_at', oneHourAgo);

  if ((recentCount ?? 0) >= 5) {
    return jsonResponse(
      { error: 'Too many submissions from this email recently. Please try again later.' },
      429,
      cors,
    );
  }

  const day = new Date().toISOString().slice(0, 10);
  const slug = startupName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const submissionKey = `${day}:${email}:${slug}`;
  const referenceCode = generateReferenceCode();

  const { data: inserted, error: insertError } = await supabase
    .from('applications')
    .insert({
      reference_code: referenceCode,
      applicant_name: applicantName,
      email,
      phone,
      department,
      year_of_study: yearOfStudy,
      startup_name: startupName,
      stage,
      problem_statement: problemStatement,
      proposed_solution: proposedSolution,
      team_size: teamSize,
      deck_url: deckUrl,
      website_url: websiteUrl,
      status: 'new',
      admin_notes: '',
      submission_key: submissionKey,
    })
    .select()
    .single();

  if (insertError) {
    if (insertError.code === '23505') {
      return jsonResponse(
        { error: 'A duplicate application for this startup was already submitted today.' },
        409,
        cors,
      );
    }
    return jsonResponse({ error: 'Unable to save application right now.' }, 500, cors);
  }

  // Send emails (failures NEVER lose the saved application)
  const applicantTpl = buildApplicantConfirmation(inserted);
  const applicantEmailResult = await sendViaResend({ to: email, ...applicantTpl });

  await supabase.from('email_logs').insert({
    application_id: inserted.id,
    email_type: 'applicant_confirmation',
    recipient_email: email,
    status: applicantEmailResult.status,
    provider_message_id: applicantEmailResult.messageId,
    dedupe_key: `applicant_confirmation:${inserted.id}`,
    error_message: applicantEmailResult.error,
  });

  const adminEmail = (Deno.env.get('RESEND_ADMIN_EMAIL') || '').trim();
  const adminUrl = (Deno.env.get('ADMIN_DASHBOARD_URL') || '').trim();
  let adminEmailStatus = 'skipped_unconfigured';

  if (adminEmail) {
    const adminTpl = buildAdminNotification(inserted, adminUrl);
    const adminResult = await sendViaResend({
      to: adminEmail,
      replyTo: email,
      ...adminTpl,
    });
    adminEmailStatus = adminResult.status;

    await supabase.from('email_logs').insert({
      application_id: inserted.id,
      email_type: 'admin_notification',
      recipient_email: adminEmail,
      status: adminResult.status,
      provider_message_id: adminResult.messageId,
      dedupe_key: `admin_notification:${inserted.id}`,
      error_message: adminResult.error,
    });
  }

  return jsonResponse(
    {
      ok: true,
      reference_code: inserted.reference_code,
      email_status: applicantEmailResult.status,
      admin_email_status: adminEmailStatus,
    },
    201,
    cors,
  );
});
