/*
 * Minimal zero-dependency Supabase REST / Auth / Storage client.
 * Reads ONLY public anon/publishable credentials from Vite environment variables.
 * NEVER place a Supabase service_role or secret key in frontend code.
 */
const META_ENV = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {};
const SUPABASE_URL = (META_ENV.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
const SUPABASE_ANON_KEY = META_ENV.VITE_SUPABASE_ANON_KEY || '';
const STORAGE_BUCKET = META_ENV.VITE_SUPABASE_BUCKET || 'dckap-media';
const SESSION_KEY = 'dckap_supabase_session';

const ALLOWED_TABLES = new Set([
  'projects',
  'events',
  'activities',
  'site_settings',
  'site_media',
  'applications',
  'email_logs',
]);

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
]);
const ALLOWED_VIDEO_TYPES = new Set([
  'video/mp4',
  'video/webm',
  'video/ogg',
  'video/quicktime',
]);
const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

export function isSafeHttpUrl(value) {
  if (!value || typeof value !== 'string') return false;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isSafeMediaUrl(value) {
  if (!value || typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  // Allow same-origin root-relative paths (e.g. /DCKAP_web/media/...), block protocol-relative //
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return true;
  }
  return isSafeHttpUrl(trimmed);
}

export function extractStorageObjectPath(publicUrl, baseUrl = SUPABASE_URL, bucket = STORAGE_BUCKET) {
  if (!publicUrl || typeof publicUrl !== 'string' || !baseUrl || !bucket) return null;
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const prefix = `${cleanBase}/storage/v1/object/public/${bucket}/`;
  const trimmed = publicUrl.trim();
  if (!trimmed.startsWith(prefix)) return null;
  const rawPath = trimmed.slice(prefix.length).split('?')[0].split('#')[0];
  if (!rawPath) return null;
  let decoded;
  try {
    decoded = decodeURIComponent(rawPath);
  } catch {
    return null;
  }
  if (!decoded || decoded.includes('..') || decoded.startsWith('/')) return null;
  return decoded;
}

function assertAllowedTable(table) {
  if (!ALLOWED_TABLES.has(table)) {
    throw new Error('Invalid content table.');
  }
}

function createApiError(message, status) {
  const err = new Error(message);
  if (status) err.status = status;
  return err;
}

function readStoredSession() {
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveSession(session) {
  try {
    if (session) {
      window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } else {
      window.sessionStorage.removeItem(SESSION_KEY);
    }
  } catch {
    /* ignore storage errors */
  }
}

function normalizeSession(data) {
  if (!data || typeof data !== 'object') return null;
  const expiresAt =
    typeof data.expires_at === 'number'
      ? data.expires_at
      : typeof data.expires_in === 'number'
        ? Math.floor(Date.now() / 1000) + data.expires_in
        : null;
  return { ...data, expires_at: expiresAt };
}

export function isSessionExpired(session, skewSeconds = 30) {
  if (!session?.access_token) return true;
  if (typeof session.expires_at !== 'number') return false;
  return Math.floor(Date.now() / 1000) >= session.expires_at - skewSeconds;
}

function getHeaders(accessToken, extra = {}) {
  return {
    apikey: SUPABASE_ANON_KEY,
    Authorization: `Bearer ${accessToken || SUPABASE_ANON_KEY}`,
    'Content-Type': 'application/json',
    ...extra,
  };
}

function friendlyErrorMessage(res, data, fallback) {
  if (res.status === 401) return 'Your session has expired. Please sign in again.';
  if (res.status === 403) return 'You do not have permission to perform this action.';
  if (data && typeof data === 'object') {
    if (data.code === '42501') return 'You do not have permission to perform this action.';
    if (data.code === 'PGRST205') return 'The requested database table is not available yet.';
    if (data.code === '23505') return 'A record with these unique details already exists.';
  }
  return fallback;
}

async function safeParseJson(res) {
  try {
    const text = await res.text();
    return text ? JSON.parse(text) : null;
  } catch {
    return null;
  }
}

export async function signInWithPassword(email, password) {
  if (!isSupabaseConfigured) {
    throw createApiError('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
  }

  const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_ANON_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });

  const data = await safeParseJson(res);
  if (!res.ok) {
    throw createApiError(
      data?.error_description || data?.msg || 'Invalid email or password.',
      res.status,
    );
  }

  const session = normalizeSession(data);
  saveSession(session);
  return session;
}

export async function refreshSession(currentSession) {
  if (!isSupabaseConfigured || !currentSession?.refresh_token) {
    saveSession(null);
    return null;
  }

  const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_ANON_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ refresh_token: currentSession.refresh_token }),
  });

  if (!res.ok) {
    saveSession(null);
    return null;
  }

  const data = await safeParseJson(res);
  const next = normalizeSession(data);
  saveSession(next);
  return next;
}

