/*
 * Pure helper utilities for Phase 4 CMS Overview, Media Library, and Site Settings.
 * Safe to run in both browser and Node unit tests.
 */

const ALLOWED_EXTENSIONS = new Set([
  'jpg',
  'jpeg',
  'png',
  'webp',
  'gif',
  'avif',
  'mp4',
  'webm',
  'ogg',
  'mov',
  'm4v',
]);

export function isAllowedExtension(filename) {
  if (!filename || typeof filename !== 'string') return false;
  const parts = filename.trim().toLowerCase().split('.');
  if (parts.length < 2) return false;
  const ext = parts.pop();
  return ALLOWED_EXTENSIONS.has(ext);
}

export function formatFileSize(bytes) {
  const num = Number(bytes || 0);
  if (!Number.isFinite(num) || num <= 0) return '—';
  if (num < 1024) return `${num} B`;
  if (num < 1024 * 1024) return `${(num / 1024).toFixed(1)} KB`;
  return `${(num / (1024 * 1024)).toFixed(2)} MB`;
}

export function computeDashboardStats({
  projects = [],
  events = [],
  activities = [],
  applications = [],
} = {}) {
  const p = Array.isArray(projects) ? projects : [];
  const e = Array.isArray(events) ? events : [];
  const act = Array.isArray(activities) ? activities : [];
  const apps = Array.isArray(applications) ? applications : [];

  const publishedProjects = p.filter((x) => Boolean(x.published)).length;
  const draftProjects = p.length - publishedProjects;
  const publishedEvents = e.filter((x) => Boolean(x.published)).length;
  const newApplications = apps.filter((x) => x.status === 'new').length;

  const recentItems = [
    ...p.map((x) => ({
      id: `project-${x.id}`,
      type: 'Project',
      tab: 'projects',
      title: x.title || 'Untitled Project',
      published: Boolean(x.published),
      updatedAt: x.updated_at || x.created_at || '',
    })),
    ...e.map((x) => ({
      id: `event-${x.id}`,
      type: 'Event',
      tab: 'events',
      title: x.title || 'Untitled Event',
      published: Boolean(x.published),
      updatedAt: x.updated_at || x.created_at || '',
    })),
    ...act.map((x) => ({
      id: `activity-${x.id}`,
      type: 'Activity',
      tab: 'activities',
      title: x.title || 'Untitled Activity',
      published: Boolean(x.published),
      updatedAt: x.updated_at || x.created_at || '',
    })),
    ...apps.map((x) => ({
      id: `application-${x.id}`,
      type: 'Application',
      tab: 'applications',
      title: x.startup_name || x.applicant_name || 'Application',
      published: null,
      status: x.status || 'new',
      updatedAt: x.updated_at || x.created_at || '',
    })),
  ]
    .sort((a, b) => new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime())
    .slice(0, 8);

  return {
    totalProjects: p.length,
    publishedProjects,
    draftProjects,
    totalEvents: e.length,
    publishedEvents,
    totalActivities: act.length,
    totalApplications: apps.length,
    newApplications,
    recentItems,
  };
}

function extractUrls(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => (typeof item === 'string' ? item.trim() : (item?.url || item?.src || '').trim()))
    .filter(Boolean);
}

export function findMediaReferences(
  targetUrl,
  { projects = [], events = [], activities = [], siteSettings = null } = {},
) {
  if (!targetUrl || typeof targetUrl !== 'string') return [];
  const needle = targetUrl.trim();
  const refs = [];

  for (const p of Array.isArray(projects) ? projects : []) {
    const urls = [...extractUrls(p.images), ...extractUrls(p.media)];
    if (urls.includes(needle)) {
      refs.push({ type: 'Project', title: p.title || 'Untitled Project', published: Boolean(p.published) });
    }
  }

  for (const e of Array.isArray(events) ? events : []) {
    if (extractUrls(e.images).includes(needle)) {
      refs.push({ type: 'Event', title: e.title || 'Untitled Event', published: Boolean(e.published) });
    }
  }

  for (const a of Array.isArray(activities) ? activities : []) {
    if (extractUrls(a.images).includes(needle)) {
      refs.push({ type: 'Activity', title: a.title || 'Untitled Activity', published: Boolean(a.published) });
    }
  }

  if (siteSettings && typeof siteSettings === 'object') {
    for (const field of ['hero_image_url', 'og_image_url', 'logo_url']) {
      if (String(siteSettings[field] || '').trim() === needle) {
        refs.push({ type: 'Site Settings', title: field, published: true });
      }
    }
  }

  return refs;
}

export function filterMediaItems(items, { search = '', mediaType = 'all' } = {}) {
  const q = String(search || '').trim().toLowerCase();
  return (Array.isArray(items) ? items : []).filter((item) => {
    if (mediaType && mediaType !== 'all' && item.media_type !== mediaType) return false;
    if (!q) return true;
    return [item.file_name, item.alt_text, item.storage_path, item.mime_type]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
      .includes(q);
  });
}
