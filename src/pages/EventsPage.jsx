import { useEffect, useState } from 'react';
import { Button } from '../components/ui/Button.jsx';
import { ArrowRightIcon } from '../components/ui/Icons.jsx';
import { Reveal } from '../components/ui/Reveal.jsx';
import { SectionHeading } from '../components/ui/SectionHeading.jsx';
import { eventsData } from '../data/events.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { isSafeHttpUrl, isSafeMediaUrl, isSupabaseConfigured, listPublishedRows } from '../lib/supabase.js';
import './EventsPage.css';

function isVideoUrl(url) {
  return /\.(mp4|webm|ogg|mov|m4v)(\?|$)/i.test(String(url || ''));
}

function normalizeImages(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      if (typeof item === 'string' && isSafeMediaUrl(item)) {
        return { src: item.trim(), type: isVideoUrl(item) ? 'video' : 'image' };
      }
      const src = item?.src || item?.url || '';
      if (!src || !isSafeMediaUrl(src)) return null;
      return {
        src,
        type: item?.type === 'video' || isVideoUrl(src) ? 'video' : 'image',
      };
    })
    .filter(Boolean);
}

function ActivityGallery({ photos, title }) {
  const [activeIndex, setActiveIndex] = useState(null);

  if (!photos || photos.length === 0) return null;

  return (
    <div
      className={`activity-gallery ${activeIndex !== null ? 'activity-gallery--active' : ''}`.trim()}
      onMouseLeave={() => setActiveIndex(null)}
    >
      {photos.map((photo, idx) => {
        const isActive = activeIndex === idx;
        const handleTap = () => {
          setActiveIndex((prev) => (prev === idx ? null : idx));
        };

        return (
          <div
            key={`${photo.src}-${idx}`}
            className={`activity-gallery__item ${isActive ? 'activity-gallery__item--expanded' : ''}`.trim()}
            onMouseEnter={() => setActiveIndex(idx)}
            onClick={handleTap}
            role="button"
            tabIndex={0}
            aria-label={`${title} media ${idx + 1}`}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleTap();
              }
            }}
          >
            {photo.type === 'video' ? (
              <video
                src={photo.src}
                controls
                playsInline
                preload="metadata"
                className="activity-gallery__media"
              />
            ) : (
              <img
                src={photo.src}
                alt={`${title} photograph ${idx + 1}`}
                className="activity-gallery__media"
                loading="lazy"
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

function FeaturedEventCard({ event, headingId }) {
  const heroMedia = event.heroImage && isSafeMediaUrl(event.heroImage) ? event.heroImage : null;

  return (
    <Reveal variant="scale-in">
      <article className="event-feature mt-6">
        <div className="event-feature__top">
          <div className="event-feature__body">
            {event.statusLabel ? (
              <span className="event-feature__status">{event.statusLabel}</span>
            ) : null}
            <div>
              {event.tamilTitle ? (
                <p className="event-feature__tamil">{event.tamilTitle}</p>
              ) : null}
              <h2 id={headingId} className="event-feature__title">
                {event.title}
              </h2>
            </div>
            {event.lead ? (
              <p className="event-feature__lead">{event.lead}</p>
            ) : null}

            <div className="event-feature__meta">
              {event.dates ? (
                <span>
                  <strong>Dates:</strong> {event.dates}
                </span>
              ) : null}
              {event.venue ? (
                <span>
                  <strong>Venue:</strong> {event.venue}
                </span>
              ) : null}
              {event.organisers ? (
                <span>
                  <strong>Organisers:</strong> {event.organisers}
                </span>
              ) : null}
            </div>

            {event.stats && event.stats.length > 0 ? (
              <div className="event-feature__stats" aria-label="Event highlights">
                {event.stats.map((stat, i) => (
                  <div key={`${stat.label}-${i}`} className="event-feature__stat">
                    <span className="event-feature__stat-value">{stat.value}</span>
                    <span className="event-feature__stat-label">{stat.label}</span>
                  </div>
                ))}
              </div>
            ) : null}

            {(event.officialSite && isSafeHttpUrl(event.officialSite)) ||
            (event.recap && isSafeHttpUrl(event.recap)) ? (
              <div className="event-links">
                {event.officialSite && isSafeHttpUrl(event.officialSite) ? (
                  <Button
                    href={event.officialSite}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="primary"
                    className="event-links__btn"
                  >
                    <span>Official Event Website</span>
                    <ArrowRightIcon size={16} />
                  </Button>
                ) : null}
                {event.recap && isSafeHttpUrl(event.recap) ? (
                  <Button
                    href={event.recap}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="outline-inverse"
                    className="event-links__btn"
                  >
                    Read Event Recap
                  </Button>
                ) : null}
              </div>
            ) : null}
          </div>

          {heroMedia ? (
            <div className="event-feature__media">
              <img
                src={heroMedia}
                alt={event.heroAlt || event.title}
                className="event-feature__img"
                loading="lazy"
                decoding="async"
              />
            </div>
          ) : null}
        </div>
      </article>
    </Reveal>
  );
}

export default function EventsPage() {
  useDocumentTitle('Events & Activities', eventsData.subtitle);
  const ev = eventsData.porikkalam;

  const [dbEvents, setDbEvents] = useState([]);
  const [dbActivities, setDbActivities] = useState([]);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [loadError, setLoadError] = useState('');

  const fetchContent = () => {
    if (!isSupabaseConfigured) return;
    setLoading(true);
    setLoadError('');
    Promise.all([
      listPublishedRows('events'),
      listPublishedRows('activities'),
    ])
      .then(([eventRows, activityRows]) => {
        setDbEvents(Array.isArray(eventRows) ? eventRows : []);
        setDbActivities(Array.isArray(activityRows) ? activityRows : []);
      })
      .catch((err) => {
        setLoadError(err.message || 'Unable to load events and activities right now.');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    let active = true;
    if (!isSupabaseConfigured) return undefined;

    Promise.all([
      listPublishedRows('events'),
      listPublishedRows('activities'),
    ])
      .then(([eventRows, activityRows]) => {
        if (!active) return;
        setDbEvents(Array.isArray(eventRows) ? eventRows : []);
        setDbActivities(Array.isArray(activityRows) ? activityRows : []);
        setLoadError('');
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(err.message || 'Unable to load events and activities right now.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const staticFeatured = {
    id: 'porikkalam-26',
    statusLabel: ev.statusLabel,
    tamilTitle: ev.tamilTitle,
    title: ev.title,
    lead: ev.lead,
    dates: ev.dates,
    venue: ev.venue,
    organisers: ev.organisers,
    officialSite: ev.links.officialSite,
    recap: ev.links.recap,
    heroImage: ev.heroImage,
    heroAlt: ev.heroAlt,
    stats: ev.stats,
  };

  const mappedDbEvents = dbEvents.map((row) => {
    const media = normalizeImages(row.images);
    const firstImage = media.find((m) => m.type === 'image');
    const rawStats = Array.isArray(row.stats) ? row.stats : [];
    return {
      id: row.id,
      statusLabel: row.status_label || '',
      tamilTitle: row.tamil_title || '',
      title: row.title,
      lead: row.short_desc || '',
      dates: row.date || '',
      venue: row.location || '',
      organisers: row.organisers || '',
      officialSite: row.official_url || '',
      recap: row.recap_url || '',
      heroImage: firstImage?.src || null,
      heroAlt: row.title,
      stats: rawStats.filter((s) => s?.value && s?.label),
    };
  });

  // Fetch dynamically from Supabase; fall back to static preview only if Supabase is unconfigured
  const featuredEvents = isSupabaseConfigured ? mappedDbEvents : [staticFeatured];

  const activitiesToShow = dbActivities.map((item) => ({
    id: item.id,
    title: item.title,
    date: item.date || '',
    location: item.location || '',
    shortDesc: item.short_desc || '',
    details: item.details || '',
    photos: normalizeImages(item.images),
  }));

  return (
    <div className="events-page">
      <section className="events-hero">
        <div className="container">
          <Reveal variant="fade-up">
            <h1 className="events-hero__title page-heading-flow">
              {eventsData.heading}
            </h1>
            <p className="events-hero__subtitle">{eventsData.subtitle}</p>
          </Reveal>
        </div>
      </section>

      {/* Featured Events */}
      <section className="section" aria-labelledby="events-section-heading">
        <div className="container">
          <Reveal variant="fade-up">
            <SectionHeading title="Featured Events" />
          </Reveal>

          {loading ? (
            <p className="events-state" role="status">Loading events…</p>
          ) : loadError ? (
            <div className="events-state events-state--error" role="alert">
              <p>{loadError}</p>
              <Button type="button" variant="outline" size="sm" onClick={fetchContent}>
                Try Again
              </Button>
            </div>
          ) : featuredEvents.length === 0 ? (
            <p className="events-state">No published events yet.</p>
          ) : (
            featuredEvents.map((eventItem, idx) => (
              <FeaturedEventCard
                key={eventItem.id}
                event={eventItem}
                headingId={idx === 0 ? 'events-section-heading' : undefined}
              />
            ))
          )}
        </div>
      </section>

      {/* Activities */}
      <section className="section activities-section" aria-labelledby="activities-section-heading">
        <div className="container">
          <Reveal variant="fade-up">
            <h2 id="activities-section-heading" className="activities-heading">
              Activities
            </h2>
          </Reveal>

          {loading ? (
            <p className="events-state" role="status">Loading activities…</p>
          ) : loadError ? (
            <p className="events-state">Activities could not be loaded. Use Try Again above.</p>
          ) : activitiesToShow.length === 0 ? (
            <p className="events-state">No published activities yet.</p>
          ) : (
            <div className="activities-list">
              {activitiesToShow.map((activity, idx) => (
                <Reveal key={activity.id} variant="fade-up" delay={idx * 70}>
                  <article className="activity-card">
                    <h3 className="activity-card__title">{activity.title}</h3>
                    {activity.location ? (
                      <p className="activity-card__meta-line">
                        <strong>Location:</strong> {activity.location}
                      </p>
                    ) : null}
                    {activity.date ? (
                      <p className="activity-card__meta-line">
                        <strong>Date:</strong> {activity.date}
                      </p>
                    ) : null}
                    {activity.shortDesc ? (
                      <p className="activity-card__desc">{activity.shortDesc}</p>
                    ) : null}
                    {activity.details ? (
                      <p className="activity-card__details">{activity.details}</p>
                    ) : null}

                    {activity.photos.length > 0 ? (
                      <ActivityGallery photos={activity.photos} title={activity.title} />
                    ) : null}
                  </article>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