export function getStoredSession() {
  return readStoredSession();
}

export async function checkIsAdmin(accessToken) {
  if (!isSupabaseConfigured || !accessToken) return false;
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/is_admin`, {
      method: 'POST',
      headers: getHeaders(accessToken),
      body: JSON.stringify({}),
    });
    if (res.status === 401) {
      throw createApiError('Your session has expired. Please sign in again.', 401);
    }
    if (!res.ok) return false;
    const data = await safeParseJson(res);
    return data === true;
  } catch (err) {
    if (err?.status === 401) throw err;
    return false;
  }
}

export async function signOut(accessToken) {
  const token = accessToken || readStoredSession()?.access_token;
  saveSession(null);
  if (!isSupabaseConfigured || !token) return;
  try {
    await fetch(`${SUPABASE_URL}/auth/v1/logout`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${token}`,
      },
    });
  } catch {
    /* ignore network failures during logout */
  }
}

export async function listRows(table, accessToken) {
  assertAllowedTable(table);
  if (!isSupabaseConfigured) return [];
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?select=*&order=created_at.desc`, {
    headers: getHeaders(accessToken),
  });
  const data = await safeParseJson(res);
  if (!res.ok) {
    throw createApiError(friendlyErrorMessage(res, data, `Failed to load ${table}.`), res.status);
  }
  return Array.isArray(data) ? data : [];
}

export async function listPublishedRows(table) {
  assertAllowedTable(table);
  if (!isSupabaseConfigured) return [];
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/${table}?select=*&published=eq.true&order=created_at.desc`,
    { headers: getHeaders(null) },
  );
  const data = await safeParseJson(res);
  if (!res.ok) {
    throw createApiError(
      friendlyErrorMessage(res, data, `Unable to load published ${table}.`),
      res.status,
    );
  }
  return Array.isArray(data) ? data : [];
}

export async function getPublicRowById(table, id) {
  assertAllowedTable(table);
  if (!isSupabaseConfigured) return null;
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/${table}?select=*&id=eq.${encodeURIComponent(id)}&limit=1`,
    { headers: getHeaders(null) },
  );
  if (!res.ok) return null;
  const rows = await safeParseJson(res);
  return Array.isArray(rows) && rows.length > 0 ? rows[0] : null;
}

export async function upsertSingleton(table, row, accessToken) {
  assertAllowedTable(table);
  if (!isSupabaseConfigured) {
    throw createApiError('Supabase is not configured. Changes cannot be saved yet.');
  }
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?on_conflict=id`, {
    method: 'POST',
    headers: getHeaders(accessToken, {
      Prefer: 'resolution=merge-duplicates,return=representation',
    }),
    body: JSON.stringify(row),
  });
  const data = await safeParseJson(res);
  if (!res.ok) {
    throw createApiError(
      friendlyErrorMessage(res, data, `Failed to save ${table} settings.`),
      res.status,
    );
  }
  return Array.isArray(data) ? data[0] : data;
}

