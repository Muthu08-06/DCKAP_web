import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const corsSrc = fs.readFileSync('supabase/functions/_shared/cors.ts', 'utf8');
const emailSrc = fs.readFileSync('supabase/functions/_shared/email.ts', 'utf8');
const submitSrc = fs.readFileSync('supabase/functions/submit-application/index.ts', 'utf8');
const notifySrc = fs.readFileSync('supabase/functions/notify-status-update/index.ts', 'utf8');

test('CORS helper fails closed and never emits wildcard Access-Control-Allow-Origin', () => {
  assert.ok(corsSrc.includes('ALLOWED_ORIGINS'));
  assert.ok(corsSrc.includes('Vary'));
  assert.ok(!corsSrc.includes("'*'"));
  assert.ok(!corsSrc.includes('"*"'));
  assert.ok(corsSrc.includes('allowedList.includes(requestOrigin)'));
});

test('shared email helper escapes HTML, emits plain-text + HTML, and handles missing Resend creds', () => {
  assert.ok(emailSrc.includes('function escapeHtml'));
  assert.ok(emailSrc.includes('RESEND_API_KEY'));
  assert.ok(emailSrc.includes('RESEND_FROM_EMAIL'));
  assert.ok(emailSrc.includes("status: 'skipped_unconfigured'"));
  assert.ok(emailSrc.includes("status: 'failed'"));
  assert.ok(emailSrc.includes("status: 'sent'"));
  assert.ok(emailSrc.includes('buildApplicantConfirmation'));
  assert.ok(emailSrc.includes('buildAdminNotification'));
  assert.ok(emailSrc.includes('buildStatusUpdate'));
  assert.ok(emailSrc.includes('/^https?:\\/\\//i.test(adminUrl)'));
});

test('submit-application enforces method, payload cap, JSON shape, honeypot, validation, rate limit, and duplicate protection', () => {
  assert.ok(submitSrc.includes("req.method !== 'POST'"));
  assert.ok(submitSrc.includes('405'));
  assert.ok(submitSrc.includes('MAX_BODY_BYTES = 16_384'));
  assert.ok(submitSrc.includes('413'));
  assert.ok(submitSrc.includes('Array.isArray(body)'));
  assert.ok(submitSrc.includes('company_website'));
  assert.ok(submitSrc.includes('department.length > 120'));
  assert.ok(submitSrc.includes('yearOfStudy.length > 60'));
  assert.ok(submitSrc.includes('isValidOptionalUrl(deckUrl)'));
  assert.ok(submitSrc.includes('isValidOptionalUrl(websiteUrl)'));
  assert.ok(submitSrc.includes('(recentCount ?? 0) >= 5'));
  assert.ok(submitSrc.includes('429'));
  assert.ok(submitSrc.includes("insertError.code === '23505'"));
  assert.ok(submitSrc.includes('409'));
  assert.ok(submitSrc.includes('500'));
  assert.ok(submitSrc.includes('email_logs'));
});

test('notify-status-update enforces JWT, admin_users allowlist, status validation, and daily deduplication', () => {
  assert.ok(notifySrc.includes("req.method !== 'POST'"));
  assert.ok(notifySrc.includes('401'));
  assert.ok(notifySrc.includes('supabase.auth.getUser(token)'));
  assert.ok(notifySrc.includes("from('admin_users')"));
  assert.ok(notifySrc.includes('403'));
  assert.ok(notifySrc.includes('VALID_STATUSES.has(status)'));
  assert.ok(notifySrc.includes('404'));
  assert.ok(notifySrc.includes('status_update:${applicationId}:${status}:${day}'));
  assert.ok(notifySrc.includes("email_status: 'skipped_duplicate'"));
  assert.ok(!notifySrc.includes('Date.now()'));
});
