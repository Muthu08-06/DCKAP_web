import assert from 'node:assert/strict';
import test from 'node:test';
import { sendResendEmail } from '../src/utils/emailService.js';
import {
  buildAdminNotificationEmail,
  buildApplicantConfirmationEmail,
  buildStatusUpdateEmail,
  escapeHtml,
} from '../src/utils/emailTemplates.js';

const APP = {
  reference_code: 'DCKAP-2027-ABC123',
  applicant_name: '<script>alert(1)</script> Priya',
  email: 'priya@gct.ac.in',
  phone: '9876543210',
  startup_name: 'EcoVolt & Co',
  stage: 'Prototype',
  team_size: 2,
  problem_statement: 'Battery waste is rising "quickly" in urban areas.',
};

test('escapeHtml neutralizes HTML and quote injection', () => {
  assert.equal(escapeHtml('<img src=x onerror="y">'), '&lt;img src=x onerror=&quot;y&quot;&gt;');
});

test('email templates produce escaped HTML and plain-text variants', () => {
  const conf = buildApplicantConfirmationEmail(APP);
  assert.ok(conf.subject.includes('DCKAP-2027-ABC123'));
  assert.ok(conf.html.includes('&lt;script&gt;'));
  assert.ok(!conf.html.includes('<script>'));
  assert.ok(conf.text.includes('EcoVolt & Co'));

  const admin = buildAdminNotificationEmail(APP, 'https://example.com/#/admin');
  assert.ok(admin.html.includes('Open Admin Console'));
  assert.ok(admin.text.includes('Review in Admin Console:'));

  // Unsafe admin URL is omitted
  const adminUnsafe = buildAdminNotificationEmail(APP, 'javascript:alert(1)');
  assert.ok(!adminUnsafe.html.includes('javascript:alert(1)'));

  const status = buildStatusUpdateEmail(APP, 'shortlisted', '<b>See you Friday</b>');
  assert.ok(status.subject.includes('Shortlisted'));
  assert.ok(status.html.includes('&lt;b&gt;See you Friday&lt;/b&gt;'));
});

test('sendResendEmail reports skipped_unconfigured cleanly when credentials are missing', async () => {
  const res = await sendResendEmail({
    to: 'priya@gct.ac.in',
    subject: 'Test',
    html: '<p>Hi</p>',
    text: 'Hi',
    env: {},
  });
  assert.equal(res.status, 'skipped_unconfigured');
  assert.equal(res.sent, false);
  assert.match(res.error, /RESEND_API_KEY/);
});

test('sendResendEmail sends via mock transport and prevents duplicate notifications', async () => {
  const calls = [];
  const mockTransport = async ({ payload }) => {
    calls.push(payload);
    return { id: 'msg_test_001' };
  };
  const sentKeys = new Set();
  const env = {
    RESEND_API_KEY: 're_test_mock_key',
    RESEND_FROM_EMAIL: 'DCKAP <noreply@example.com>',
  };

  const first = await sendResendEmail({
    to: 'priya@gct.ac.in',
    subject: 'Confirm',
    html: '<p>Ok</p>',
    text: 'Ok',
    env,
    transport: mockTransport,
    dedupeKey: 'confirm:1',
    sentKeys,
  });
  assert.equal(first.status, 'sent');
  assert.equal(first.sent, true);
  assert.equal(first.messageId, 'msg_test_001');

  const second = await sendResendEmail({
    to: 'priya@gct.ac.in',
    subject: 'Confirm',
    html: '<p>Ok</p>',
    text: 'Ok',
    env,
    transport: mockTransport,
    dedupeKey: 'confirm:1',
    sentKeys,
  });
  assert.equal(second.status, 'skipped_duplicate');
  assert.equal(calls.length, 1);
});

test('sendResendEmail captures failed delivery without throwing', async () => {
  const res = await sendResendEmail({
    to: 'priya@gct.ac.in',
    subject: 'Fail test',
    html: '<p>Hi</p>',
    text: 'Hi',
    env: {
      RESEND_API_KEY: 're_test_mock_key',
      RESEND_FROM_EMAIL: 'DCKAP <noreply@example.com>',
    },
    transport: async () => {
      throw new Error('Upstream 503');
    },
  });
  assert.equal(res.status, 'failed');
  assert.equal(res.sent, false);
  assert.match(res.error, /503/);
});