export async function upsertRow(table, row, accessToken) {
  assertAllowedTable(table);
  if (!isSupabaseConfigured) {
    throw createApiError('Supabase is not configured. Changes cannot be saved yet.');
  }
  const isUpdate = Boolean(row.id);
  const url = isUpdate
    ? `${SUPABASE_URL}/rest/v1/${table}?id=eq.${encodeURIComponent(row.id)}`
    : `${SUPABASE_URL}/rest/v1/${table}`;

  const res = await fetch(url, {
    method: isUpdate ? 'PATCH' : 'POST',
    headers: getHeaders(accessToken, { Prefer: 'return=representation' }),
    body: JSON.stringify(row),
  });
  const data = await safeParseJson(res);
  if (!res.ok) {
    throw createApiError(
      friendlyErrorMessage(res, data, `Failed to save ${table} item.`),
      res.status,
    );
  }
  return Array.isArray(data) ? data[0] : data;
}

export async function deleteRow(table, id, accessToken) {
  assertAllowedTable(table);
  if (!isSupabaseConfigured) {
    throw createApiError('Supabase is not configured.');
  }
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/${table}?id=eq.${encodeURIComponent(id)}`,
    {
      method: 'DELETE',
      headers: getHeaders(accessToken),
    },
  );
  if (!res.ok) {
    const data = await safeParseJson(res);
    throw createApiError(
      friendlyErrorMessage(res, data, `Failed to delete item from ${table}.`),
      res.status,
    );
  }
}

export function validateUploadFile(file) {
  if (!file) return 'No file selected.';
  const mime = (file.type || '').toLowerCase();
  const isImage = ALLOWED_IMAGE_TYPES.has(mime);
  const isVideo = ALLOWED_VIDEO_TYPES.has(mime);

  if (file.name) {
    const lowerName = String(file.name).trim().toLowerCase();
    const ext = lowerName.includes('.') ? lowerName.split('.').pop() : '';
    const blocked = new Set(['svg', 'html', 'htm', 'js', 'mjs', 'cjs', 'php', 'exe', 'sh', 'bat', 'ps1']);
    if (blocked.has(ext)) {
      return 'Unsafe file extension blocked. Upload JPG, PNG, WebP, GIF, AVIF images or MP4, WebM, OGG, MOV videos.';
    }
  }

  if (!isImage && !isVideo) {
    return 'Unsupported file type. Upload JPG, PNG, WebP, GIF, AVIF images or MP4, WebM, OGG, MOV videos.';
  }
  if (isImage && file.size > MAX_IMAGE_BYTES) {
    return 'Image exceeds the 10 MB upload limit.';
  }
  if (isVideo && file.size > MAX_VIDEO_BYTES) {
    return 'Video exceeds the 50 MB upload limit.';
  }
  return null;
}

export async function uploadImage(folder, file, accessToken) {
  if (!isSupabaseConfigured) {
    throw createApiError('Supabase is not configured. Image uploads require Supabase Storage.');
  }
  const validationError = validateUploadFile(file);
  if (validationError) {
    throw createApiError(validationError, 400);
  }

  const safeFolder = String(folder || 'uploads').replace(/[^a-zA-Z0-9/_-]/g, '');
  const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
  const path = `${safeFolder}/${safeName}`;

  const res = await fetch(`${SUPABASE_URL}/storage/v1/object/${STORAGE_BUCKET}/${path}`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': file.type || 'application/octet-stream',
      'x-upsert': 'true',
    },
    body: file,
  });

  if (!res.ok) {
    const errData = await safeParseJson(res);
    throw createApiError(
      friendlyErrorMessage(res, errData, 'Upload failed. Check file type, size, and permissions.'),
      res.status,
    );
  }
  return `${SUPABASE_URL}/storage/v1/object/public/${STORAGE_BUCKET}/${path}`;
}

export async function listStorageObjects(prefix = '', accessToken) {
  if (!isSupabaseConfigured || !accessToken) return [];
  const res = await fetch(`${SUPABASE_URL}/storage/v1/object/list/${STORAGE_BUCKET}`, {
    method: 'POST',
    headers: getHeaders(accessToken),
    body: JSON.stringify({ prefix, limit: 100, offset: 0, sortBy: { column: 'created_at', order: 'desc' } }),
  });
  const data = await safeParseJson(res);
  if (!res.ok) {
    throw createApiError(friendlyErrorMessage(res, data, 'Failed to list Storage objects.'), res.status);
  }
  return Array.isArray(data) ? data : [];
}

export async function submitApplication(payload, transport = fetch) {
  if (!isSupabaseConfigured) {
    throw createApiError('Application service is not configured yet. Please try again later.');
  }

  // FAIL-CLOSED: All public submissions MUST go through the submit-application Edge Function
  // (server-side validation, payload cap, honeypot, rate limit, duplicate check, and email logs).
  // There is intentionally NO direct PostgREST fallback that could bypass server-side controls.
  let fnRes;
  try {
    fnRes = await transport(`${SUPABASE_URL}/functions/v1/submit-application`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
  } catch {
    throw createApiError(
      'Unable to reach the application submission service. Please try again shortly.',
      503,
    );
  }

  const fnData = await safeParseJson(fnRes);
  if (fnRes.ok && fnData?.ok) {
    return {
      mode: 'edge_function',
      reference_code: fnData.reference_code,
      email_status: fnData.email_status || 'skipped_unconfigured',
      admin_email_status: fnData.admin_email_status || 'skipped_unconfigured',
    };
  }

  if (fnRes.status === 404) {
    throw createApiError(
      'Online applications are temporarily unavailable while server setup completes. Please try again later.',
      503,
    );
  }

  throw createApiError(
    fnData?.error || 'Could not submit your application right now. Please check your details and try again.',
    fnRes.status,
  );
}

export async function sendApplicationStatusEmail(applicationId, status, message, accessToken) {
  if (!isSupabaseConfigured || !accessToken) {
    return {
      ok: false,
      email_status: 'skipped_unconfigured',
      error: 'Supabase is not configured or session is missing.',
    };
  }
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/notify-status-update`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ application_id: applicationId, status, message }),
    });
    const data = await safeParseJson(res);
    if (res.status === 401) {
      throw createApiError('Your session has expired. Please sign in again.', 401);
    }
    if (!res.ok) {
      return {
        ok: false,
        email_status: res.status === 404 ? 'skipped_unconfigured' : 'failed',
        error: data?.error || 'Status-update email function is not available.',
      };
    }
    return {
      ok: Boolean(data?.ok),
      email_status: data?.email_status || 'skipped_unconfigured',
      error: data?.error || '',
    };
  } catch (err) {
    if (err?.status === 401) throw err;
    return {
      ok: false,
      email_status: 'failed',
      error: 'Could not reach the email notification service.',
    };
  }
}

