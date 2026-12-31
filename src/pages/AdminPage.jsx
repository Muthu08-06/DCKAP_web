import { useCallback, useEffect, useState } from 'react';
import { Button } from '../components/ui/Button.jsx';
import { homeData } from '../data/home.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import {
  deleteRow,
  getPublicRowById,
  getStoredSession,
  isSupabaseConfigured,
  listRows,
  signInWithPassword,
  signOut,
  uploadImage,
  upsertRow,
  upsertSingleton,
} from '../lib/supabase.js';
import './AdminPage.css';

const TABS = [
  { id: 'home', label: 'Home Page Management' },
  { id: 'projects', label: 'Projects' },
  { id: 'events', label: 'Events' },
  { id: 'activities', label: 'Activities' },
];

const EMPTY_HOME = {
  id: 'home',
  heading: `${homeData.headline} ${homeData.headlineAccent}`,
  description: homeData.announcement,
  application_status: 'open',
  opening_date: '',
  closing_deadline: homeData.deadline.value,
  registration_url: homeData.registrationUrl,
  cta_text: homeData.ctaLabel,
  cta_visible: true,
};

const EMPTY_ITEMS = {
  projects: {
    title: '',
    short_desc: '',
    problem: '',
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
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export default function AdminPage() {
  useDocumentTitle('Admin Dashboard', 'Content management for DCKAP Incubation Centre.');

  const [session, setSession] = useState(() => getStoredSession());
  const [activeTab, setActiveTab] = useState('projects');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [draft, setDraft] = useState(EMPTY_ITEMS.projects);
  const [homeDraft, setHomeDraft] = useState(EMPTY_HOME);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const token = session?.access_token || null;

  const loadTab = useCallback(
    async (tab) => {
      if (!isSupabaseConfigured || !token) return;
      setLoading(true);
      setError('');
      try {
        if (tab === 'home') {
          const row = await getPublicRowById('site_settings', 'home');
          if (row) {
            setHomeDraft({
              ...EMPTY_HOME,
              ...row,
              cta_visible: Boolean(row.cta_visible),
            });
          } else {
            setHomeDraft(EMPTY_HOME);
          }
          setItems([]);
        } else {
          const data = await listRows(tab, token);
          setItems(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    },
    [token],
  );

  useEffect(() => {
    let active = true;
    if (!isSupabaseConfigured || !token) return undefined;

    if (activeTab === 'home') {
      getPublicRowById('site_settings', 'home')
        .then((row) => {
          if (!active) return;
          setHomeDraft(
            row
              ? { ...EMPTY_HOME, ...row, cta_visible: Boolean(row.cta_visible) }
              : EMPTY_HOME,
          );
          setItems([]);
        })
        .catch((err) => {
          if (active) setError(err.message);
        });
    } else {
      listRows(activeTab, token)
        .then((data) => {
          if (active) setItems(Array.isArray(data) ? data : []);
        })
        .catch((err) => {
          if (active) setError(err.message);
        });
    }

    return () => {
      active = false;
    };
  }, [activeTab, token]);

  function handleTabChange(nextTab) {
    setActiveTab(nextTab);
    setError('');
    setNotice('');
    setConfirmDeleteId(null);
    if (nextTab !== 'home') {
      setDraft(EMPTY_ITEMS[nextTab]);
    }
  }

  async function handleLogin(event) {
    event.preventDefault();
    setError('');
    setNotice('');
    try {
      const newSession = await signInWithPassword(email.trim(), password);
      setSession(newSession);
      setPassword('');
    } catch (err) {
      setError(err.message);
    }
  }

  function handleLogout() {
    signOut();
    setSession(null);
    setItems([]);
    setNotice('Signed out.');
  }

  async function handleHomeSave(event) {
    event.preventDefault();
    setError('');
    setNotice('');

    if (!isSupabaseConfigured || !token) {
      setError('Supabase is not configured yet. Changes cannot be saved.');
      return;
    }

    const trimmedUrl = (homeDraft.registration_url || '').trim();
    if (!isValidOptionalUrl(trimmedUrl)) {
      setError('Registration form URL must start with http:// or https://');
      return;
    }

    setLoading(true);
    try {
      await upsertSingleton(
        'site_settings',
        {
          id: 'home',
          heading: (homeDraft.heading || '').trim(),
          description: (homeDraft.description || '').trim(),
          application_status: homeDraft.application_status || 'open',
          opening_date: (homeDraft.opening_date || '').trim(),
          closing_deadline: (homeDraft.closing_deadline || '').trim(),
          registration_url: trimmedUrl,
          cta_text: (homeDraft.cta_text || '').trim() || 'Submit Your Idea',
          cta_visible: Boolean(homeDraft.cta_visible),
          updated_at: new Date().toISOString(),
        },
        token,
      );
      setNotice('Home page settings saved to Supabase.');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handlePrimaryImageSelect(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!isSupabaseConfigured || !token) {
      setError('Image uploads require Supabase Storage configuration.');
      return;
    }
    setUploading(true);
    setError('');
    setNotice('Uploading primary image…');
    try {
      const url = await uploadImage(activeTab, file, token);
      setDraft((prev) => ({
        ...prev,
        images: [url],
      }));
      setNotice('Primary image uploaded. Click Save Entry to keep changes.');
    } catch (err) {
      setError(err.message);
      setNotice('');
    } finally {
      setUploading(false);
    }
  }

  async function handleImageSelect(event) {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (!files.length) return;
    if (!isSupabaseConfigured || !token) {
      setError('Media uploads require Supabase Storage configuration.');
      return;
    }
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
      setError(err.message);
      setNotice('');
    } finally {
      setUploading(false);
    }
  }

  function removeEventImage(index) {
    setDraft((prev) => ({
      ...prev,
      images: normalizeArray(prev.images).filter((_, i) => i !== index),
    }));
  }

  async function handleProjectMediaSelect(event) {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (!files.length) return;
    if (!isSupabaseConfigured || !token) {
      setError('Media uploads require Supabase Storage configuration.');
      return;
    }
    setUploading(true);
    setError('');
    setNotice(`Uploading ${files.length} media file(s)…`);
    try {
      const uploaded = await Promise.all(
        files.map(async (file) => {
          const url = await uploadImage('projects/media', file, token);
          const type = isVideoFile(file) ? 'video' : 'image';
          return { url, type, name: file.name };
        }),
      );
      setDraft((prev) => ({
        ...prev,
        media: [...normalizeArray(prev.media), ...uploaded],
      }));
      setNotice(`Uploaded ${uploaded.length} media file(s). Click Save Entry to keep changes.`);
    } catch (err) {
      setError(err.message);
      setNotice('');
    } finally {
      setUploading(false);
    }
  }

  function removeMediaItem(index) {
    setDraft((prev) => ({
      ...prev,
      media: normalizeArray(prev.media).filter((_, i) => i !== index),
    }));
  }

  // Team members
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

  // Event counters/stats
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

    if (!isSupabaseConfigured || !token) {
      setError('Supabase is not configured yet. Changes cannot be saved.');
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
      setNotice(draft.id ? 'Updated successfully in Supabase.' : 'Saved successfully to Supabase.');
      setDraft(EMPTY_ITEMS[activeTab]);
      await loadTab(activeTab);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id) {
    if (!isSupabaseConfigured || !token) return;
    setLoading(true);
    setError('');
    try {
      await deleteRow(activeTab, id, token);
      setConfirmDeleteId(null);
      setNotice('Record deleted.');
      await loadTab(activeTab);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function togglePublish(item) {
    if (!isSupabaseConfigured || !token) return;
    setLoading(true);
    setError('');
    try {
      await upsertRow(
        activeTab,
        { id: item.id, published: !item.published, updated_at: new Date().toISOString() },
        token,
      );
      setNotice(`Record ${!item.published ? 'published' : 'unpublished'}.`);
      await loadTab(activeTab);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function startEdit(item) {
    setNotice('');
    setError('');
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

  const primaryProjectImage =
    activeTab === 'projects' && normalizeArray(draft.images)[0]
      ? typeof normalizeArray(draft.images)[0] === 'string'
        ? normalizeArray(draft.images)[0]
        : normalizeArray(draft.images)[0]?.src || normalizeArray(draft.images)[0]?.url
      : null;

  return (
    <div className="admin-page">
      <div className="container">
        <header className="admin-header">
          <div>
            <span className="admin-eyebrow">Content Management</span>
            <h1 className="admin-title">Admin Dashboard</h1>
            <p className="admin-subtitle">
              Manage Home announcements, Projects, Events, and Activities backed by Supabase.
            </p>
          </div>
          {session ? (
            <Button type="button" variant="outline" onClick={handleLogout}>
              Sign Out
            </Button>
          ) : null}
        </header>

        {!isSupabaseConfigured ? (
          <div className="admin-banner" role="status">
            <strong>Supabase setup required (Read-only preview).</strong>
            <p>
              Environment variables <code>VITE_SUPABASE_URL</code> and{' '}
              <code>VITE_SUPABASE_ANON_KEY</code> are not configured. No edits
              can be saved persistently until Supabase is connected.
            </p>
          </div>
        ) : null}

        {isSupabaseConfigured && !session ? (
          <section className="admin-auth-card">
            <h2>Administrator Sign In</h2>
            <p>
              Only authenticated administrators listed in{' '}
              <code>admin_users</code> can edit or publish content.
            </p>
            <form className="admin-form" onSubmit={handleLogin}>
              <label className="admin-field">
                <span>Email</span>
                <input
                  type="email"
                  required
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
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </label>
              {error ? <p className="admin-error" role="alert">{error}</p> : null}
              <Button type="submit" variant="primary">
                Sign In
              </Button>
            </form>
          </section>
        ) : (
          <div className="admin-workspace">
            <div className="admin-tabs" role="tablist" aria-label="Content sections">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  className={`admin-tab ${activeTab === tab.id ? 'admin-tab--active' : ''}`.trim()}
                  onClick={() => handleTabChange(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {error ? <p className="admin-error" role="alert">{error}</p> : null}
            {notice ? <p className="admin-notice" role="status">{notice}</p> : null}

            {activeTab === 'home' ? (
              <section className="admin-panel" style={{ maxWidth: '720px' }}>
                <h2 className="admin-panel__title">Home Page Management</h2>
                <form className="admin-form" onSubmit={handleHomeSave} noValidate>
                  <label className="admin-field">
                    <span>Main Hero Heading</span>
                    <input
                      type="text"
                      value={homeDraft.heading}
                      onChange={(e) =>
                        setHomeDraft({ ...homeDraft, heading: e.target.value })
                      }
                    />
                  </label>

                  <label className="admin-field">
                    <span>Hero / Announcement Description</span>
                    <textarea
                      rows="3"
                      value={homeDraft.description}
                      onChange={(e) =>
                        setHomeDraft({ ...homeDraft, description: e.target.value })
                      }
                    />
                  </label>

                  <label className="admin-field">
                    <span>Application Status</span>
                    <select
                      value={homeDraft.application_status}
                      onChange={(e) =>
                        setHomeDraft({
                          ...homeDraft,
                          application_status: e.target.value,
                        })
                      }
                    >
                      <option value="open">Open</option>
                      <option value="upcoming">Upcoming</option>
                      <option value="closed">Closed</option>
                    </select>
                  </label>

                  <div className="admin-form__row">
                    <label className="admin-field">
                      <span>Opening Date (Optional)</span>
                      <input
                        type="text"
                        placeholder="e.g., 1 January 2027"
                        value={homeDraft.opening_date}
                        onChange={(e) =>
                          setHomeDraft({ ...homeDraft, opening_date: e.target.value })
                        }
                      />
                    </label>
                    <label className="admin-field">
                      <span>Closing Date / Deadline</span>
                      <input
                        type="text"
                        placeholder="e.g., 31 January 2027."
                        value={homeDraft.closing_deadline}
                        onChange={(e) =>
                          setHomeDraft({
                            ...homeDraft,
                            closing_deadline: e.target.value,
                          })
                        }
                      />
                    </label>
                  </div>

                  <label className="admin-field">
                    <span>Application Form URL</span>
                    <input
                      type="url"
                      placeholder="https://forms.gle/..."
                      value={homeDraft.registration_url}
                      onChange={(e) =>
                        setHomeDraft({
                          ...homeDraft,
                          registration_url: e.target.value,
                        })
                      }
                    />
                  </label>

                  <label className="admin-field">
                    <span>Primary CTA Text</span>
                    <input
                      type="text"
                      value={homeDraft.cta_text}
                      onChange={(e) =>
                        setHomeDraft({ ...homeDraft, cta_text: e.target.value })
                      }
                    />
                  </label>

                  <label className="admin-checkbox">
                    <input
                      type="checkbox"
                      checked={Boolean(homeDraft.cta_visible)}
                      onChange={(e) =>
                        setHomeDraft({
                          ...homeDraft,
                          cta_visible: e.target.checked,
                        })
                      }
                    />
                    <span>Show primary CTA button on Home page</span>
                  </label>

                  {error ? <p className="admin-error" role="alert">{error}</p> : null}
                  {notice ? <p className="admin-notice" role="status">{notice}</p> : null}

                  <div className="admin-form__actions">
                    <Button
                      type="submit"
                      variant="primary"
                      disabled={!isSupabaseConfigured || loading}
                    >
                      {loading ? 'Saving…' : 'Save Home Settings'}
                    </Button>
                  </div>
                </form>
              </section>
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
                            onChange={(e) =>
                              setDraft({ ...draft, tamil_title: e.target.value })
                            }
                          />
                        </label>
                        <label className="admin-field">
                          <span>Status / Category Label (Optional)</span>
                          <input
                            type="text"
                            placeholder="e.g., Past Event Archive"
                            value={draft.status_label || ''}
                            onChange={(e) =>
                              setDraft({ ...draft, status_label: e.target.value })
                            }
                          />
                        </label>
                      </div>
                    ) : null}

                    <label className="admin-field">
                      <span>
                        {activeTab === 'projects'
                          ? 'Project Description *'
                          : 'Description'}
                      </span>
                      <textarea
                        rows={activeTab === 'projects' ? 4 : 3}
                        value={draft.short_desc}
                        onChange={(e) =>
                          setDraft({ ...draft, short_desc: e.target.value })
                        }
                      />
                    </label>

                    {activeTab === 'projects' ? (
                      <>
                        <label className="admin-field">
                          <span>Problem Being Addressed (Optional)</span>
                          <textarea
                            rows="3"
                            value={draft.problem || ''}
                            onChange={(e) =>
                              setDraft({ ...draft, problem: e.target.value })
                            }
                          />
                        </label>

                        {/* Primary Project Image (required) */}
                        <div className="admin-field">
                          <span>Primary Project Image *</span>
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
                                onClick={() => setDraft({ ...draft, images: [] })}
                              >
                                Remove Image
                              </button>
                            </div>
                          ) : null}
                          <input
                            type="file"
                            accept="image/*"
                            disabled={!isSupabaseConfigured || loading || uploading}
                            onChange={handlePrimaryImageSelect}
                          />
                        </div>

                        {/* Team Members */}
                        <div className="admin-field">
                          <div className="admin-subhead">
                            <span>Team Members (Optional)</span>
                            <button
                              type="button"
                              className="admin-add-btn"
                              onClick={addTeamMember}
                            >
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
                                    onChange={(e) =>
                                      updateTeamMember(idx, 'name', e.target.value)
                                    }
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

                        {/* Optional Additional Project Media */}
                        <div className="admin-field">
                          <span>
                            Additional Project Media — Images &amp; Videos (Optional)
                          </span>
                          <input
                            type="file"
                            accept="image/*,video/*"
                            multiple
                            disabled={!isSupabaseConfigured || loading || uploading}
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
                                  <button
                                    type="button"
                                    className="admin-danger admin-inline-btn"
                                    style={{ marginLeft: 'auto' }}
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
                              onChange={(e) =>
                                setDraft({ ...draft, date: e.target.value })
                              }
                              placeholder="e.g., 25–26 September 2026"
                            />
                          </label>
                          <label className="admin-field">
                            <span>Venue / Location</span>
                            <input
                              type="text"
                              value={draft.location || ''}
                              onChange={(e) =>
                                setDraft({ ...draft, location: e.target.value })
                              }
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
                                onChange={(e) =>
                                  setDraft({ ...draft, organisers: e.target.value })
                                }
                              />
                            </label>
                            <div className="admin-form__row">
                              <label className="admin-field">
                                <span>Official Event Website URL (Optional)</span>
                                <input
                                  type="url"
                                  placeholder="https://..."
                                  value={draft.official_url || ''}
                                  onChange={(e) =>
                                    setDraft({ ...draft, official_url: e.target.value })
                                  }
                                />
                              </label>
                              <label className="admin-field">
                                <span>Event Recap URL (Optional)</span>
                                <input
                                  type="url"
                                  placeholder="https://..."
                                  value={draft.recap_url || ''}
                                  onChange={(e) =>
                                    setDraft({ ...draft, recap_url: e.target.value })
                                  }
                                />
                              </label>
                            </div>

                            <div className="admin-field">
                              <div className="admin-subhead">
                                <span>Event Counters / Statistics (Optional)</span>
                                <button
                                  type="button"
                                  className="admin-add-btn"
                                  onClick={addStat}
                                >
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
                                        onChange={(e) =>
                                          updateStat(idx, 'value', e.target.value)
                                        }
                                      />
                                      <input
                                        type="text"
                                        placeholder="Label (e.g., Participants)"
                                        value={stat.label || ''}
                                        onChange={(e) =>
                                          updateStat(idx, 'label', e.target.value)
                                        }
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
                              onChange={(e) =>
                                setDraft({ ...draft, details: e.target.value })
                              }
                            />
                          </label>
                        )}

                        <div className="admin-field">
                          <span>
                            {activeTab === 'events'
                              ? 'Event Image (Optional)'
                              : 'Upload Images or Videos (Optional)'}
                          </span>
                          <input
                            type="file"
                            accept={activeTab === 'events' ? 'image/*' : 'image/*,video/*'}
                            multiple={activeTab !== 'events'}
                            disabled={!isSupabaseConfigured || loading || uploading}
                            onChange={handleImageSelect}
                          />
                          {normalizeArray(draft.images).length > 0 ? (
                            <ul className="admin-media-list">
                              {normalizeArray(draft.images).map((entry, idx) => {
                                const url =
                                  typeof entry === 'string'
                                    ? entry
                                    : entry?.url || entry?.src || '';
                                const isVid =
                                  entry?.type === 'video' || isVideoUrl(url);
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
                                    <button
                                      type="button"
                                      className="admin-danger admin-inline-btn"
                                      style={{ marginLeft: 'auto' }}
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
                        onChange={(e) =>
                          setDraft({ ...draft, published: e.target.checked })
                        }
                      />
                      <span>Published (visible to public visitors)</span>
                    </label>

                    {error ? <p className="admin-error" role="alert">{error}</p> : null}
                    {notice ? <p className="admin-notice" role="status">{notice}</p> : null}

                    <div className="admin-form__actions">
                      {draft.id ? (
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setDraft(EMPTY_ITEMS[activeTab])}
                        >
                          Cancel Edit
                        </Button>
                      ) : null}
                      <Button
                        type="submit"
                        variant="primary"
                        disabled={!isSupabaseConfigured || loading || uploading}
                      >
                        {uploading
                          ? 'Uploading…'
                          : loading
                            ? 'Saving…'
                            : 'Save Entry'}
                      </Button>
                    </div>
                  </form>
                </section>

                <section className="admin-panel">
                  <h2 className="admin-panel__title">
                    Existing {activeTab} ({items.length})
                  </h2>

                  {!isSupabaseConfigured ? (
                    <p className="admin-muted">
                      Connect Supabase to load, edit, publish, and delete persistent records.
                    </p>
                  ) : items.length === 0 ? (
                    <p className="admin-muted">
                      No records found in the <code>{activeTab}</code> table yet.
                    </p>
                  ) : (
                    <ul className="admin-list">
                      {items.map((item) => (
                        <li key={item.id} className="admin-list__item">
                          <div>
                            <strong>{item.title}</strong>
                            <span className="admin-list__status">
                              {item.published ? 'Published' : 'Draft'}
                            </span>
                          </div>
                          <div className="admin-list__actions">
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
        )}
      </div>
    </div>
  );
}
