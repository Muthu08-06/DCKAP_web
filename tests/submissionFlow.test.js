import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import {
  deleteStorageObject,
  isSupabaseConfigured,
  submitApplication,
} from '../src/lib/supabase.js';

test('submitApplication fails closed when Supabase is not configured in Node', async () => {
  assert.equal(isSupabaseConfigured, false);
  await assert.rejects(
    () => submitApplication({ applicant_name: 'Test' }, async () => {
      throw new Error('Should not be called when unconfigured');
    }),
    /not configured/i,
  );
});

test('deleteStorageObject skips non-bucket / external / local URLs safely', async () => {
  const res1 = await deleteStorageObject('/DCKAP_web/media/GCT_image.jpg', 'tok');
  assert.equal(res1.skipped, true);
  assert.equal(res1.ok, true);

  const res2 = await deleteStorageObject('https://external.example/photo.png', 'tok');
  assert.equal(res2.skipped, true);
  assert.equal(res2.ok, true);
});

test('submit-application Edge Function includes payload cap, honeypot, rate limit, and server-side keys', () => {
  const fn = fs.readFileSync('supabase/functions/submit-application/index.ts', 'utf8');
  assert.ok(fn.includes('MAX_BODY_BYTES'));
  assert.ok(fn.includes('413'));
  assert.ok(fn.includes('company_website'));
  assert.ok(fn.includes('429'));
  assert.ok(fn.includes('generateReferenceCode()'));
  assert.ok(fn.includes('submissionKey'));
  assert.ok(fn.includes("email_type: 'applicant_confirmation'"));
  assert.ok(fn.includes("email_type: 'admin_notification'"));
});

test('notify-status-update Edge Function enforces auth, admin allowlist, status check, and deterministic dedupe', () => {
  const fn = fs.readFileSync('supabase/functions/notify-status-update/index.ts', 'utf8');
  assert.ok(fn.includes('supabase.auth.getUser(token)'));
  assert.ok(fn.includes("from('admin_users')"));
  assert.ok(fn.includes('VALID_STATUSES.has(status)'));
  assert.ok(fn.includes('skipped_duplicate'));
  assert.ok(!fn.includes('Date.now()'));
});

test('no SMS / MSG91 / WhatsApp / Twilio integrations exist in src or supabase', () => {
  const dirs = ['src', 'supabase'];
  const forbidden = /\b(msg91|whatsapp|twilio|sms_otp)\b/i;

  function scan(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = `${dir}/${entry.name}`;
      if (entry.isDirectory()) scan(full);
      else if (/\.(js|jsx|ts|sql|css|toml)$/.test(entry.name)) {
        const text = fs.readFileSync(full, 'utf8');
        assert.ok(!forbidden.test(text), `Forbidden SMS reference in ${full}`);
      }
    }
  }
  dirs.forEach(scan);
});
