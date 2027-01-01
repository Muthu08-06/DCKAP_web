import assert from 'node:assert/strict';
import test from 'node:test';
import {
  extractStorageObjectPath,
  isSafeHttpUrl,
  isSafeMediaUrl,
  isSessionExpired,
  validateUploadFile,
} from '../src/lib/supabase.js';

test('isSafeHttpUrl allows http and https URLs only', () => {
  assert.equal(isSafeHttpUrl('https://www.dckap.com/'), true);
  assert.equal(isSafeHttpUrl('http://example.com/path?a=1'), true);
  assert.equal(isSafeHttpUrl('  https://forms.gle/Dv26ZHFkRysoJv2P9  '), true);

  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeHttpUrl('vbscript:msgbox(1)'), false);
  assert.equal(isSafeHttpUrl('/DCKAP_web/media/GCT_image.jpg'), false);
  assert.equal(isSafeHttpUrl(''), false);
  assert.equal(isSafeHttpUrl(null), false);
});

test('isSafeMediaUrl allows http(s) and root-relative paths, blocks protocol-relative and dangerous schemes', () => {
  assert.equal(isSafeMediaUrl('https://example.supabase.co/storage/v1/object/public/dckap-media/a.png'), true);
  assert.equal(isSafeMediaUrl('/DCKAP_web/media/GCT_image.jpg'), true);

  assert.equal(isSafeMediaUrl('//evil.example/a.png'), false);
  assert.equal(isSafeMediaUrl('javascript:alert(1)'), false);
  assert.equal(isSafeMediaUrl('data:image/svg+xml,<svg></svg>'), false);
  assert.equal(isSafeMediaUrl(''), false);
});

test('extractStorageObjectPath extracts valid paths from configured bucket only', () => {
  const base = 'https://example.supabase.co';
  const bucket = 'dckap-media';

  assert.equal(
    extractStorageObjectPath(`${base}/storage/v1/object/public/${bucket}/projects/123-demo.png`, base, bucket),
    'projects/123-demo.png',
  );
  assert.equal(
    extractStorageObjectPath(`${base}/storage/v1/object/public/${bucket}/events/pic%201.jpg?t=1`, base, bucket),
    'events/pic 1.jpg',
  );
  // External / other bucket / local static / traversal must return null
  assert.equal(extractStorageObjectPath('https://other.example/projects/a.png', base, bucket), null);
  assert.equal(extractStorageObjectPath(`${base}/storage/v1/object/public/other-bucket/a.png`, base, bucket), null);
  assert.equal(extractStorageObjectPath('/DCKAP_web/media/GCT_image.jpg', base, bucket), null);
  assert.equal(extractStorageObjectPath(`${base}/storage/v1/object/public/${bucket}/../secret.txt`, base, bucket), null);
});

test('validateUploadFile enforces MIME allowlist, blocks SVG, and enforces size limits', () => {
  assert.equal(validateUploadFile({ type: 'image/png', size: 1024 }), null);
  assert.equal(validateUploadFile({ type: 'image/jpeg', size: 5 * 1024 * 1024 }), null);
  assert.equal(validateUploadFile({ type: 'video/mp4', size: 20 * 1024 * 1024 }), null);

  assert.match(validateUploadFile({ type: 'image/svg+xml', size: 512 }), /Unsupported file type/i);
  assert.match(validateUploadFile({ type: 'text/html', size: 128 }), /Unsupported file type/i);
  assert.match(validateUploadFile({ type: 'image/png', size: 11 * 1024 * 1024 }), /10 MB/i);
  assert.match(validateUploadFile({ type: 'video/mp4', size: 51 * 1024 * 1024 }), /50 MB/i);
});

test('isSessionExpired handles missing, valid, near-expiry, and expired sessions', () => {
  const now = Math.floor(Date.now() / 1000);
  assert.equal(isSessionExpired(null), true);
  assert.equal(isSessionExpired({}), true);
  assert.equal(isSessionExpired({ access_token: 'tok', expires_at: now + 3600 }), false);
  assert.equal(isSessionExpired({ access_token: 'tok', expires_at: now + 10 }), true);
  assert.equal(isSessionExpired({ access_token: 'tok', expires_at: now - 5 }), true);
});
