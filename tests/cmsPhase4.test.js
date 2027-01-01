import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeDashboardStats,
  filterMediaItems,
  findMediaReferences,
  formatFileSize,
  isAllowedExtension,
} from '../src/utils/cmsHelpers.js';
import { validateUploadFile } from '../src/lib/supabase.js';

test('computeDashboardStats calculates accurate counts from real records', () => {
  const stats = computeDashboardStats({
    projects: [
      { id: '1', title: 'P1', published: true, updated_at: '2027-01-02T00:00:00Z' },
      { id: '2', title: 'P2', published: false, updated_at: '2027-01-01T00:00:00Z' },
    ],
    events: [{ id: 'e1', title: 'E1', published: true, updated_at: '2027-01-04T00:00:00Z' }],
    activities: [{ id: 'a1', title: 'A1', published: true, updated_at: '2027-01-03T00:00:00Z' }],
    applications: [
      { id: 'app1', startup_name: 'S1', status: 'new', created_at: '2027-01-05T00:00:00Z' },
      { id: 'app2', startup_name: 'S2', status: 'shortlisted', created_at: '2027-01-01T00:00:00Z' },
    ],
  });

  assert.equal(stats.totalProjects, 2);
  assert.equal(stats.publishedProjects, 1);
  assert.equal(stats.draftProjects, 1);
  assert.equal(stats.totalEvents, 1);
  assert.equal(stats.publishedEvents, 1);
  assert.equal(stats.totalActivities, 1);
  assert.equal(stats.totalApplications, 2);
  assert.equal(stats.newApplications, 1);
  assert.equal(stats.recentItems[0].title, 'S1');
});

test('findMediaReferences detects references across projects, events, activities, and site settings', () => {
  const url = 'https://example.supabase.co/storage/v1/object/public/dckap-media/hero.png';
  const refs = findMediaReferences(url, {
    projects: [{ title: 'Alpha', images: [url], media: [], published: true }],
    events: [{ title: 'Beta', images: [{ url }], published: false }],
    activities: [{ title: 'Gamma', images: ['https://other.example/x.png'], published: true }],
    siteSettings: { hero_image_url: url, og_image_url: '', logo_url: '' },
  });

  assert.equal(refs.length, 3);
  assert.deepEqual(
    refs.map((r) => r.type),
    ['Project', 'Event', 'Site Settings'],
  );
  assert.equal(findMediaReferences('https://unused.example/u.png', {}).length, 0);
});

test('filterMediaItems, formatFileSize, and isAllowedExtension behave safely', () => {
  const items = [
    { file_name: 'logo.png', alt_text: 'DCKAP logo', mime_type: 'image/png', media_type: 'image' },
    { file_name: 'demo.mp4', alt_text: 'Walkthrough', mime_type: 'video/mp4', media_type: 'video' },
  ];
  assert.equal(filterMediaItems(items, { mediaType: 'image' }).length, 1);
  assert.equal(filterMediaItems(items, { search: 'walkthrough' }).length, 1);

  assert.equal(formatFileSize(500), '500 B');
  assert.equal(formatFileSize(2048), '2.0 KB');
  assert.equal(formatFileSize(2 * 1024 * 1024), '2.00 MB');

  assert.equal(isAllowedExtension('photo.webp'), true);
  assert.equal(isAllowedExtension('clip.mp4'), true);
  assert.equal(isAllowedExtension('xss.svg'), false);
  assert.equal(isAllowedExtension('shell.php'), false);
  assert.equal(isAllowedExtension('page.html'), false);

  // validateUploadFile blocks dangerous extension even if MIME is spoofed
  assert.match(
    validateUploadFile({ name: 'bad.svg', type: 'image/png', size: 100 }),
    /Unsafe file extension/i,
  );
});
