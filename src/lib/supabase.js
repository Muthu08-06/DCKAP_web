/*
 * Minimal zero-dependency Supabase REST / Auth / Storage client.
 * Reads ONLY public anon credentials from Vite environment variables.
 * NEVER place a Supabase service_role key in frontend code.
 */
const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
const STORAGE_BUCKET = import.meta.env.VITE_SUPABASE_BUCKET || 'dckap-media';
const SESSION_KEY = 'dckap_supabase_session';

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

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

function getHeaders(accessToken, extra = {}) {
  return {
    apikey: SUPABASE_ANON_KEY,
    Authorization: `Bearer ${accessToken || SUPABASE_ANON_KEY}`,
    'Content-Type': 'application/json',
    ...extra,
  };
}

export async function signInWithPassword(email, password) {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
  }

  const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_ANON_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error_description || data.msg || 'Sign-in failed.');
  }

  saveSession(data);
  return data;
}

export function getStoredSession() {
  return readStoredSession();
}

export function signOut() {
  saveSession(null);
}

export async function listRows(table, accessToken) {
  if (!isSupabaseConfigured) return [];
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?select=*&order=created_at.desc`, {
    headers: getHeaders(accessToken),
  });
  if (!res.ok) throw new Error(`Failed to fetch ${table}.`);
  return res.json();
}

export async function listPublishedRows(table) {
  if (!isSupabaseConfigured) return [];
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/${table}?select=*&published=eq.true&order=created_at.desc`,
    { headers: getHeaders(null) },
  );
  if (!res.ok) throw new Error(`Failed to load published ${table}.`);
  return res.json();
}

export async function getPublicRowById(table, id) {
  if (!isSupabaseConfigured) return null;
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/${table}?select=*&id=eq.${encodeURIComponent(id)}&limit=1`,
    { headers: getHeaders(null) },
  );
  if (!res.ok) return null;
  const rows = await res.json();
  return Array.isArray(rows) && rows.length > 0 ? rows[0] : null;
}

export async function upsertSingleton(table, row, accessToken) {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase is not configured. Changes cannot be saved yet.');
  }
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?on_conflict=id`, {
    method: 'POST',
    headers: getHeaders(accessToken, {
      Prefer: 'resolution=merge-duplicates,return=representation',
    }),
    body: JSON.stringify(row),
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const detail = data?.message || data?.error || data?.hint || `Failed to save ${table}.`;
    throw new Error(detail);
  }
  return Array.isArray(data) ? data[0] : data;
}

export async function upsertRow(table, row, accessToken) {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase is not configured. Changes cannot be saved yet.');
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
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const detail = data?.message || data?.error || data?.hint || `Failed to save ${table} item.`;
    throw new Error(detail);
  }
  return Array.isArray(data) ? data[0] : data;
}

export async function deleteRow(table, id, accessToken) {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase is not configured.');
  }
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/${table}?id=eq.${encodeURIComponent(id)}`,
    {
      method: 'DELETE',
      headers: getHeaders(accessToken),
    },
  );
  if (!res.ok) throw new Error(`Failed to delete item from ${table}.`);
}

export async function uploadImage(folder, file, accessToken) {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase is not configured. Image uploads require Supabase Storage.');
  }
  const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
  const path = `${folder}/${safeName}`;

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
    let msg = 'Image upload failed. Check bucket policies and permissions.';
    try {
      const errData = await res.json();
      if (errData?.message || errData?.error) {
        msg = errData.message || errData.error;
      }
    } catch {
      /* keep default message */
    }
    throw new Error(msg);
  }
  return `${SUPABASE_URL}/storage/v1/object/public/${STORAGE_BUCKET}/${path}`;
}
