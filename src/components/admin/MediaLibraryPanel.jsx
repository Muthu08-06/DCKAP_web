import { useCallback, useEffect, useMemo, useState } from 'react';
import { Button } from '../ui/Button.jsx';
import {
  deleteRow,
  deleteStorageObject,
  extractStorageObjectPath,
  getPublicRowById,
  isSafeMediaUrl,
  listRows,
  uploadImage,
  upsertRow,
} from '../../lib/supabase.js';
import {
  filterMediaItems,
  findMediaReferences,
  formatFileSize,
} from '../../utils/cmsHelpers.js';
import './MediaLibraryPanel.css';

export function MediaLibraryPanel({ token, onUnauthorized, onStatusMessage }) {
  const [items, setItems] = useState([]);
  const [refsSource, setRefsSource] = useState({
    projects: [],
    events: [],
    activities: [],
    siteSettings: null,
  });
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [tableMissing, setTableMissing] = useState(false);

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [altText, setAltText] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [mediaRes, projRes, evRes, actRes, settingsRes] = await Promise.allSettled([
        listRows('site_media', token),
        listRows('projects', token),
        listRows('events', token),
        listRows('activities', token),
        getPublicRowById('site_settings', 'home'),
      ]);

      if ([mediaRes, projRes, evRes, actRes].some((r) => r.status === 'rejected' && r.reason?.status === 401)) {
        onUnauthorized?.();
        return;
      }

      if (mediaRes.status === 'fulfilled') {
        setItems(mediaRes.value);
        setTableMissing(false);
      } else {
        setItems([]);
        setTableMissing(true);
      }

      setRefsSource({
        projects: projRes.status === 'fulfilled' ? projRes.value : [],
        events: evRes.status === 'fulfilled' ? evRes.value : [],
        activities: actRes.status === 'fulfilled' ? actRes.value : [],
        siteSettings: settingsRes.status === 'fulfilled' ? settingsRes.value : null,
      });
    } finally {
      setLoading(false);
    }
  }, [token, onUnauthorized]);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      listRows('site_media', token),
      listRows('projects', token),
      listRows('events', token),
      listRows('activities', token),
      getPublicRowById('site_settings', 'home'),
    ])
      .then(([mediaRes, projRes, evRes, actRes, settingsRes]) => {
        if (!active) return;
        if ([mediaRes, projRes, evRes, actRes].some((r) => r.status === 'rejected' && r.reason?.status === 401)) {
          onUnauthorized?.();
          return;
        }
        if (mediaRes.status === 'fulfilled') {
          setItems(mediaRes.value);
          setTableMissing(false);
        } else {
          setItems([]);
          setTableMissing(true);
        }
        setRefsSource({
          projects: projRes.status === 'fulfilled' ? projRes.value : [],
          events: evRes.status === 'fulfilled' ? evRes.value : [],
          activities: actRes.status === 'fulfilled' ? actRes.value : [],
          siteSettings: settingsRes.status === 'fulfilled' ? settingsRes.value : null,
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token, onUnauthorized]);

  async function handleUpload(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const publicUrl = await uploadImage('library', file, token);
      const storagePath = extractStorageObjectPath(publicUrl) || `library/${file.name}`;
      const isVideo = (file.type || '').startsWith('video/');

      if (!tableMissing) {
        await upsertRow(
          'site_media',
          {
            file_name: file.name,
            storage_path: storagePath,
            public_url: publicUrl,
            mime_type: file.type || '',
            file_size: file.size || 0,
            media_type: isVideo ? 'video' : 'image',
            alt_text: altText.trim(),
          },
          token,
        );
      }

      setAltText('');
      onStatusMessage?.(
        tableMissing
          ? `Uploaded to Storage (${publicUrl}). Apply 20270101_cms_enhancements.sql to index metadata.`
          : 'Media uploaded to library.',
      );
      await loadAll();
    } catch (err) {
      if (err?.status === 401) {
        onUnauthorized?.();
      } else {
        setError(err?.message || 'Upload failed.');
      }
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(item) {
    const refs = findMediaReferences(item.public_url, refsSource);
    const hasPublishedRef = refs.some((r) => r.published);
    if (hasPublishedRef && confirmDeleteId !== item.id) {
      setError(
        `This file is referenced by published content (${refs.map((r) => r.title).join(', ')}). Click Confirm Delete only after replacing it.`,
      );
      setConfirmDeleteId(item.id);
      return;
    }

    setError('');
    try {
      const storageRes = await deleteStorageObject(item.public_url, token);
      if (!storageRes.ok && storageRes.status === 401) {
        onUnauthorized?.();
        return;
      }
      await deleteRow('site_media', item.id, token);
      setConfirmDeleteId(null);
      if (!storageRes.ok) {
        setError(`Metadata removed, but Storage object could not be deleted: ${storageRes.error}`);
      } else {
        onStatusMessage?.('Media deleted from library and Storage.');
      }
      await loadAll();
    } catch (err) {
      if (err?.status === 401) {
        onUnauthorized?.();
      } else {
        setError(err?.message || 'Failed to delete media.');
      }
    }
  }

  async function handleCopyUrl(item) {
    try {
      await navigator.clipboard.writeText(item.public_url);
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setError('Could not copy URL automatically. Copy it manually from the item card.');
    }
  }

  const filtered = useMemo(
    () => filterMediaItems(items, { search, mediaType: typeFilter }),
    [items, search, typeFilter],
  );

  return (
    <div className="media-lib">
      {tableMissing ? (
        <div className="admin-alert admin-alert--warning" role="status">
          The <code>public.site_media</code> metadata table is not applied yet. Run{' '}
          <code>20270101_cms_enhancements.sql</code> in Supabase SQL Editor to enable searchable media tracking.
        </div>
      ) : null}

      {error ? (
        <div className="admin-alert admin-alert--error" role="alert">
          {error}
        </div>
      ) : null}

      <section className="admin-panel">
        <h2 className="admin-panel__title">Upload New Media</h2>
        <div className="media-lib__upload-row">
          <label className="admin-field">
            <span>Alt text / caption (optional)</span>
            <input
              type="text"
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              placeholder="Accessible description for images"
            />
          </label>
          <label className="admin-field">
            <span>Choose file (Images ≤10 MB, Videos ≤50 MB; SVG blocked)</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,image/avif,video/mp4,video/webm,video/ogg,video/quicktime"
              disabled={uploading}
              onChange={handleUpload}
            />
          </label>
        </div>
      </section>

      <div className="apps-toolbar">
        <input
          type="search"
          className="apps-search"
          placeholder="Search filename, alt text, or MIME type…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="apps-select"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <option value="all">All Media</option>
          <option value="image">Images Only</option>
          <option value="video">Videos Only</option>
        </select>
        <Button type="button" variant="outline" size="sm" onClick={loadAll} disabled={loading}>
          Refresh
        </Button>
      </div>

      {loading ? (
        <p className="admin-muted">Loading media library…</p>
      ) : filtered.length === 0 ? (
        <section className="admin-panel">
          <p className="admin-muted">No media items match your filter.</p>
        </section>
      ) : (
        <div className="media-lib__grid">
          {filtered.map((item) => {
            const refs = findMediaReferences(item.public_url, refsSource);
            const safeUrl = isSafeMediaUrl(item.public_url);
            return (
              <article key={item.id} className="media-lib__card">
                <div className="media-lib__preview">
                  {safeUrl ? (
                    item.media_type === 'video' ? (
                      <video src={item.public_url} controls preload="metadata" />
                    ) : (
                      <img src={item.public_url} alt={item.alt_text || item.file_name} loading="lazy" />
                    )
                  ) : (
                    <span className="admin-muted">Invalid URL</span>
                  )}
                </div>
                <div className="media-lib__body">
                  <strong className="media-lib__name" title={item.file_name}>{item.file_name}</strong>
                  <span className="admin-muted">
                    {item.media_type.toUpperCase()} · {formatFileSize(item.file_size)}
                  </span>
                  {refs.length > 0 ? (
                    <span className="media-lib__refs">
                      In use: {refs.map((r) => `${r.type}`).join(', ')} ({refs.length})
                    </span>
                  ) : (
                    <span className="admin-muted">Unused</span>
                  )}
                  <div className="media-lib__actions">
                    <button type="button" className="admin-add-btn" onClick={() => handleCopyUrl(item)}>
                      {copiedId === item.id ? 'Copied!' : 'Copy URL'}
                    </button>
                    {confirmDeleteId === item.id ? (
                      <button
                        type="button"
                        className="admin-danger admin-inline-btn"
                        onClick={() => handleDelete(item)}
                      >
                        Confirm Delete
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="admin-danger admin-inline-btn"
                        onClick={() => setConfirmDeleteId(item.id)}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
