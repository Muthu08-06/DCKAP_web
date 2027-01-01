import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildSubmissionKey,
  filterAndSortApplications,
  generateReferenceCode,
  isValidStatusTransition,
  paginateItems,
  validateApplicationForm,
} from '../src/utils/applicationValidation.js';

const VALID_PAYLOAD = {
  applicant_name: 'Priya Raman',
  email: 'Priya.Raman@gct.ac.in',
  phone: '+91 98765 43210',
  department: 'CSE',
  year_of_study: 'III Year',
  startup_name: 'GridSense AI',
  stage: 'Prototype',
  team_size: 3,
  problem_statement: 'Small factories lose energy because machine inefficiencies go undetected.',
  proposed_solution: 'Low-cost IoT sensors paired with anomaly detection alerts for operators.',
  deck_url: 'https://example.com/deck.pdf',
  website_url: 'https://gridsense.example.com',
  company_website: '',
};

test('validateApplicationForm accepts valid payload and normalizes email', () => {
  const res = validateApplicationForm(VALID_PAYLOAD);
  assert.equal(res.valid, true);
  assert.equal(res.isSpam, false);
  assert.equal(res.sanitized.email, 'priya.raman@gct.ac.in');
  assert.equal(res.sanitized.team_size, 3);
});

test('validateApplicationForm rejects invalid fields, dangerous URLs, and honeypot spam', () => {
  const bad = validateApplicationForm({
    ...VALID_PAYLOAD,
    applicant_name: 'A',
    email: 'not-an-email',
    phone: '123',
    department: 'D'.repeat(121),
    year_of_study: 'Y'.repeat(61),
    problem_statement: 'Too short',
    proposed_solution: 'Too short',
    team_size: 25,
    deck_url: 'javascript:alert(1)',
    website_url: 'ftp://example.com',
    company_website: 'http://spam-bot.example',
  });
  assert.equal(bad.valid, false);
  assert.equal(bad.isSpam, true);
  assert.ok(bad.errors.applicant_name);
  assert.ok(bad.errors.email);
  assert.ok(bad.errors.phone);
  assert.ok(bad.errors.department);
  assert.ok(bad.errors.year_of_study);
  assert.ok(bad.errors.problem_statement);
  assert.ok(bad.errors.proposed_solution);
  assert.ok(bad.errors.team_size);
  assert.ok(bad.errors.deck_url);
  assert.ok(bad.errors.website_url);
});

test('validateApplicationForm handles oversized problem/solution text', () => {
  const oversized = validateApplicationForm({
    ...VALID_PAYLOAD,
    problem_statement: 'P'.repeat(2001),
    proposed_solution: 'S'.repeat(2001),
  });
  assert.equal(oversized.valid, false);
  assert.ok(oversized.errors.problem_statement);
  assert.ok(oversized.errors.proposed_solution);
});

test('generateReferenceCode and buildSubmissionKey are consistent and duplicate-safe', () => {
  const ref = generateReferenceCode(new Date('2027-01-15T00:00:00Z'));
  assert.match(ref, /^DCKAP-2027-[A-Z2-9]{6}$/);

  const day = new Date('2027-01-15T10:00:00Z');
  const k1 = buildSubmissionKey('User@GCT.ac.in', 'My Startup!', day);
  const k2 = buildSubmissionKey('  user@gct.ac.in ', 'my-startup', day);
  assert.equal(k1, k2);
  assert.equal(k1, '2027-01-15:user@gct.ac.in:my-startup');
});

test('isValidStatusTransition enforces application lifecycle rules', () => {
  assert.equal(isValidStatusTransition('new', 'under_review'), true);
  assert.equal(isValidStatusTransition('new', 'accepted'), false);
  assert.equal(isValidStatusTransition('new', 'shortlisted'), false);
  assert.equal(isValidStatusTransition('under_review', 'shortlisted'), true);
  assert.equal(isValidStatusTransition('shortlisted', 'accepted'), true);
  assert.equal(isValidStatusTransition('accepted', 'rejected'), false);
  assert.equal(isValidStatusTransition('accepted', 'new'), false);
  assert.equal(isValidStatusTransition('rejected', 'under_review'), true);
  assert.equal(isValidStatusTransition('rejected', 'accepted'), false);
  assert.equal(isValidStatusTransition('unknown', 'new'), false);
});

test('filterAndSortApplications and paginateItems work accurately', () => {
  const sample = [
    { id: '1', applicant_name: 'Alice', email: 'a@gct.ac.in', startup_name: 'Alpha', reference_code: 'REF-1', status: 'new', created_at: '2027-01-01T00:00:00Z' },
    { id: '2', applicant_name: 'Bob', email: 'b@gct.ac.in', startup_name: 'Beta', reference_code: 'REF-2', status: 'shortlisted', created_at: '2027-01-03T00:00:00Z' },
    { id: '3', applicant_name: 'Cara', email: 'c@gct.ac.in', startup_name: 'Alpha Labs', reference_code: 'REF-3', status: 'new', created_at: '2027-01-02T00:00:00Z' },
  ];

  const bySearch = filterAndSortApplications(sample, { search: 'alpha', status: 'all', sortOrder: 'desc' });
  assert.deepEqual(bySearch.map((x) => x.id), ['3', '1']);

  const byStatus = filterAndSortApplications(sample, { status: 'shortlisted' });
  assert.deepEqual(byStatus.map((x) => x.id), ['2']);

  const page1 = paginateItems(sample, 1, 2);
  assert.equal(page1.items.length, 2);
  assert.equal(page1.totalPages, 2);
  const page2 = paginateItems(sample, 2, 2);
  assert.equal(page2.items.length, 1);
});

test('SQL migration files contain fail-closed RLS, status trigger, and single-backslash email regex', async () => {
  const fs = await import('node:fs');
  const appSql = fs.readFileSync('supabase/migrations/20270101_applications_and_email_logs.sql', 'utf8');
  const hardenSql = fs.readFileSync('supabase/migrations/20270101_security_hardening.sql', 'utf8');
  const corsTs = fs.readFileSync('supabase/functions/_shared/cors.ts', 'utf8');
  const clientJs = fs.readFileSync('src/lib/supabase.js', 'utf8');

  // No double-escaped regex bug
  assert.ok(!appSql.includes('\\\\s@'));
  assert.ok(appSql.includes('enforce_application_status_transition'));
  // Fail-closed: no public anonymous insert policy
  assert.ok(!appSql.includes('create policy "Public submit new application"'));
  assert.ok(!clientJs.includes('/rest/v1/applications\',\n    {\n      method: \'POST\''));
  // Hardened is_admin()
  assert.ok(hardenSql.includes('set search_path = public'));
  assert.ok(hardenSql.includes('revoke all on function public.is_admin() from public, anon'));
  // Fail-closed CORS (no wildcard '*')
  assert.ok(!corsTs.includes("'*'"));
});
