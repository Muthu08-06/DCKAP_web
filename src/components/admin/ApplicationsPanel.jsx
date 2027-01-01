import { useCallback, useEffect, useMemo, useState } from 'react';
import { Button } from '../ui/Button.jsx';
import {
  deleteRow,
  isSafeHttpUrl,
  listRows,
  sendApplicationStatusEmail,
  upsertRow,
} from '../../lib/supabase.js';
import {
  ALLOWED_TRANSITIONS,
  APPLICATION_STATUSES,
  STATUS_LABELS,
  filterAndSortApplications,
  isValidStatusTransition,
  paginateItems,
} from '../../utils/applicationValidation.js';
import './ApplicationsPanel.css';

const PAGE_SIZE = 10;

function formatDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function ApplicationsPanel({ token, onUnauthorized, onStatusMessage }) {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);

  const [selectedId, setSelectedId] = useState(null);
  const [editStatus, setEditStatus] = useState('new');
  const [editNotes, setEditNotes] = useState('');
  const [notifyApplicant, setNotifyApplicant] = useState(false);
  const [emailMessage, setEmailMessage] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const rows = await listRows('applications', token);
      setApplications(Array.isArray(rows) ? rows : []);
    } catch (err) {
      if (err?.status === 401) {
        onUnauthorized?.();
      } else {
        setError(err?.message || 'Unable to load applications.');
      }
    } finally {
      setLoading(false);
    }
  }, [token, onUnauthorized]);

  useEffect(() => {
    let active = true;
    listRows('applications', token)
      .then((rows) => {
        if (!active) return;
        setApplications(Array.isArray(rows) ? rows : []);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        if (err?.status === 401) {
          onUnauthorized?.();
        } else {
          setError(err?.message || 'Unable to load applications.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token, onUnauthorized]);

  const filtered = useMemo(
    () =>
      filterAndSortApplications(applications, {
        search,
        status: statusFilter,
        sortOrder,
      }),
    [applications, search, statusFilter, sortOrder],
  );

  const paged = useMemo(() => paginateItems(filtered, page, PAGE_SIZE), [filtered, page]);
  const selected = useMemo(
    () => applications.find((a) => a.id === selectedId) || null,
    [applications, selectedId],
  );

  function openDetail(app) {
    setSelectedId(app.id);
    setEditStatus(app.status || 'new');
    setEditNotes(app.admin_notes || '');
    setNotifyApplicant(false);
    setEmailMessage('');
    setConfirmDeleteId(null);
    setError('');
  }

  async function handleSaveUpdate(event) {
    event.preventDefault();
    if (!selected) return;

    if (!isValidStatusTransition(selected.status, editStatus)) {
      setError(
        `Invalid status transition from ${STATUS_LABELS[selected.status]} to ${STATUS_LABELS[editStatus]}.`,
      );
      return;
    }

    setSaving(true);
    setError('');
    try {
      const updated = await upsertRow(
        'applications',
        {
          id: selected.id,
          status: editStatus,
          admin_notes: editNotes.trim(),
          updated_at: new Date().toISOString(),
        },
        token,
      );

      setApplications((prev) =>
        prev.map((row) => (row.id === selected.id ? { ...row, ...updated } : row)),
      );

      let noticeText = 'Application updated successfully.';
      if (notifyApplicant) {
        const emailResult = await sendApplicationStatusEmail(
          selected.id,
          editStatus,
          emailMessage,
          token,
        );
        if (emailResult.email_status === 'sent') {
          noticeText = 'Application updated and status email sent.';
        } else if (emailResult.email_status === 'skipped_duplicate') {
          noticeText =
            'Application updated. A status email for this status was already sent today (duplicate skipped).';
        } else if (emailResult.email_status === 'skipped_unconfigured') {
          noticeText =
            'Application updated. Status email was NOT sent because Resend / Edge Function is not configured yet.';
        } else {
          setError(`Application updated, but email failed: ${emailResult.error}`);
        }
      }

      setNotifyApplicant(false);
      setEmailMessage('');
      onStatusMessage?.(noticeText);
    } catch (err) {
      if (err?.status === 401) {
        onUnauthorized?.();
      } else {
        setError(err?.message || 'Failed to update application.');
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    setSaving(true);
    setError('');
    try {
      await deleteRow('applications', id, token);
      setApplications((prev) => prev.filter((row) => row.id !== id));
      if (selectedId === id) setSelectedId(null);
      setConfirmDeleteId(null);
      onStatusMessage?.('Application deleted.');
    } catch (err) {
      if (err?.status === 401) {
        onUnauthorized?.();
      } else {
        setError(err?.message || 'Failed to delete application.');
      }
    } finally {
      setSaving(false);
    }
  }

  const allowedNextStatuses = selected
    ? ALLOWED_TRANSITIONS[selected.status] || APPLICATION_STATUSES
    : APPLICATION_STATUSES;

  return (
    <div className="apps-panel">
      <div className="apps-toolbar">
        <input
          type="search"
          className="apps-search"
          placeholder="Search name, email, startup, or reference…"
          aria-label="Search applications"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <select
          className="apps-select"
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="all">All Statuses</option>
          {APPLICATION_STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </select>
        <select
          className="apps-select"
          aria-label="Sort by submission date"
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
        >
          <option value="desc">Newest First</option>
          <option value="asc">Oldest First</option>
        </select>
        <Button type="button" variant="outline" size="sm" onClick={fetchApplications} disabled={loading}>
          Refresh
        </Button>
      </div>

      {error ? (
        <div className="admin-alert admin-alert--error" role="alert">
          {error}
        </div>
      ) : null}

      <div className="apps-grid">
        <section className="admin-panel">
          <h2 className="admin-panel__title">Applications ({filtered.length})</h2>
          {loading ? (
            <p className="admin-muted">Loading applications…</p>
          ) : paged.items.length === 0 ? (
            <p className="admin-muted">No matching applications found.</p>
          ) : (
            <>
              <ul className="apps-list">
                {paged.items.map((app) => (
                  <li key={app.id}>
                    <button
                      type="button"
                      className={`apps-row ${selectedId === app.id ? 'apps-row--selected' : ''}`.trim()}
                      onClick={() => openDetail(app)}
                    >
                      <div className="apps-row__main">
                        <strong>{app.startup_name}</strong>
                        <span className="apps-row__sub">
                          {app.applicant_name} &bull; {app.email}
                        </span>
                        <span className="apps-row__meta">
                          {app.reference_code} &bull; {formatDate(app.created_at)}
                        </span>
                      </div>
                      <span className={`apps-status apps-status--${app.status}`}>
                        {STATUS_LABELS[app.status] || app.status}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>

              {paged.totalPages > 1 ? (
                <div className="apps-pagination">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={paged.page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    Previous
                  </Button>
                  <span>
                    Page {paged.page} of {paged.totalPages}
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={paged.page >= paged.totalPages}
                    onClick={() => setPage((p) => Math.min(paged.totalPages, p + 1))}
                  >
                    Next
                  </Button>
                </div>
              ) : null}
            </>
          )}
        </section>

        <section className="admin-panel">
          <h2 className="admin-panel__title">Application Details</h2>
          {!selected ? (
            <p className="admin-muted">Select an application from the list to inspect details and update its status.</p>
          ) : (
            <div className="apps-detail">
              <div className="apps-detail__head">
                <div>
                  <h3>{selected.startup_name}</h3>
                  <p className="admin-muted">
                    {selected.reference_code} &bull; Submitted {formatDate(selected.created_at)}
                  </p>
                </div>
                <span className={`apps-status apps-status--${selected.status}`}>
                  {STATUS_LABELS[selected.status] || selected.status}
                </span>
              </div>

              <dl className="apps-dl">
                <div><dt>Applicant</dt><dd>{selected.applicant_name}</dd></div>
                <div><dt>Email</dt><dd>{selected.email}</dd></div>
                <div><dt>Phone</dt><dd>{selected.phone}</dd></div>
                <div><dt>Stage</dt><dd>{selected.stage}</dd></div>
                <div><dt>Team Size</dt><dd>{selected.team_size}</dd></div>
                {selected.department ? <div><dt>Department</dt><dd>{selected.department}</dd></div> : null}
                {selected.year_of_study ? <div><dt>Year</dt><dd>{selected.year_of_study}</dd></div> : null}
              </dl>

              <div className="apps-text-block">
                <h4>Problem Statement</h4>
                <p>{selected.problem_statement}</p>
              </div>
              <div className="apps-text-block">
                <h4>Proposed Solution</h4>
                <p>{selected.proposed_solution}</p>
              </div>

              {(isSafeHttpUrl(selected.deck_url) || isSafeHttpUrl(selected.website_url)) ? (
                <div className="apps-links">
                  {isSafeHttpUrl(selected.deck_url) ? (
                    <a href={selected.deck_url} target="_blank" rel="noopener noreferrer">
                      Pitch Deck &rarr;
                    </a>
                  ) : null}
                  {isSafeHttpUrl(selected.website_url) ? (
                    <a href={selected.website_url} target="_blank" rel="noopener noreferrer">
                      Website / Demo &rarr;
                    </a>
                  ) : null}
                </div>
              ) : null}

              <form className="admin-form apps-review-form" onSubmit={handleSaveUpdate}>
                <label className="admin-field">
                  <span>Application Status</span>
                  <select value={editStatus} onChange={(e) => setEditStatus(e.target.value)}>
                    {allowedNextStatuses.map((s) => (
                      <option key={s} value={s}>
                        {STATUS_LABELS[s]}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="admin-field">
                  <span>Internal Admin Notes</span>
                  <textarea
                    rows={3}
                    maxLength={4000}
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    placeholder="Private notes visible only to administrators"
                  />
                </label>

                <label className="admin-checkbox">
                  <input
                    type="checkbox"
                    checked={notifyApplicant}
                    onChange={(e) => setNotifyApplicant(e.target.checked)}
                  />
                  <span>Send status-update email to applicant (requires Resend setup)</span>
                </label>

                {notifyApplicant ? (
                  <label className="admin-field">
                    <span>Optional Message to Applicant</span>
                    <textarea
                      rows={2}
                      value={emailMessage}
                      onChange={(e) => setEmailMessage(e.target.value)}
                      placeholder="Included in the status update email"
                    />
                  </label>
                ) : null}

                <div className="apps-detail__actions">
                  {confirmDeleteId === selected.id ? (
                    <button
                      type="button"
                      className="admin-danger admin-inline-btn"
                      disabled={saving}
                      onClick={() => handleDelete(selected.id)}
                    >
                      Confirm Delete
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="admin-danger admin-inline-btn"
                      onClick={() => setConfirmDeleteId(selected.id)}
                    >
                      Delete Application
                    </button>
                  )}

                  <Button type="submit" variant="primary" disabled={saving}>
                    {saving ? 'Saving…' : 'Save Review'}
                  </Button>
                </div>
              </form>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
