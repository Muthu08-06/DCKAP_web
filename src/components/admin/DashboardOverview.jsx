import { useEffect, useMemo, useState } from 'react';
import { listRows } from '../../lib/supabase.js';
import { computeDashboardStats } from '../../utils/cmsHelpers.js';
import './DashboardOverview.css';

function formatRelativeDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

export function DashboardOverview({ token, onUnauthorized, onNavigateTab }) {
  const [data, setData] = useState({
    projects: [],
    events: [],
    activities: [],
    applications: [],
  });
  const [loading, setLoading] = useState(true);
  const [warnings, setWarnings] = useState([]);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      listRows('projects', token),
      listRows('events', token),
      listRows('activities', token),
      listRows('applications', token),
    ])
      .then((results) => {
        if (!active) return;
        const unauthorized = results.some(
          (r) => r.status === 'rejected' && r.reason?.status === 401,
        );
        if (unauthorized) {
          onUnauthorized?.();
          return;
        }
        const names = ['projects', 'events', 'activities', 'applications'];
        const nextWarnings = [];
        const nextData = { projects: [], events: [], activities: [], applications: [] };

        results.forEach((r, idx) => {
          if (r.status === 'fulfilled') {
            nextData[names[idx]] = Array.isArray(r.value) ? r.value : [];
          } else {
            nextWarnings.push(names[idx]);
          }
        });

        setData(nextData);
        setWarnings(nextWarnings);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token, onUnauthorized]);

  const stats = useMemo(() => computeDashboardStats(data), [data]);

  const cards = [
    { label: 'Total Projects', value: stats.totalProjects, sub: `${stats.publishedProjects} published · ${stats.draftProjects} draft`, tab: 'projects' },
    { label: 'Total Events', value: stats.totalEvents, sub: `${stats.publishedEvents} published`, tab: 'events' },
    { label: 'Activities', value: stats.totalActivities, sub: 'Workshops & visits', tab: 'activities' },
    { label: 'Applications', value: stats.totalApplications, sub: `${stats.newApplications} new awaiting review`, tab: 'applications' },
  ];

  return (
    <div className="overview">
      {warnings.length > 0 ? (
        <div className="admin-alert admin-alert--warning" role="status">
          Some tables are not yet available in Supabase ({warnings.join(', ')}). Apply pending migrations to see live counts.
        </div>
      ) : null}

      <div className="overview-grid">
        {cards.map((card) => (
          <button
            key={card.label}
            type="button"
            className="overview-card"
            onClick={() => onNavigateTab?.(card.tab)}
          >
            <span className="overview-card__label">{card.label}</span>
            <strong className="overview-card__value">
              {loading ? '…' : card.value}
            </strong>
            <span className="overview-card__sub">{card.sub}</span>
          </button>
        ))}
      </div>

      <section className="admin-panel">
        <h2 className="admin-panel__title">Recently Updated Content</h2>
        {loading ? (
          <p className="admin-muted">Loading live data from Supabase…</p>
        ) : stats.recentItems.length === 0 ? (
          <p className="admin-muted">No content records found yet.</p>
        ) : (
          <ul className="overview-recent">
            {stats.recentItems.map((item) => (
              <li key={item.id} className="overview-recent__row">
                <div className="overview-recent__main">
                  <span className="overview-recent__type">{item.type}</span>
                  <strong>{item.title}</strong>
                </div>
                <div className="overview-recent__meta">
                  {item.published === true ? (
                    <span className="admin-status-pill admin-status-pill--live">Published</span>
                  ) : item.published === false ? (
                    <span className="admin-status-pill admin-status-pill--draft">Draft</span>
                  ) : (
                    <span className="admin-status-pill admin-status-pill--draft">{item.status}</span>
                  )}
                  <span className="admin-muted">{formatRelativeDate(item.updatedAt)}</span>
                  <button
                    type="button"
                    className="admin-add-btn"
                    onClick={() => onNavigateTab?.(item.tab)}
                  >
                    Open
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
