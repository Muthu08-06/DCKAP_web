import { useEffect, useState } from 'react';
import { ArrowRightIcon, ExternalLinkIcon } from '../components/ui/Icons.jsx';
import { Reveal } from '../components/ui/Reveal.jsx';
import { homeData } from '../data/home.js';
import { siteConfig } from '../data/siteConfig.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { getPublicRowById, isSafeHttpUrl, isSafeMediaUrl, isSupabaseConfigured } from '../lib/supabase.js';
import './HomePage.css';

const STATUS_LABELS = {
  open: 'COHORT 2 APPLICATIONS OPEN',
  closed: 'APPLICATIONS CLOSED',
  upcoming: 'APPLICATIONS OPENING SOON',
};

export default function HomePage() {
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    let active = true;
    if (!isSupabaseConfigured) return undefined;

    getPublicRowById('site_settings', 'home')
      .then((row) => {
        if (active && row) setSettings(row);
      })
      .catch(() => {
        /* Fallback silently to static defaults */
      });

    return () => {
      active = false;
    };
  }, []);

  const statusKey = settings?.application_status || 'open';
  const eyebrow = STATUS_LABELS[statusKey] || homeData.eyebrow;
  const heading = settings?.heading?.trim() || `${homeData.headline} ${homeData.headlineAccent}`;
  const announcement = settings?.description?.trim() || homeData.announcement;
  const deadlineValue = settings?.closing_deadline?.trim() || homeData.deadline.value;
  const openingDate = settings?.opening_date?.trim() || '';
  const rawRegistrationUrl = settings?.registration_url?.trim() || homeData.registrationUrl;
  const registrationUrl = isSafeHttpUrl(rawRegistrationUrl) ? rawRegistrationUrl : '';
  const ctaLabel = settings?.cta_text?.trim() || homeData.ctaLabel;
  const ctaVisible = settings ? Boolean(settings.cta_visible) : true;
  const heroImageSrc =
    settings?.hero_image_url?.trim() && isSafeMediaUrl(settings.hero_image_url)
      ? settings.hero_image_url.trim()
      : homeData.heroImage.src;
  const contactEmail = settings?.contact_email?.trim() || homeData.contact.email;
  const contactLocation = settings?.address?.trim() || homeData.location.value;
  const contactPhones = settings?.contact_phone?.trim()
    ? [settings.contact_phone.trim()]
    : homeData.contact.phones;

  const pageTitle =
    settings?.site_title?.trim() ||
    (statusKey === 'closed'
      ? 'DCKAP Incubation Centre | Applications Closed'
      : statusKey === 'upcoming'
        ? 'DCKAP Incubation Centre | Coming Soon'
        : 'DCKAP Incubation Centre | Cohort 2');
  const pageDesc =
    settings?.seo_description?.trim() ||
    `${announcement} Last date to apply: ${deadlineValue}`;

  useDocumentTitle(pageTitle, pageDesc);

  return (
    <div className="home-page">
      {/* 1. Hero — Cohort 2 Announcement */}
      <section className="home-hero" aria-labelledby="home-hero-heading">
        <div className="home-hero__glow" aria-hidden="true" />
        <div className="container">
          <div className="home-hero__grid">
            <div className="home-hero__content">
              <div className="home-hero__brands home-enter home-enter--1">
                <img
                  src={siteConfig.logos.dckap.src}
                  alt={siteConfig.logos.dckap.alt}
                  width={siteConfig.logos.dckap.width}
                  height={siteConfig.logos.dckap.height}
                  className="home-hero__logo-dckap"
                />
                <span className="home-hero__brand-sep" aria-hidden="true" />
                <img
                  src={siteConfig.logos.gct.src}
                  alt={siteConfig.logos.gct.alt}
                  width={siteConfig.logos.gct.width}
                  height={siteConfig.logos.gct.height}
                  className="home-hero__logo-gct"
                />
              </div>

              <span className="home-eyebrow home-enter home-enter--1">
                <span className="home-eyebrow__dot" aria-hidden="true" />
                {eyebrow}
              </span>

              <h1
                id="home-hero-heading"
                className="home-hero__title home-enter home-enter--2 page-heading-flow"
              >
                {settings?.heading?.trim() ? (
                  heading
                ) : (
                  <>
                    {homeData.headline}{' '}
                    <span className="home-hero__accent">
                      {homeData.headlineAccent}
                    </span>
                  </>
                )}
              </h1>

              <p className="home-hero__pillars home-enter home-enter--2">
                {homeData.pillars.map((pillar, idx) => (
                  <span key={pillar} className="home-hero__pillar-item">
                    {idx > 0 ? (
                      <span className="home-hero__pillar-sep" aria-hidden="true">
                        |
                      </span>
                    ) : null}
                    <span>{pillar}</span>
                  </span>
                ))}
              </p>

              <p className="home-hero__subtitle home-enter home-enter--3">
                {announcement}
              </p>

              {ctaVisible && registrationUrl ? (
                <div className="home-hero__actions home-enter home-enter--4">
                  <a
                    href={registrationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="home-cta-btn"
                  >
                    <span>{ctaLabel}</span>
                    <ArrowRightIcon size={18} />
                    <ExternalLinkIcon size={14} />
                  </a>
                </div>
              ) : null}
            </div>

            <div className="home-hero__visual home-enter home-enter--3">
              <div className="home-hero__accent-ring" aria-hidden="true" />
              <div className="home-hero__media">
                <img
                  src={heroImageSrc}
                  alt={homeData.heroImage.alt}
                  width={800}
                  height={680}
                  className="home-hero__img"
                  decoding="async"
                  fetchPriority="high"
                />
                <div className="home-hero__media-overlay" aria-hidden="true" />
                <div className="home-hero__media-badge" aria-hidden="true">
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M9 18h6" />
                    <path d="M10 22h4" />
                    <path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.2 1 2v.3h6v-.3c0-.8.4-1.5 1-2A7 7 0 0 0 12 2z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Compact Eligibility, Deadline, Location & Contact */}
      <section className="home-section home-section--subtle">
        <div className="container">
          <div className="home-details-grid">
            <Reveal variant="fade-up" delay={0}>
              <article className="home-detail-card">
                <span className="home-detail-card__icon" aria-hidden="true">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                    <path d="M6 12v5c0 2 3 3 6 3s6-1 6-3v-5" />
                  </svg>
                </span>
                <p className="home-detail-card__label">
                  {homeData.eligibility.label}
                </p>
                <p className="home-detail-card__value">
                  {homeData.eligibility.value}
                </p>
              </article>
            </Reveal>

            <Reveal variant="fade-up" delay={70}>
              <article className="home-detail-card home-detail-card--accent">
                <span className="home-detail-card__icon" aria-hidden="true">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="3" y="4" width="18" height="18" rx="2" />
                    <line x1="16" y1="2" x2="16" y2="6" />
                    <line x1="8" y1="2" x2="8" y2="6" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                  </svg>
                </span>
                <p className="home-detail-card__label">
                  {homeData.deadline.label}
                </p>
                <p className="home-detail-card__value home-detail-card__value--deadline">
                  {deadlineValue}
                </p>
                {openingDate ? (
                  <p className="home-contact-phones mt-1">
                    Opens: {openingDate}
                  </p>
                ) : null}
              </article>
            </Reveal>

            <Reveal variant="fade-up" delay={140}>
              <article className="home-detail-card">
                <span className="home-detail-card__icon" aria-hidden="true">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                </span>
                <p className="home-detail-card__label">
                  {homeData.location.label}
                </p>
                <p className="home-detail-card__value">
                  {contactLocation}
                </p>
              </article>
            </Reveal>

            <Reveal variant="fade-up" delay={210}>
              <article className="home-detail-card">
                <span className="home-detail-card__icon" aria-hidden="true">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                    <polyline points="22,6 12,13 2,6" />
                  </svg>
                </span>
                <p className="home-detail-card__label">
                  {homeData.contact.emailLabel} &amp;{' '}
                  {homeData.contact.phoneLabel}
                </p>
                <div className="home-contact-links">
                  <a
                    href={`mailto:${contactEmail}`}
                    className="home-contact-link"
                  >
                    {contactEmail}
                  </a>
                  <p className="home-contact-phones">
                    {contactPhones.map((num, idx) => (
                      <span key={num}>
                        {idx > 0 ? ' | ' : null}
                        <a href={`tel:${num}`} className="home-contact-link">
                          {num}
                        </a>
                      </span>
                    ))}
                  </p>
                </div>
              </article>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
}
