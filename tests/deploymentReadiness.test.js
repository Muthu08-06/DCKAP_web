import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

test('deploy.yml enforces CI gates, sets GitHub Pages base path, and never exposes server secrets', () => {
  const yml = fs.readFileSync('.github/workflows/deploy.yml', 'utf8');
  assert.ok(yml.includes('npm ci'));
  assert.ok(yml.includes('npm test'));
  assert.ok(yml.includes('npm run lint'));
  assert.ok(yml.includes('--base=/DCKAP_web/'));
  assert.ok(yml.includes('VITE_SUPABASE_URL'));
  assert.ok(yml.includes('VITE_SUPABASE_ANON_KEY'));
  assert.ok(yml.includes('VITE_SUPABASE_BUCKET'));
  // Never reference server-side secrets in active workflow YAML (ignore comments)
  const activeYml = yml
    .split(/\r?\n/)
    .filter((line) => !line.trim().startsWith('#'))
    .join('\n');
  assert.ok(!activeYml.includes('SUPABASE_SERVICE_ROLE_KEY'));
  assert.ok(!activeYml.includes('RESEND_API_KEY'));
  assert.ok(!activeYml.includes('sb_secret_'));
});

test('ci.yml exists and runs test, lint, and build gates', () => {
  const ci = fs.readFileSync('.github/workflows/ci.yml', 'utf8');
  assert.ok(ci.includes('npm test'));
  assert.ok(ci.includes('npm run lint'));
  assert.ok(ci.includes('npm run build -- --base=/DCKAP_web/'));
});

test('supabase/config.toml sets correct verify_jwt rules for Edge Functions', () => {
  const toml = fs.readFileSync('supabase/config.toml', 'utf8');
  assert.ok(toml.includes('[functions.submit-application]'));
  assert.ok(toml.includes('verify_jwt = false'));
  assert.ok(toml.includes('[functions.notify-status-update]'));
  assert.ok(toml.includes('verify_jwt = true'));
});

test('all SQL migrations and schema.sql are free of destructive DDL', () => {
  const files = [
    'supabase/schema.sql',
    'supabase/migrations/20261231_project_team_media.sql',
    'supabase/migrations/20261231_events_featured_fields.sql',
    'supabase/migrations/20261231_seed_porikkalam_26.sql',
    'supabase/migrations/20261231_site_settings.sql',
    'supabase/migrations/20270101_security_hardening.sql',
    'supabase/migrations/20270101_applications_and_email_logs.sql',
    'supabase/migrations/20270101_cms_enhancements.sql',
  ];

  for (const file of files) {
    const sql = fs.readFileSync(file, 'utf8');
    assert.ok(!/\bdrop\s+table\b/i.test(sql), `Unexpected DROP TABLE in ${file}`);
    assert.ok(!/\bdrop\s+column\b/i.test(sql), `Unexpected DROP COLUMN in ${file}`);
    assert.ok(!/\btruncate\b/i.test(sql), `Unexpected TRUNCATE in ${file}`);
  }
});

test('Edge Function files exist and share expected imports', () => {
  const submit = fs.readFileSync('supabase/functions/submit-application/index.ts', 'utf8');
  const notify = fs.readFileSync('supabase/functions/notify-status-update/index.ts', 'utf8');
  assert.ok(submit.includes("from '../_shared/cors.ts'"));
  assert.ok(submit.includes("from '../_shared/email.ts'"));
  assert.ok(notify.includes("from '../_shared/cors.ts'"));
  assert.ok(notify.includes("from '../_shared/email.ts'"));
});
