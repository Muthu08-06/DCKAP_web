// Supabase Edge Function: notify-status-update
// Requires a valid authenticated administrator JWT (verified against public.admin_users).
// Validates status, enforces deterministic deduplication, sends email via Resend, and logs result.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { getCorsHeaders, jsonResponse } from '../_shared/cors.ts';
import { buildStatusUpdate, sendViaResend } from '../_shared/email.ts';

const VALID_STATUSES = new Set([
  'new',
  'under_review',
  'shortlisted',
  'accepted',
  'rejected',
]);

const MAX_MESSAGE_LENGTH = 2000;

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
  const authHeader = req.headers.get('authorization') || '';
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();

  if (!supabaseUrl || !serviceRoleKey) {
    return jsonResponse({ error: 'Server is not configured.' }, 500, cors);
  }
  if (!token) {
    return jsonResponse({ error: 'Unauthorized.' }, 401, cors);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey);

  // Verify caller identity and admin allowlist membership server-side
  const { data: userData, error: userErr } = await supabase.auth.getUser(token);
  if (userErr || !userData?.user) {
    return jsonResponse({ error: 'Unauthorized.' }, 401, cors);
  }

  const { data: adminRow } = await supabase
    .from('admin_users')
    .select('user_id')
    .eq('user_id', userData.user.id)
    .maybeSingle();

  if (!adminRow) {
    return jsonResponse({ error: 'Forbidden: administrator access required.' }, 403, cors);
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      throw new Error('Not an object');
    }
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400, cors);
  }

  const applicationId = String(body.application_id || '').trim();
  const status = String(body.status || '').trim();
  const customMessage = String(body.message || '').trim().slice(0, MAX_MESSAGE_LENGTH);

  if (!applicationId || !VALID_STATUSES.has(status)) {
    return jsonResponse({ error: 'Valid application_id and status are required.' }, 400, cors);
  }

  const { data: app, error: appErr } = await supabase
    .from('applications')
    .select('*')
    .eq('id', applicationId)
    .single();

  if (appErr || !app) {
    return jsonResponse({ error: 'Application not found.' }, 404, cors);
  }

  // Deterministic daily deduplication per (application, status, day)
  const day = new Date().toISOString().slice(0, 10);
  const dedupeKey = `status_update:${applicationId}:${status}:${day}`;

  const { data: existingLog } = await supabase
    .from('email_logs')
    .select('id, status')
    .eq('dedupe_key', dedupeKey)
    .maybeSingle();

  if (existingLog?.status === 'sent') {
    return jsonResponse(
      {
        ok: false,
        email_status: 'skipped_duplicate',
        error: 'A status update email for this status was already sent today.',
      },
      200,
      cors,
    );
  }

  const tpl = buildStatusUpdate(app, status, customMessage);
  const result = await sendViaResend({ to: app.email, ...tpl });

  await supabase.from('email_logs').upsert(
    {
      application_id: applicationId,
      email_type: 'status_update',
      recipient_email: app.email,
      status: result.status,
      provider_message_id: result.messageId,
      dedupe_key: dedupeKey,
      error_message: result.error,
    },
    { onConflict: 'dedupe_key' },
  );

  return jsonResponse(
    {
      ok: result.status === 'sent',
      email_status: result.status,
      error: result.error || undefined,
    },
    200,
    cors,
  );
});
