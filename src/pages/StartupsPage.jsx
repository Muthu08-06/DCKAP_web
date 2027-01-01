import { useCallback, useEffect, useState } from 'react';
import { Button } from '../components/ui/Button.jsx';
import { Modal } from '../components/ui/Modal.jsx';
import { Reveal } from '../components/ui/Reveal.jsx';
import { SectionHeading } from '../components/ui/SectionHeading.jsx';
import { projectsData } from '../data/projects.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { useReducedMotion } from '../hooks/useReducedMotion.js';
import { isSafeHttpUrl, isSafeMediaUrl, isSupabaseConfigured, listPublishedRows } from '../lib/supabase.js';
import './StartupsPage.css';

const INITIAL_FORM = {
  fullName: '',
  role: '',
  interest: '',
  phone: '',
  email: '',
  message: '',
};

function parseJsonArray(raw) {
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

function normalizeTeamMembers(raw) {
  return parseJsonArray(raw)
    .map((member) => ({
      name: typeof member?.name === 'string' ? member.name.trim() : '',
      linkedin_url:
        typeof member?.linkedin_url === 'string' ? member.linkedin_url.trim() : '',
    }))
    .filter((member) => Boolean(member.name));
}

function normalizeMedia(raw) {
  return parseJsonArray(raw)
    .map((item) => {
      if (typeof item === 'string') {
        if (!isSafeMediaUrl(item)) return null;
        const lower = item.toLowerCase();
        const isVideo = /\.(mp4|webm|ogg|mov|m4v)(\?|$)/.test(lower);
        return { url: item, type: isVideo ? 'video' : 'image', name: '' };
      }
      const url = typeof item?.url === 'string' ? item.url.trim() : '';
      if (!url || !isSafeMediaUrl(url)) return null;
      const type = item?.type === 'video' ? 'video' : 'image';
      return { url, type, name: item?.name || '' };
    })
    .filter(Boolean);
}

function getPrimaryImage(project) {
  const rawImages = parseJsonArray(project.images);
  if (rawImages.length === 0) return null;
  const first = rawImages[0];
  if (typeof first === 'string' && isSafeMediaUrl(first)) {
    return { src: first.trim(), alt: project.title || 'Project image' };
  }
  if (first?.src && isSafeMediaUrl(first.src)) {
    return { src: first.src, alt: first.alt || project.title || 'Project image' };
  }
  return null;
}

function TeamIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function MediaIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <polyline points="21 15 16 10 5 21" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}

