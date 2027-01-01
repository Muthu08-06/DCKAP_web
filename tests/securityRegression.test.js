import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const SECRET_PATTERNS = [
  { name: 'Supabase secret key', re: /\bsb_secret_[A-Za-z0-9_-]{8,}/ },
  { name: 'Resend API key', re: /\bre_[A-Za-z0-9_-]{16,}/ },
  { name: 'Private key block', re: /-----BEGIN (RSA |EC |DSA |OPENSSH )?PRIVATE KEY-----/ },
  { name: 'Database URI with credentials', re: /postgres(ql)?:\/\/[^/\s]+:[^@\s]+@/i },
  { name: 'service_role literal JWT claim', re: /"role"\s*:\s*"service_role"/i },
];

const SMS_PATTERN = /\b(msg91|whatsapp|twilio|sms_otp)\b/i;

function walkFiles(dir, exts) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(p, exts));
    else if (exts.test(entry.name)) out.push(p);
  }
  return out;
}

test('built dist/ assets contain no secret keys or SMS provider references', (t) => {
  if (!fs.existsSync('dist')) {
    t.skip('dist/ directory not built yet — run npm run build first');
    return;
  }
  const files = walkFiles('dist', /\.(js|css|html)$/);
  assert.ok(files.length > 0, 'Expected built assets in dist/');

  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8');
    for (const pat of SECRET_PATTERNS) {
      assert.ok(!pat.re.test(text), `Secret pattern "${pat.name}" detected in ${file}`);
    }
    assert.ok(!SMS_PATTERN.test(text), `Forbidden SMS reference detected in ${file}`);
  }
});

test('src/lib/supabase.js has no public application direct-INSERT fallback', () => {
  const src = fs.readFileSync('src/lib/supabase.js', 'utf8');
  assert.ok(!src.includes('/rest/v1/applications'));
  assert.ok(src.includes('/functions/v1/submit-application'));
});

test('AdminPage gates access behind checkIsAdmin RPC before showing dashboard', () => {
  const src = fs.readFileSync('src/pages/AdminPage.jsx', 'utf8');
  assert.ok(src.includes('checkIsAdmin('));
  assert.ok(src.includes("authState !== 'authorized'"));
  assert.ok(src.includes('Access Denied'));
});

test('public pages do not link to /admin', () => {
  const publicFiles = [
    'src/data/navigation.js',
    'src/components/layout/Navbar.jsx',
    'src/components/layout/Footer.jsx',
    'src/pages/HomePage.jsx',
    'src/pages/StartupsPage.jsx',
    'src/pages/ProcessPage.jsx',
    'src/pages/EventsPage.jsx',
    'src/pages/ApplyPage.jsx',
    'src/pages/NotFoundPage.jsx',
  ];
  for (const file of publicFiles) {
    const text = fs.readFileSync(file, 'utf8');
    assert.ok(!/['"`]\/admin['"`]/.test(text), `Public file ${file} references /admin`);
  }
});
