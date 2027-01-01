import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { ApplicationsPanel } from '../components/admin/ApplicationsPanel.jsx';
import { DashboardOverview } from '../components/admin/DashboardOverview.jsx';
import { MediaLibraryPanel } from '../components/admin/MediaLibraryPanel.jsx';
import { SiteSettingsPanel } from '../components/admin/SiteSettingsPanel.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Modal } from '../components/ui/Modal.jsx';
import { siteConfig } from '../data/siteConfig.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import {
  checkIsAdmin,
  deleteRow,
  deleteStorageObject,
  extractStorageObjectPath,
  getStoredSession,
  isSafeHttpUrl,
  isSessionExpired,
  isSupabaseConfigured,
  listRows,
  refreshSession,
  signInWithPassword,
  signOut,
  uploadImage,
  upsertRow,
} from '../lib/supabase.js';
import './AdminPage.css';

const TABS = [
  { id: 'overview', label: 'Overview', desc: 'Live summary of content, drafts, and incoming applications.' },
  { id: 'applications', label: 'Applications', desc: 'Review incoming applications, update statuses, add internal notes, and send updates.' },
  { id: 'projects', label: 'Projects', desc: 'Create, edit, preview, publish, and organize student project showcases.' },
  { id: 'events', label: 'Events', desc: 'Manage featured events, external links, counters, and archive images.' },
  { id: 'activities', label: 'Activities', desc: 'Manage visits, workshops, details, and expandable media galleries.' },
  { id: 'media', label: 'Media Library', desc: 'Upload, search, reuse, and safely delete media in dckap-media.' },
  { id: 'home', label: 'Site Settings', desc: 'Manage Hero announcement, SEO, branding, contact info, and social links.' },
];

const EMPTY_ITEMS = {
  projects: {
    title: '',
    short_desc: '',
    problem: '',
    category: '',
    featured: false,
    images: [],
    team_members: [],
    media: [],
    published: false,
  },
  events: {
    title: '',
    tamil_title: '',
    status_label: '',
    short_desc: '',
    date: '',
    location: '',
    organisers: '',
    official_url: '',
    recap_url: '',
    images: [],
    stats: [],
    published: false,
  },
  activities: {
    title: '',
    date: '',
    location: '',
    short_desc: '',
    details: '',
    images: [],
    published: false,
  },
};