function ProjectCard({ project, delay, onOpenTeam, onOpenMedia }) {
  const primaryImage = getPrimaryImage(project);
  const teamMembers = normalizeTeamMembers(project.team_members);
  const mediaItems = normalizeMedia(project.media);
  const description = project.short_desc || '';

  return (
    <Reveal variant="fade-up" delay={delay}>
      <article className="showcase-card">
        <div className="showcase-card__media">
          {primaryImage ? (
            <img
              src={primaryImage.src}
              alt={primaryImage.alt}
              className="showcase-card__img"
              loading="lazy"
              decoding="async"
            />
          ) : (
            <div className="showcase-card__no-image">
              <span>No image uploaded</span>
            </div>
          )}
        </div>

        <div className="showcase-card__body">
          {project.category || project.featured ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
              {project.featured ? (
                <span className="split-project-card__problem-label" style={{ margin: 0 }}>
                  Featured
                </span>
              ) : null}
              {project.category ? (
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-slate-navy)' }}>
                  {project.category}
                </span>
              ) : null}
            </div>
          ) : null}
          <h2 className="showcase-card__title">{project.title}</h2>

          {description ? (
            <div className="showcase-card__desc-scroll" tabIndex={0} aria-label="Project description">
              <p className="showcase-card__desc">{description}</p>
            </div>
          ) : null}

          {project.problem && String(project.problem).trim() ? (
            <div className="split-project-card__problem">
              <span className="split-project-card__problem-label">
                Problem Being Addressed
              </span>
              <p>{project.problem}</p>
            </div>
          ) : null}

          {teamMembers.length > 0 || mediaItems.length > 0 ? (
            <div className="showcase-card__actions">
              {teamMembers.length > 0 ? (
                <button
                  type="button"
                  className="showcase-card__action-btn"
                  onClick={() => onOpenTeam({ title: project.title, members: teamMembers })}
                  aria-label={`View team members for ${project.title}`}
                >
                  <TeamIcon />
                  <span>Team ({teamMembers.length})</span>
                </button>
              ) : null}

              {mediaItems.length > 0 ? (
                <button
                  type="button"
                  className="showcase-card__action-btn"
                  onClick={() => onOpenMedia({ title: project.title, items: mediaItems })}
                  aria-label={`View additional media for ${project.title}`}
                >
                  <MediaIcon />
                  <span>Media ({mediaItems.length})</span>
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
      </article>
    </Reveal>
  );
}

export default function StartupsPage() {
  useDocumentTitle('Startups & Innovations', projectsData.subtitle);
  const reducedMotion = useReducedMotion();

  const [projects, setProjects] = useState([]);
  const [projectsLoading, setProjectsLoading] = useState(isSupabaseConfigured);
  const [projectsError, setProjectsError] = useState('');

  const [teamModal, setTeamModal] = useState(null);
  const [mediaModal, setMediaModal] = useState(null);

  const [modalType, setModalType] = useState(null); // 'team' | 'mentor' | null
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState('');
  const [preparedNotice, setPreparedNotice] = useState(false);

  const fetchProjects = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setProjects([]);
      setProjectsLoading(false);
      setProjectsError('');
      return;
    }

    setProjectsLoading(true);
    setProjectsError('');
    try {
      const rows = await listPublishedRows('projects');
      setProjects(Array.isArray(rows) ? rows : []);
    } catch (err) {
      setProjectsError(err.message || 'Unable to load projects right now.');
    } finally {
      setProjectsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    if (!isSupabaseConfigured) return undefined;

    listPublishedRows('projects')
      .then((rows) => {
        if (!active) return;
        setProjects(Array.isArray(rows) ? rows : []);
        setProjectsError('');
      })
      .catch((err) => {
        if (!active) return;
        setProjectsError(err.message || 'Unable to load projects right now.');
      })
      .finally(() => {
        if (active) setProjectsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const modalSubject =
    modalType === 'mentor'
      ? 'Mentorship Interest – DCKAP Incubation Centre'
      : 'Join Our Team – DCKAP Incubation Centre';

  const modalTitle =
    modalType === 'mentor' ? 'Become a Mentor' : 'Join Our Team';

  function openInterestModal(type) {
    setForm(INITIAL_FORM);
    setError('');
    setPreparedNotice(false);
    setModalType(type);
  }

  function closeInterestModal() {
    setModalType(null);
    setError('');
    setPreparedNotice(false);
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    const trimmed = {
      fullName: form.fullName.trim(),
      role: form.role.trim(),
      interest: form.interest.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      message: form.message.trim(),
    };

    if (
      !trimmed.fullName ||
      !trimmed.role ||
      !trimmed.interest ||
      !trimmed.phone ||
      !trimmed.email
    ) {
      setError('Please complete all required fields before continuing.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed.email)) {
      setError('Please enter a valid email address.');
      return;
    }

    setError('');
    const bodyLines = [
      'Hello DCKAP Incubation Centre Team,',
      '',
      `I am reaching out regarding: ${modalTitle}`,
      '',
      `Full Name: ${trimmed.fullName}`,
      `What I Do: ${trimmed.role}`,
      `Area of Interest / Expertise: ${trimmed.interest}`,
      `Contact Number: ${trimmed.phone}`,
      `Email Address: ${trimmed.email}`,
      ...(trimmed.message ? [`Message: ${trimmed.message}`] : []),
    ];

    const mailtoUrl =
      `mailto:${projectsData.contactEmail}` +
      `?subject=${encodeURIComponent(modalSubject)}` +
      `&body=${encodeURIComponent(bodyLines.join('\n'))}`;

    window.location.href = mailtoUrl;
    setPreparedNotice(true);
  }

  return (
    <div className="startups-page">
      <section className="startups-hero">
        <svg
          className="startups-hero__map"
          viewBox="0 0 1440 420"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <filter id="routeGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <path
            id="heroRouteMain"
            d="M -40 310 C 200 180, 360 360, 620 210 C 860 70, 1080 300, 1480 120"
            className="startups-hero__route startups-hero__route--main"
          />
          <path
            id="heroRouteAlt"
            d="M 1480 340 C 1180 260, 1040 120, 760 250 C 480 380, 220 120, -40 90"
            className="startups-hero__route startups-hero__route--alt"
          />
          <path
            id="heroRouteArc"
            d="M 180 440 C 420 260, 620 340, 880 150 C 1060 20, 1220 180, 1360 -20"
            className="startups-hero__route startups-hero__route--arc"
          />

          <g className="startups-hero__markers" filter="url(#routeGlow)">
            <circle cx="215" cy="242" r="5" className="startups-hero__marker" />
            <circle cx="620" cy="210" r="6" className="startups-hero__marker startups-hero__marker--pulse" />
            <circle cx="1020" cy="186" r="5" className="startups-hero__marker" />
            <circle cx="1260" cy="166" r="4.5" className="startups-hero__marker startups-hero__marker--alt" />
            <circle cx="380" cy="255" r="4" className="startups-hero__marker startups-hero__marker--alt" />
          </g>

          {!reducedMotion ? (
            <>
              <g filter="url(#routeGlow)">
                <polygon points="-7,-5 8,0 -7,5 -4,0" fill="#F28C28">
                  <animateMotion dur="11s" repeatCount="indefinite" rotate="auto">
                    <mpath href="#heroRouteMain" />
                  </animateMotion>
                </polygon>
              </g>
              <g className="startups-hero__desktop-only" filter="url(#routeGlow)">
                <polygon points="-6,-4.5 7,0 -6,4.5 -3.5,0" fill="#F28C28">
                  <animateMotion dur="14s" repeatCount="indefinite" rotate="auto">
                    <mpath href="#heroRouteAlt" />
                  </animateMotion>
                </polygon>
              </g>
              <g className="startups-hero__desktop-only" filter="url(#routeGlow)">
                <polygon points="-5.5,-4 6.5,0 -5.5,4 -3,0" fill="#F28C28" opacity="0.85">
                  <animateMotion dur="16s" begin="-4s" repeatCount="indefinite" rotate="auto">
                    <mpath href="#heroRouteArc" />
                  </animateMotion>
                </polygon>
              </g>
            </>
          ) : null}
        </svg>

        <div className="container">
          <div className="startups-hero__inner">
            <Reveal variant="fade-up">
              <h1 className="startups-hero__title page-heading-flow page-heading-flow--inverse">
                {projectsData.heading}
              </h1>
              <p className="startups-hero__subtitle">{projectsData.subtitle}</p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Two-column Project Showcase */}
      <section className="section">
        <div className="container">
          <Reveal variant="fade-up">
            <SectionHeading
              title={projectsData.sectionTitle}
              description={projectsData.sectionDescription}
            />
          </Reveal>

          {projectsLoading ? (
            <div className="project-state" role="status" aria-live="polite">
              <div className="project-state__spinner" aria-hidden="true" />
              <p>Loading published projects…</p>
            </div>
          ) : !isSupabaseConfigured ? (
            <div className="project-state" role="status">
              <p>
                Project showcase is not connected to Supabase yet. Add{' '}
                <code>VITE_SUPABASE_URL</code> and{' '}
                <code>VITE_SUPABASE_ANON_KEY</code> to load published projects.
              </p>
            </div>
          ) : projectsError ? (
            <div className="project-state project-state--error" role="alert">
              <p>{projectsError}</p>
              <Button type="button" variant="outline" size="sm" onClick={fetchProjects}>
                Try Again
              </Button>
            </div>
          ) : projects.length === 0 ? (
            <div className="project-state" role="status">
              <p>No published projects are available yet. Please check back soon.</p>
            </div>
          ) : (
            <div className="showcase-list">
              {projects.map((project, idx) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  delay={idx * 75}
                  onOpenTeam={setTeamModal}
                  onOpenMedia={setMediaModal}
                />
              ))}
            </div>
          )}

          {/* Join Opportunities — email draft triggers */}
          <Reveal variant="fade-up" delay={120}>
            <div className="join-bar">
              <div>
                <h2 className="join-bar__title">Collaborate With Us</h2>
                <p className="join-bar__desc">
                  Interested in contributing as a team member or guiding student
                  builders as a mentor? Reach out via email.
                </p>
              </div>
              <div className="join-bar__actions">
                <Button
                  type="button"
                  variant="primary"
                  onClick={() => openInterestModal('team')}
                >
                  Join Our Team
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => openInterestModal('mentor')}
                >
                  Become a Mentor
                </Button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Team Members Modal */}
      <Modal
        isOpen={Boolean(teamModal)}
        onClose={() => setTeamModal(null)}
        label={teamModal ? `Team members — ${teamModal.title}` : 'Team members'}
      >
        {teamModal ? (
          <div className="team-modal">
            <h2 className="detail-modal__title">Team Members</h2>
            <p className="team-modal__subtitle">{teamModal.title}</p>
            <ul className="team-modal__list">
              {teamModal.members.map((member, idx) => {
                const hasValidLinkedIn = isSafeHttpUrl(member.linkedin_url);
                return (
                  <li key={`${member.name}-${idx}`} className="team-modal__item">
                    <span className="team-modal__name">{member.name}</span>
                    {hasValidLinkedIn ? (
                      <a
                        href={member.linkedin_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="team-modal__linkedin"
                        aria-label={`${member.name} on LinkedIn`}
                      >
                        <LinkedInIcon />
                        <span>LinkedIn</span>
                      </a>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}
      </Modal>

      {/* Optional Project Media Gallery Modal */}
      <Modal
        isOpen={Boolean(mediaModal)}
        onClose={() => setMediaModal(null)}
        label={mediaModal ? `Project media — ${mediaModal.title}` : 'Project media'}
      >
        {mediaModal ? (
          <div className="media-modal">
            <h2 className="detail-modal__title">Project Media</h2>
            <p className="team-modal__subtitle">{mediaModal.title}</p>
            <div className="media-modal__grid">
              {mediaModal.items.map((item, idx) =>
                item.type === 'video' ? (
                  <div key={`${item.url}-${idx}`} className="media-modal__item">
                    <video
                      src={item.url}
                      controls
                      playsInline
                      preload="metadata"
                      className="media-modal__video"
                    />
                  </div>
                ) : (
                  <div key={`${item.url}-${idx}`} className="media-modal__item">
                    <img
                      src={item.url}
                      alt={item.name || `${mediaModal.title} media ${idx + 1}`}
                      className="media-modal__img"
                      loading="lazy"
                    />
                  </div>
                ),
              )}
            </div>
          </div>
        ) : null}
      </Modal>

      {/* Join Our Team / Become a Mentor Email Modal */}
      <Modal
        isOpen={Boolean(modalType)}
        onClose={closeInterestModal}
        label={modalTitle}
      >
        <div className="interest-modal">
          <h2 className="detail-modal__title">{modalTitle}</h2>
          <p className="interest-modal__note">
            Submitting this form opens your default email app with a prefilled
            draft addressed to <strong>{projectsData.contactEmail}</strong>.
            Emails are not sent automatically—you will review and send the email
            yourself.
          </p>

          <form className="interest-form" onSubmit={handleSubmit} noValidate>
            <label className="interest-field">
              <span>Full Name *</span>
              <input
                type="text"
                name="fullName"
                value={form.fullName}
                onChange={handleChange}
                required
                placeholder="Your full name"
              />
            </label>

            <label className="interest-field">
              <span>What You Do *</span>
              <input
                type="text"
                name="role"
                value={form.role}
                onChange={handleChange}
                required
                placeholder="Student, professional, researcher, mentor, etc."
              />
            </label>

            <label className="interest-field">
              <span>Area of Interest / Expertise *</span>
              <input
                type="text"
                name="interest"
                value={form.interest}
                onChange={handleChange}
                required
                placeholder="e.g., AI, embedded systems, product strategy"
              />
            </label>

            <div className="interest-form__row">
              <label className="interest-field">
                <span>Contact Number *</span>
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  required
                  placeholder="Your phone number"
                />
              </label>

              <label className="interest-field">
                <span>Email Address *</span>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  placeholder="you@example.com"
                />
              </label>
            </div>

            <label className="interest-field">
              <span>Short Message (Optional)</span>
              <textarea
                name="message"
                rows="3"
                value={form.message}
                onChange={handleChange}
                placeholder="Anything else you would like to share"
              />
            </label>

            {error ? (
              <p className="interest-form__error" role="alert">
                {error}
              </p>
            ) : null}

            {preparedNotice ? (
              <p className="interest-form__success" role="status">
                Your email draft has been opened in your default email app.
                Please review the details and send it from there.
              </p>
            ) : null}

            <div className="interest-form__actions">
              <Button type="button" variant="outline" onClick={closeInterestModal}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                Open Email Draft
              </Button>
            </div>
          </form>
        </div>
      </Modal>
    </div>
  );
}