export async function listEmailLogs(accessToken) {
  if (!isSupabaseConfigured || !accessToken) return [];
  const res = await fetch(`${SUPABASE_URL}/rest/v1/email_logs?select=*&order=created_at.desc&limit=50`, {
    headers: getHeaders(accessToken),
  });
  const data = await safeParseJson(res);
  if (!res.ok) {
    throw createApiError(friendlyErrorMessage(res, data, 'Failed to load email logs.'), res.status);
  }
  return Array.isArray(data) ? data : [];
}

export async function deleteStorageObject(publicUrl, accessToken) {
  const objectPath = extractStorageObjectPath(publicUrl);
  if (!objectPath) {
    return { skipped: true, ok: true, path: null };
  }
  if (!isSupabaseConfigured) {
    return { skipped: false, ok: false, path: objectPath, error: 'Supabase is not configured.' };
  }
  try {
    const encodedPath = objectPath.split('/').map(encodeURIComponent).join('/');
    const res = await fetch(`${SUPABASE_URL}/storage/v1/object/${STORAGE_BUCKET}/${encodedPath}`, {
      method: 'DELETE',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    if (!res.ok) {
      const errData = await safeParseJson(res);
      return {
        skipped: false,
        ok: false,
        path: objectPath,
        status: res.status,
        error: friendlyErrorMessage(res, errData, 'Could not remove file from Storage.'),
      };
    }
    return { skipped: false, ok: true, path: objectPath };
  } catch (err) {
    return {
      skipped: false,
      ok: false,
      path: objectPath,
      error: err?.message || 'Network error while removing file from Storage.',
    };
  }
}