function normalizeArray(raw) {
  if (Array.isArray(raw)) return raw;
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

function extractUrlsFromArray(raw) {
  return normalizeArray(raw)
    .map((entry) => (typeof entry === 'string' ? entry.trim() : (entry?.url || entry?.src || '').trim()))
    .filter(Boolean);
}

function isVideoFile(file) {
  if (file?.type && file.type.startsWith('video/')) return true;
  return /\.(mp4|webm|ogg|mov|m4v)$/i.test(file?.name || '');
}

function isVideoUrl(url) {
  return /\.(mp4|webm|ogg|mov|m4v)(\?|$)/i.test(String(url || ''));
}

function isValidOptionalUrl(value) {
  const trimmed = (value || '').trim();
  if (!trimmed) return true;
  return isSafeHttpUrl(trimmed);
}

function TabIcon({ id }) {
  const props = {
    width: 18,
    height: 18,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.9,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  };
  switch (id) {
    case 'applications':
      return (
        <svg {...props}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="8" y1="13" x2="16" y2="13" />
          <line x1="8" y1="17" x2="13" y2="17" />
        </svg>
      );
    case 'home':
      return (
        <svg {...props}>
          <path d="M3 9.5 12 3l9 6.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.5Z" />
          <path d="M9 21V12h6v9" />
        </svg>
      );
    case 'projects':
      return (
        <svg {...props}>
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
          <rect x="14" y="14" width="7" height="7" rx="1" />
        </svg>
      );
    case 'events':
      return (
        <svg {...props}>
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      );
    case 'activities':
      return (
        <svg {...props}>
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </svg>
      );
    default:
      return null;
  }
}

export default function AdminPage() {
  useDocumentTitle(
    'Admin Console',
    'Authorized content management console for DCKAP Incubation Centre.',
    { noIndex: true },
  );

  // authState: 'unconfigured' | 'signed_out' | 'verifying' | 'unauthorized' | 'authorized'
  const [authState, setAuthState] = useState(() => {
    if (!isSupabaseConfigured) return 'unconfigured';
    return getStoredSession()?.access_token ? 'verifying' : 'signed_out';
  });
  const [session, setSession] = useState(() => getStoredSession());
  const [activeTab, setActiveTab] = useState('overview');
  const [previewItem, setPreviewItem] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [sessionExpired, setSessionExpired] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [draft, setDraft] = useState(EMPTY_ITEMS.projects);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [pendingMediaDeletes, setPendingMediaDeletes] = useState([]);

  const token = session?.access_token || null;

  function queueMediaDelete(url) {
    if (!url || !extractStorageObjectPath(url)) return;
    setPendingMediaDeletes((prev) => (prev.includes(url) ? prev : [...prev, url]));
  }

  async function cleanupStorageUrls(urls) {
    const unique = Array.from(new Set(urls.filter((u) => extractStorageObjectPath(u))));
    if (unique.length === 0) return { failed: [], unauthorized: false };
    const results = await Promise.all(unique.map((u) => deleteStorageObject(u, token)));
    const unauthorized = results.some((r) => r.status === 401);
    const failed = results.filter((r) => !r.ok);
    return { failed, unauthorized };
  }

  const handleUnauthorizedSession = useCallback(async (expired = false) => {
    await signOut(token);
    setSession(null);
    setItems([]);
    setAuthState('signed_out');
    setSessionExpired(expired);
    setNotice('');
    setError(expired ? 'Your session has expired. Please sign in again.' : '');
  }, [token]);

  // Verify stored session + administrator allowlist on initial load
  useEffect(() => {
    let active = true;
    if (!isSupabaseConfigured) return undefined;

    const stored = getStoredSession();
    if (!stored?.access_token) {
      return undefined;
    }

    (async () => {
      try {
        let validSession = stored;
        if (isSessionExpired(stored)) {
          validSession = await refreshSession(stored);
          if (!active) return;
          if (!validSession?.access_token) {
            setSession(null);
            setSessionExpired(true);
            setError('Your session has expired. Please sign in again.');
            setAuthState('signed_out');
            return;
          }
          setSession(validSession);
        }

        const isAdmin = await checkIsAdmin(validSession.access_token);
        if (!active) return;
        setAuthState(isAdmin ? 'authorized' : 'unauthorized');
      } catch (err) {
        if (!active) return;
        if (err?.status === 401) {
          await signOut(stored.access_token);
          setSession(null);
          setSessionExpired(true);
          setError('Your session has expired. Please sign in again.');
          setAuthState('signed_out');
        } else {
          setAuthState('unauthorized');
        }
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const isCrudTab = activeTab === 'projects' || activeTab === 'events' || activeTab === 'activities';

  const loadTab = useCallback(
    async (tab) => {
      if (!isSupabaseConfigured || !token || authState !== 'authorized') return;
      if (tab !== 'projects' && tab !== 'events' && tab !== 'activities') return;
      setLoading(true);
      setError('');
      try {
        const data = await listRows(tab, token);
        setItems(Array.isArray(data) ? data : []);
      } catch (err) {
        if (err?.status === 401) {
          await handleUnauthorizedSession(true);
        } else {
          setError(err.message || 'Unable to load records.');
        }
      } finally {
        setLoading(false);
      }
    },
    [token, authState, handleUnauthorizedSession],
  );

  useEffect(() => {
    if (authState !== 'authorized' || !token || !isCrudTab) return undefined;
    let active = true;
    listRows(activeTab, token)
      .then((data) => {
        if (!active) return;
        setItems(Array.isArray(data) ? data : []);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        if (err?.status === 401) {
          handleUnauthorizedSession(true);
        } else {
          setError(err.message || 'Unable to load records.');
        }
      });

    return () => {
      active = false;
    };
  }, [activeTab, authState, token, isCrudTab, handleUnauthorizedSession]);

  function handleTabChange(nextTab) {
    setActiveTab(nextTab);
    setError('');
    setNotice('');
    setConfirmDeleteId(null);
    setPendingMediaDeletes([]);
    if (nextTab === 'projects' || nextTab === 'events' || nextTab === 'activities') {
      setDraft(EMPTY_ITEMS[nextTab]);
    }
  }

  async function handleLogin(event) {
    event.preventDefault();
    setError('');
    setNotice('');
    setSessionExpired(false);
    setSigningIn(true);

    try {
      const newSession = await signInWithPassword(email.trim(), password);
      setSession(newSession);
      setPassword('');
      setAuthState('verifying');

      const isAdmin = await checkIsAdmin(newSession.access_token);
      setAuthState(isAdmin ? 'authorized' : 'unauthorized');
    } catch (err) {
      setError(err.message || 'Sign-in failed.');
      setAuthState('signed_out');
    } finally {
      setSigningIn(false);
    }
  }

  async function handleLogout() {
    await signOut(token);
    setSession(null);
    setItems([]);
    setError('');
    setSessionExpired(false);
    setNotice('You have been signed out securely.');
    setAuthState('signed_out');
  }

  async function handlePrimaryImageSelect(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setUploading(true);
    setError('');
    setNotice('Uploading primary image…');
    try {
      const url = await uploadImage(activeTab, file, token);
      setDraft((prev) => ({ ...prev, images: [url] }));
      setNotice('Primary image uploaded. Click Save Entry to keep changes.');
    } catch (err) {
      if (err?.status === 401) {
        await handleUnauthorizedSession(true);
      } else {
        setError(err.message);
        setNotice('');
      }
    } finally {
      setUploading(false);
    }
  }

  async function handleImageSelect(event) {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (!files.length) return;
    setUploading(true);
    setError('');
    setNotice(`Uploading ${files.length} file(s)…`);
    try {
      const uploaded = await Promise.all(
        files.map(async (file) => {
          const url = await uploadImage(activeTab, file, token);
          return {
            url,
            type: isVideoFile(file) ? 'video' : 'image',
            name: file.name,
          };
        }),
      );
      setDraft((prev) => ({
        ...prev,
        images: [...normalizeArray(prev.images), ...uploaded],
      }));
      setNotice(`Uploaded ${uploaded.length} file(s). Click Save Entry to keep changes.`);
    } catch (err) {
      if (err?.status === 401) {
        await handleUnauthorizedSession(true);
      } else {
        setError(err.message);
        setNotice('');
      }
    } finally {
      setUploading(false);
    }
  }

  function removeEventImage(index) {
    const current = normalizeArray(draft.images);
    const removed = current[index];
    const removedUrl = typeof removed === 'string' ? removed : removed?.url || removed?.src;
    queueMediaDelete(removedUrl);
    setDraft((prev) => ({
      ...prev,
      images: normalizeArray(prev.images).filter((_, i) => i !== index),
    }));
  }

  async function handleProjectMediaSelect(event) {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (!files.length) return;
    setUploading(true);
    setError('');
    setNotice(`Uploading ${files.length} media file(s)…`);
    try {
      const uploaded = await Promise.all(
        files.map(async (file) => {
          const url = await uploadImage('projects/media', file, token);
          return { url, type: isVideoFile(file) ? 'video' : 'image', name: file.name };
        }),
      );
      setDraft((prev) => ({
        ...prev,
        media: [...normalizeArray(prev.media), ...uploaded],
      }));
      setNotice(`Uploaded ${uploaded.length} media file(s). Click Save Entry to keep changes.`);
    } catch (err) {
      if (err?.status === 401) {
        await handleUnauthorizedSession(true);
      } else {
        setError(err.message);
        setNotice('');
      }
    } finally {
      setUploading(false);
    }
  }

  function removeMediaItem(index) {
    const current = normalizeArray(draft.media);
    const removed = current[index];
    const removedUrl = typeof removed === 'string' ? removed : removed?.url || removed?.src;
    queueMediaDelete(removedUrl);
    setDraft((prev) => ({
      ...prev,
      media: normalizeArray(prev.media).filter((_, i) => i !== index),
    }));
  }

  function addTeamMember() {
    setDraft((prev) => ({
      ...prev,
      team_members: [...normalizeArray(prev.team_members), { name: '', linkedin_url: '' }],
    }));
  }

  function updateTeamMember(index, field, value) {
    setDraft((prev) => ({
      ...prev,
      team_members: normalizeArray(prev.team_members).map((member, i) =>
        i === index ? { ...member, [field]: value } : member,
      ),
    }));
  }

  function removeTeamMember(index) {
    setDraft((prev) => ({
      ...prev,
      team_members: normalizeArray(prev.team_members).filter((_, i) => i !== index),
    }));
  }

  function addStat() {
    setDraft((prev) => ({
      ...prev,
      stats: [...normalizeArray(prev.stats), { value: '', label: '' }],
    }));
  }

  function updateStat(index, field, value) {
    setDraft((prev) => ({
      ...prev,
      stats: normalizeArray(prev.stats).map((stat, i) =>
        i === index ? { ...stat, [field]: value } : stat,
      ),
    }));
  }

  function removeStat(index) {
    setDraft((prev) => ({
      ...prev,
      stats: normalizeArray(prev.stats).filter((_, i) => i !== index),
    }));
  }

  async function handleSave(event) {
    event.preventDefault();
    setError('');
    setNotice('');

    if (uploading) {
      setError('Please wait for file uploads to finish before saving.');
      return;
    }

    const trimmedTitle = (draft.title || '').trim();
    if (!trimmedTitle) {
      setError('Title is required.');
      return;
    }

    let payload;

    if (activeTab === 'projects') {
      const trimmedDesc = (draft.short_desc || '').trim();
      if (!trimmedDesc) {
        setError('Project description is required.');
        return;
      }

      const primaryImages = normalizeArray(draft.images)
        .map((img) => (typeof img === 'string' ? img.trim() : img?.src || img?.url || ''))
        .filter(Boolean);

      if (primaryImages.length === 0) {
        setError('Primary project image is required.');
        return;
      }

      const rawMembers = normalizeArray(draft.team_members);
      const cleanedMembers = [];
      for (const member of rawMembers) {
        const name = (member?.name || '').trim();
        const linkedinUrl = (member?.linkedin_url || '').trim();
        if (!name && !linkedinUrl) continue;
        if (!name) {
          setError('Each team member row must include a name (or remove the row).');
          return;
        }
        if (!isValidOptionalUrl(linkedinUrl)) {
          setError(`Please enter a valid http/https LinkedIn URL for ${name}.`);
          return;
        }
        cleanedMembers.push({ name, linkedin_url: linkedinUrl });
      }

      const cleanedMedia = normalizeArray(draft.media)
        .map((item) => {
          if (typeof item === 'string' && item.trim()) {
            return { url: item.trim(), type: isVideoUrl(item) ? 'video' : 'image', name: '' };
          }
          const url = (item?.url || item?.src || '').trim();
          if (!url) return null;
          return {
            url,
            type: item?.type === 'video' || isVideoUrl(url) ? 'video' : 'image',
            name: item?.name || '',
          };
        })
        .filter(Boolean);

      payload = {
        ...(draft.id ? { id: draft.id, updated_at: new Date().toISOString() } : {}),
        title: trimmedTitle,
        short_desc: trimmedDesc,
        problem: (draft.problem || '').trim(),
        category: (draft.category || '').trim(),
        featured: Boolean(draft.featured),
        images: [primaryImages[0]],
        team_members: cleanedMembers,
        media: cleanedMedia,
        published: Boolean(draft.published),
      };
    } else if (activeTab === 'events') {
      if (!isValidOptionalUrl(draft.official_url)) {
        setError('Official event website URL must start with http:// or https://');
        return;
      }
      if (!isValidOptionalUrl(draft.recap_url)) {
        setError('Event recap URL must start with http:// or https://');
        return;
      }

      const cleanedStats = normalizeArray(draft.stats)
        .map((s) => ({
          value: String(s?.value || '').trim(),
          label: String(s?.label || '').trim(),
        }))
        .filter((s) => s.value && s.label);

      payload = {
        ...(draft.id ? { id: draft.id, updated_at: new Date().toISOString() } : {}),
        title: trimmedTitle,
        tamil_title: (draft.tamil_title || '').trim(),
        status_label: (draft.status_label || '').trim(),
        short_desc: (draft.short_desc || '').trim(),
        date: (draft.date || '').trim(),
        location: (draft.location || '').trim(),
        organisers: (draft.organisers || '').trim(),
        official_url: (draft.official_url || '').trim(),
        recap_url: (draft.recap_url || '').trim(),
        images: normalizeArray(draft.images),
        stats: cleanedStats,
        published: Boolean(draft.published),
      };
    } else {
      payload = {
        ...(draft.id ? { id: draft.id, updated_at: new Date().toISOString() } : {}),
        title: trimmedTitle,
        date: (draft.date || '').trim(),
        location: (draft.location || '').trim(),
        short_desc: (draft.short_desc || '').trim(),
        details: (draft.details || '').trim(),
        images: normalizeArray(draft.images),
        published: Boolean(draft.published),
      };
    }

    setLoading(true);
    try {
      await upsertRow(activeTab, payload, token);
      const urlsToCleanup = [...pendingMediaDeletes];
      setPendingMediaDeletes([]);
      const { failed, unauthorized } = await cleanupStorageUrls(urlsToCleanup);
      if (unauthorized) {
        await handleUnauthorizedSession(true);
        return;
      }
      if (failed.length > 0) {
        setNotice(draft.id ? 'Entry updated successfully.' : 'Entry created successfully.');
        setError(
          `Entry saved, but ${failed.length} removed file(s) could not be deleted from Storage. Remove them manually in Supabase Storage.`,
        );
      } else {
        setNotice(draft.id ? 'Entry updated successfully.' : 'Entry created successfully.');
      }
      setDraft(EMPTY_ITEMS[activeTab]);
      await loadTab(activeTab);
    } catch (err) {
      if (err?.status === 401) {
        await handleUnauthorizedSession(true);
      } else {
        setError(err.message || 'Failed to save entry.');
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id) {
    setLoading(true);
    setError('');
    const targetItem = items.find((item) => item.id === id);
    const mediaUrls = targetItem
      ? [
          ...extractUrlsFromArray(targetItem.images),
          ...extractUrlsFromArray(targetItem.media),
        ]
      : [];
    try {
      await deleteRow(activeTab, id, token);
      setConfirmDeleteId(null);
      const { failed, unauthorized } = await cleanupStorageUrls(mediaUrls);
      if (unauthorized) {
        await handleUnauthorizedSession(true);
        return;
      }
      if (failed.length > 0) {
        setNotice('Record deleted from database.');
        setError(
          `Record deleted, but ${failed.length} associated file(s) could not be removed from Storage and may be orphaned.`,
        );
      } else {
        setNotice(
          mediaUrls.length > 0
            ? 'Entry and associated Storage media deleted.'
            : 'Entry deleted.',
        );
      }
      await loadTab(activeTab);
    } catch (err) {
      if (err?.status === 401) {
        await handleUnauthorizedSession(true);
      } else {
        setError(err.message || 'Failed to delete entry.');
      }
    } finally {
      setLoading(false);
    }
  }

  async function togglePublish(item) {
    setLoading(true);
    setError('');
    try {
      await upsertRow(
        activeTab,
        { id: item.id, published: !item.published, updated_at: new Date().toISOString() },
        token,
      );
      setNotice(`Entry ${!item.published ? 'published' : 'moved to drafts'}.`);
      await loadTab(activeTab);
    } catch (err) {
      if (err?.status === 401) {
        await handleUnauthorizedSession(true);
      } else {
        setError(err.message || 'Failed to update publish status.');
      }
    } finally {
      setLoading(false);
    }
  }

  function startEdit(item) {
    setNotice('');
    setError('');
    setPendingMediaDeletes([]);
    if (activeTab === 'projects') {
      const normalizedImages = normalizeArray(item.images)
        .map((img) => (typeof img === 'string' ? img : img?.src || img?.url || ''))
        .filter(Boolean);

      setDraft({
        ...EMPTY_ITEMS.projects,
        id: item.id,
        title: item.title || '',
        short_desc: item.short_desc || '',
        problem: item.problem || '',
        category: item.category || '',
        featured: Boolean(item.featured),
        published: Boolean(item.published),
        images: normalizedImages,
        team_members: normalizeArray(item.team_members).map((member) => ({
          name: typeof member?.name === 'string' ? member.name : '',
          linkedin_url:
            typeof member?.linkedin_url === 'string' ? member.linkedin_url : '',
        })),
        media: normalizeArray(item.media)
          .map((entry) => {
            if (typeof entry === 'string') {
              return { url: entry, type: isVideoUrl(entry) ? 'video' : 'image', name: '' };
            }
            const url = entry?.url || entry?.src || '';
            if (!url) return null;
            return {
              url,
              type: entry?.type === 'video' || isVideoUrl(url) ? 'video' : 'image',
              name: entry?.name || '',
            };
          })
          .filter(Boolean),
      });
    } else if (activeTab === 'events') {
      setDraft({
        ...EMPTY_ITEMS.events,
        ...item,
        images: normalizeArray(item.images),
        stats: normalizeArray(item.stats).map((s) => ({
          value: s?.value || '',
          label: s?.label || '',
        })),
      });
    } else {
      setDraft({
        ...EMPTY_ITEMS.activities,
        ...item,
        images: normalizeArray(item.images),
      });
    }
  }

  const activeTabMeta = TABS.find((t) => t.id === activeTab) || TABS[0];
  const primaryProjectImage =
    activeTab === 'projects' && normalizeArray(draft.images)[0]
      ? typeof normalizeArray(draft.images)[0] === 'string'
        ? normalizeArray(draft.images)[0]
        : normalizeArray(draft.images)[0]?.src || normalizeArray(draft.images)[0]?.url
      : null;

  // 1. Unconfigured / Verifying / Signed-Out / Unauthorized standalone auth screens
  if (authState !== 'authorized') {
    return (
      <div className="admin-auth-shell">
        <div className="admin-auth-panel">
          <div className="admin-auth-brand">
            <img
              src={siteConfig.logos.dckap.src}
              alt={siteConfig.logos.dckap.alt}
              className="admin-auth-logo"
            />
            <span className="admin-auth-badge">Admin Console</span>
          </div>

          {authState === 'unconfigured' ? (
            <>
              <h1 className="admin-auth-title">Configuration Required</h1>
              <p className="admin-auth-copy">
                Supabase environment variables (<code>VITE_SUPABASE_URL</code> and{' '}
                <code>VITE_SUPABASE_ANON_KEY</code>) are not configured for this build.
                The administrator console is locked until configured.
              </p>
              <div className="admin-auth-footer">
                <Link to="/" className="admin-back-link">
                  &larr; Return to public website
                </Link>
              </div>
            </>
          ) : authState === 'verifying' ? (
            <div className="admin-verifying" role="status" aria-live="polite">
              <span className="admin-spinner" aria-hidden="true" />
              <h1 className="admin-auth-title">Verifying Access</h1>
              <p className="admin-auth-copy">
                Checking administrator authorization against the database allowlist…
              </p>
            </div>
          ) : authState === 'unauthorized' ? (
            <>
              <h1 className="admin-auth-title admin-auth-title--danger">Access Denied</h1>
              <p className="admin-auth-copy">
                Your account is authenticated, but it is <strong>not authorized</strong>{' '}
                in <code>public.admin_users</code>. Please contact the DCKAP Incubation
                Centre administrator if you need access.
              </p>
              <div className="admin-auth-actions">
                <Button type="button" variant="primary" onClick={handleLogout}>
                  Sign Out
                </Button>
                <Link to="/" className="admin-back-link">
                  &larr; Return to public website
                </Link>
              </div>
            </>
          ) : (
            <>
              <h1 className="admin-auth-title">Administrator Sign In</h1>
              <p className="admin-auth-copy">
                Restricted content management workspace for DCKAP Incubation Centre.
                Authorization is enforced by Supabase Auth and Row Level Security.
              </p>

              {sessionExpired ? (
                <div className="admin-alert admin-alert--warning" role="alert">
                  Your session has expired. Please sign in again to continue.
                </div>
              ) : null}

              {error && !sessionExpired ? (
                <div className="admin-alert admin-alert--error" role="alert">
                  {error}
                </div>
              ) : null}

              {notice ? (
                <div className="admin-alert admin-alert--success" role="status">
                  {notice}
                </div>
              ) : null}

              <form className="admin-form" onSubmit={handleLogin}>
                <label className="admin-field">
                  <span>Email address</span>
                  <input
                    type="email"
                    required
                    autoComplete="username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@dckap.com"
                  />
                </label>
                <label className="admin-field">
                  <span>Password</span>
                  <input
                    type="password"
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                  />
                </label>
                <Button type="submit" variant="primary" disabled={signingIn} className="admin-submit-full">
                  {signingIn ? 'Signing In…' : 'Sign In to Console'}
                </Button>
              </form>

              <div className="admin-auth-footer">
                <Link to="/" className="admin-back-link">
                  &larr; Return to public website
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  // 2. Authorized standalone dashboard with sidebar
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar" aria-label="Admin navigation">
        <div className="admin-sidebar__brand">
          <div className="admin-sidebar__logo-box">
            <img
              src={siteConfig.logos.dckap.src}
              alt={siteConfig.logos.dckap.alt}
              className="admin-sidebar__logo"
            />
          </div>
          <span className="admin-sidebar__label">Admin Console</span>
        </div>

        <nav className="admin-nav" role="tablist" aria-label="Content sections">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`admin-nav__item ${activeTab === tab.id ? 'admin-nav__item--active' : ''}`.trim()}
              onClick={() => handleTabChange(tab.id)}
            >
              <TabIcon id={tab.id} />
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>

        <div className="admin-sidebar__footer">
          <Link to="/" className="admin-sidebar__link">
            View Public Site
          </Link>
          <button type="button" className="admin-sidebar__signout" onClick={handleLogout}>
            Sign Out
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div>
            <span className="admin-eyebrow">Content Management</span>
            <h1 className="admin-title">{activeTabMeta.label}</h1>
            <p className="admin-subtitle">{activeTabMeta.desc}</p>
          </div>
          <div className="admin-topbar__meta">
            {isCrudTab ? (
              <span className="admin-count-badge">
                {items.length} {items.length === 1 ? 'record' : 'records'}
              </span>
            ) : null}
          </div>
        </header>

        {error ? (
          <div className="admin-alert admin-alert--error" role="alert">
            {error}
          </div>
        ) : null}
        {notice ? (
          <div className="admin-alert admin-alert--success" role="status">
            {notice}
          </div>
        ) : null}

        {activeTab === 'overview' ? (
          <DashboardOverview
            token={token}
            onUnauthorized={() => handleUnauthorizedSession(true)}
            onNavigateTab={handleTabChange}
          />
        ) : activeTab === 'applications' ? (
          <ApplicationsPanel
            token={token}
            onUnauthorized={() => handleUnauthorizedSession(true)}
            onStatusMessage={(msg) => setNotice(msg)}
          />
        ) : activeTab === 'media' ? (
          <MediaLibraryPanel
            token={token}
            onUnauthorized={() => handleUnauthorizedSession(true)}
            onStatusMessage={(msg) => setNotice(msg)}
          />
        ) : activeTab === 'home' ? (
          <SiteSettingsPanel
            token={token}
            onUnauthorized={() => handleUnauthorizedSession(true)}
            onStatusMessage={(msg) => setNotice(msg)}
          />
        ) : (
          <div className="admin-grid">
            <section className="admin-panel">
              <h2 className="admin-panel__title">
                {draft.id ? 'Edit' : 'Add'} {activeTab.slice(0, -1)}
              </h2>
              <form className="admin-form" onSubmit={handleSave} noValidate>
                <label className="admin-field">
                  <span>
                    {activeTab === 'projects'
                      ? 'Project Title *'
                      : activeTab === 'events'
                        ? 'Event Title *'
                        : 'Activity Title *'}
                  </span>
                  <input
                    type="text"
                    value={draft.title}
                    onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  />
                </label>

                {activeTab === 'events' ? (
                  <div className="admin-form__row">
                    <label className="admin-field">
                      <span>Tamil / Regional Subtitle (Optional)</span>
                      <input
                        type="text"
                        value={draft.tamil_title || ''}
                        onChange={(e) => setDraft({ ...draft, tamil_title: e.target.value })}
                      />
                    </label>
                    <label className="admin-field">
                      <span>Status / Category Label (Optional)</span>
                      <input
                        type="text"
                        placeholder="e.g., Past Event Archive"
                        value={draft.status_label || ''}
                        onChange={(e) => setDraft({ ...draft, status_label: e.target.value })}
                      />
                    </label>
                  </div>
                ) : null}

                <label className="admin-field">
                  <span>
                    {activeTab === 'projects' ? 'Project Description *' : 'Description'}
                  </span>
                  <textarea
                    rows={activeTab === 'projects' ? 4 : 3}
                    value={draft.short_desc}
                    onChange={(e) => setDraft({ ...draft, short_desc: e.target.value })}
                  />
                </label>

                {activeTab === 'projects' ? (
                  <>
                    <label className="admin-field">
                      <span>Problem Being Addressed (Optional)</span>
                      <textarea
                        rows="3"
                        value={draft.problem || ''}
                        onChange={(e) => setDraft({ ...draft, problem: e.target.value })}
                      />
                    </label>

                    <div className="admin-form__row">
                      <label className="admin-field">
                        <span>Category (Optional)</span>
                        <input
                          type="text"
                          placeholder="e.g., AI, IoT, FinTech, HealthTech"
                          value={draft.category || ''}
                          onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                        />
                      </label>
                      <label className="admin-checkbox" style={{ alignSelf: 'end', paddingBottom: '0.65rem' }}>
                        <input
                          type="checkbox"
                          checked={Boolean(draft.featured)}
                          onChange={(e) => setDraft({ ...draft, featured: e.target.checked })}
                        />
                        <span>Feature this project</span>
                      </label>
                    </div>

                    <div className="admin-field">
                      <span>Primary Project Image * (JPG/PNG/WebP/GIF/AVIF, max 10 MB)</span>
                      {primaryProjectImage ? (
                        <div className="admin-preview-card">
                          <img
                            src={primaryProjectImage}
                            alt="Primary project preview"
                            className="admin-preview-img"
                          />
                          <button
                            type="button"
                            className="admin-danger admin-inline-btn"
                            onClick={() => {
                              queueMediaDelete(primaryProjectImage);
                              setDraft({ ...draft, images: [] });
                            }}
                          >
                            Remove Image
                          </button>
                        </div>
                      ) : null}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                        disabled={loading || uploading}
                        onChange={handlePrimaryImageSelect}
                      />
                    </div>

                    <div className="admin-field">
                      <div className="admin-subhead">
                        <span>Team Members (Optional)</span>
                        <button type="button" className="admin-add-btn" onClick={addTeamMember}>
                          + Add Member
                        </button>
                      </div>

                      {normalizeArray(draft.team_members).length === 0 ? (
                        <p className="admin-muted">No team members added yet.</p>
                      ) : (
                        <div className="admin-repeat-list">
                          {normalizeArray(draft.team_members).map((member, idx) => (
                            <div key={idx} className="admin-member-row">
                              <input
                                type="text"
                                placeholder="Member name *"
                                value={member.name || ''}
                                onChange={(e) => updateTeamMember(idx, 'name', e.target.value)}
                              />
                              <input
                                type="url"
                                placeholder="LinkedIn URL (optional)"
                                value={member.linkedin_url || ''}
                                onChange={(e) =>
                                  updateTeamMember(idx, 'linkedin_url', e.target.value)
                                }
                              />
                              <button
                                type="button"
                                className="admin-danger admin-inline-btn"
                                onClick={() => removeTeamMember(idx)}
                              >
                                Remove
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="admin-field">
                      <span>Additional Media — Images (10 MB) &amp; Videos (50 MB)</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif,image/avif,video/mp4,video/webm,video/ogg,video/quicktime"
                        multiple
                        disabled={loading || uploading}
                        onChange={handleProjectMediaSelect}
                      />
                      {normalizeArray(draft.media).length > 0 ? (
                        <ul className="admin-media-list">
                          {normalizeArray(draft.media).map((item, idx) => (
                            <li key={`${item.url}-${idx}`} className="admin-media-item">
                              {item.type === 'video' ? (
                                <span className="admin-media-badge">Video</span>
                              ) : (
                                <img
                                  src={item.url}
                                  alt={`Project media ${idx + 1}`}
                                  className="admin-media-thumb"
                                />
                              )}
                              <span className="admin-media-name">{item.name || item.url}</span>
                              <button
                                type="button"
                                className="admin-danger admin-inline-btn"
                                onClick={() => removeMediaItem(idx)}
                              >
                                Remove
                              </button>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="admin-form__row">
                      <label className="admin-field">
                        <span>Date</span>
                        <input
                          type="text"
                          value={draft.date || ''}
                          onChange={(e) => setDraft({ ...draft, date: e.target.value })}
                          placeholder="e.g., 25–26 September 2026"
                        />
                      </label>
                      <label className="admin-field">
                        <span>Venue / Location</span>
                        <input
                          type="text"
                          value={draft.location || ''}
                          onChange={(e) => setDraft({ ...draft, location: e.target.value })}
                        />
                      </label>
                    </div>

                    {activeTab === 'events' ? (
                      <>
                        <label className="admin-field">
                          <span>Organisers (Optional)</span>
                          <input
                            type="text"
                            value={draft.organisers || ''}
                            onChange={(e) => setDraft({ ...draft, organisers: e.target.value })}
                          />
                        </label>
                        <div className="admin-form__row">
                          <label className="admin-field">
                            <span>Official Event Website URL (Optional)</span>
                            <input
                              type="url"
                              placeholder="https://..."
                              value={draft.official_url || ''}
                              onChange={(e) => setDraft({ ...draft, official_url: e.target.value })}
                            />
                          </label>
                          <label className="admin-field">
                            <span>Event Recap URL (Optional)</span>
                            <input
                              type="url"
                              placeholder="https://..."
                              value={draft.recap_url || ''}
                              onChange={(e) => setDraft({ ...draft, recap_url: e.target.value })}
                            />
                          </label>
                        </div>

                        <div className="admin-field">
                          <div className="admin-subhead">
                            <span>Event Counters / Statistics (Optional)</span>
                            <button type="button" className="admin-add-btn" onClick={addStat}>
                              + Add Counter
                            </button>
                          </div>
                          {normalizeArray(draft.stats).length === 0 ? (
                            <p className="admin-muted">No counters added yet.</p>
                          ) : (
                            <div className="admin-repeat-list">
                              {normalizeArray(draft.stats).map((stat, idx) => (
                                <div key={idx} className="admin-member-row">
                                  <input
                                    type="text"
                                    placeholder="Value (e.g., 600+)"
                                    value={stat.value || ''}
                                    onChange={(e) => updateStat(idx, 'value', e.target.value)}
                                  />
                                  <input
                                    type="text"
                                    placeholder="Label (e.g., Participants)"
                                    value={stat.label || ''}
                                    onChange={(e) => updateStat(idx, 'label', e.target.value)}
                                  />
                                  <button
                                    type="button"
                                    className="admin-danger admin-inline-btn"
                                    onClick={() => removeStat(idx)}
                                  >
                                    Remove
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </>
                    ) : (
                      <label className="admin-field">
                        <span>Additional Details (Optional)</span>
                        <textarea
                          rows="3"
                          value={draft.details || ''}
                          onChange={(e) => setDraft({ ...draft, details: e.target.value })}
                        />
                      </label>
                    )}

                    <div className="admin-field">
                      <span>
                        {activeTab === 'events'
                          ? 'Event Image (Optional, max 10 MB)'
                          : 'Upload Images (10 MB) or Videos (50 MB)'}
                      </span>
                      <input
                        type="file"
                        accept={
                          activeTab === 'events'
                            ? 'image/jpeg,image/png,image/webp,image/gif,image/avif'
                            : 'image/jpeg,image/png,image/webp,image/gif,image/avif,video/mp4,video/webm,video/ogg,video/quicktime'
                        }
                        multiple={activeTab !== 'events'}
                        disabled={loading || uploading}
                        onChange={handleImageSelect}
                      />
                      {normalizeArray(draft.images).length > 0 ? (
                        <ul className="admin-media-list">
                          {normalizeArray(draft.images).map((entry, idx) => {
                            const url =
                              typeof entry === 'string'
                                ? entry
                                : entry?.url || entry?.src || '';
                            const isVid = entry?.type === 'video' || isVideoUrl(url);
                            return (
                              <li key={`${url}-${idx}`} className="admin-media-item">
                                {isVid ? (
                                  <span className="admin-media-badge">Video</span>
                                ) : (
                                  <img
                                    src={url}
                                    alt={`Uploaded preview ${idx + 1}`}
                                    className="admin-media-thumb"
                                  />
                                )}
                                <span className="admin-media-name">{entry?.name || url}</span>
                                <button
                                  type="button"
                                  className="admin-danger admin-inline-btn"
                                  onClick={() => removeEventImage(idx)}
                                >
                                  Remove
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      ) : null}
                    </div>
                  </>
                )}

                <label className="admin-checkbox">
                  <input
                    type="checkbox"
                    checked={Boolean(draft.published)}
                    onChange={(e) => setDraft({ ...draft, published: e.target.checked })}
                  />
                  <span>Published (visible on the public website)</span>
                </label>

                <div className="admin-form__actions">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setPreviewItem({ ...draft, _tab: activeTab })}
                  >
                    Preview Draft
                  </Button>
                  {draft.id ? (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setPendingMediaDeletes([]);
                        setDraft(EMPTY_ITEMS[activeTab]);
                      }}
                    >
                      Cancel Edit
                    </Button>
                  ) : null}
                  <Button type="submit" variant="primary" disabled={loading || uploading}>
                    {uploading ? 'Uploading…' : loading ? 'Saving…' : draft.id ? 'Update Entry' : 'Save Entry'}
                  </Button>
                </div>
              </form>
            </section>

            <section className="admin-panel">
              <h2 className="admin-panel__title">Existing {activeTab}</h2>

              {loading && items.length === 0 ? (
                <p className="admin-muted">Loading records…</p>
              ) : items.length === 0 ? (
                <p className="admin-muted">
                  No records found in <code>{activeTab}</code> yet.
                </p>
              ) : (
                <ul className="admin-list">
                  {items.map((item) => (
                    <li key={item.id} className="admin-list__item">
                      <div className="admin-list__info">
                        <strong>{item.title}</strong>
                        <span
                          className={`admin-status-pill ${item.published ? 'admin-status-pill--live' : 'admin-status-pill--draft'}`}
                        >
                          {item.published ? 'Published' : 'Draft'}
                        </span>
                      </div>
                      <div className="admin-list__actions">
                        <button type="button" onClick={() => setPreviewItem({ ...item, _tab: activeTab })}>
                          Preview
                        </button>
                        <button type="button" onClick={() => startEdit(item)}>
                          Edit
                        </button>
                        <button type="button" onClick={() => togglePublish(item)}>
                          {item.published ? 'Unpublish' : 'Publish'}
                        </button>
                        {confirmDeleteId === item.id ? (
                          <button
                            type="button"
                            className="admin-danger"
                            onClick={() => handleDelete(item.id)}
                          >
                            Confirm Delete
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="admin-danger"
                            onClick={() => setConfirmDeleteId(item.id)}
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        )}
      </div>
      <Modal
        isOpen={Boolean(previewItem)}
        onClose={() => setPreviewItem(null)}
        label="Draft content preview"
      >
        {previewItem ? (
          <div>
            <span className="admin-status-pill admin-status-pill--draft">
              Preview — {previewItem.published ? 'Published' : 'Draft'}
            </span>
            <h2 style={{ marginTop: '0.75rem' }}>{previewItem.title || 'Untitled'}</h2>
            {previewItem.category ? (
              <p className="admin-muted" style={{ marginTop: '0.25rem' }}>
                Category: {previewItem.category}
                {previewItem.featured ? ' · Featured' : ''}
              </p>
            ) : null}
            {previewItem.short_desc ? (
              <p style={{ marginTop: '0.75rem', whiteSpace: 'pre-line' }}>
                {previewItem.short_desc}
              </p>
            ) : null}
            {previewItem.problem ? (
              <p style={{ marginTop: '0.75rem', fontSize: '0.9rem' }}>
                <strong>Problem:</strong> {previewItem.problem}
              </p>
            ) : null}
            {previewItem.date || previewItem.location ? (
              <p className="admin-muted" style={{ marginTop: '0.75rem' }}>
                {[previewItem.date, previewItem.location].filter(Boolean).join(' · ')}
              </p>
            ) : null}
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
