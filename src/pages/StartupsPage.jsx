import { useEffect, useRef, useState } from 'react';
import { Button } from '../components/ui/Button.jsx';
import { ExternalLink } from '../components/ui/ExternalLink.jsx';
import { ArrowRightIcon } from '../components/ui/Icons.jsx';
import { Modal } from '../components/ui/Modal.jsx';
import { Reveal } from '../components/ui/Reveal.jsx';
import { SectionHeading } from '../components/ui/SectionHeading.jsx';
import { startupsData } from '../data/startups.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { useMediaQuery } from '../hooks/useMediaQuery.js';
import { useReducedMotion } from '../hooks/useReducedMotion.js';
import './StartupsPage.css';

function MagneticButton({ children, className = '', ...rest }) {
  const canHover = useMediaQuery('(hover: hover) and (pointer: fine)');
  const reducedMotion = useReducedMotion();
  const ref = useRef(null);

  function handleMove(event) {
    if (!canHover || reducedMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = (event.clientX - (rect.left + rect.width / 2)) * 0.14;
    const dy = (event.clientY - (rect.top + rect.height / 2)) * 0.14;
    ref.current.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  }

  function handleLeave() {
    if (ref.current) ref.current.style.transform = 'translate3d(0, 0, 0)';
  }

  return (
    <span
      ref={ref}
      style={{ display: 'inline-flex', transition: 'transform 180ms cubic-bezier(0.2, 0.8, 0.2, 1)' }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      <Button className={className} {...rest}>
        {children}
      </Button>
    </span>
  );
}

export default function StartupsPage() {
  useDocumentTitle('Startups & Innovations', startupsData.subtitle);

  const reducedMotion = useReducedMotion();
  const [selectedStartup, setSelectedStartup] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);
  const [carouselIdx, setCarouselIdx] = useState(0);
  const shape1Ref = useRef(null);
  const shape2Ref = useRef(null);
  const bannerRef = useRef(null);

  // Small crossfade carousel inside expanded startup modal
  useEffect(() => {
    if (!selectedStartup || reducedMotion || selectedStartup.images.length <= 1) {
      return undefined;
    }
    const timer = window.setInterval(() => {
      setCarouselIdx((prev) => (prev + 1) % selectedStartup.images.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [selectedStartup, reducedMotion]);

  // Subtle scroll parallax for CTA banner geometric shapes
  useEffect(() => {
    if (reducedMotion || !bannerRef.current) return undefined;
    let rafId = null;

    function update() {
      rafId = null;
      const rect = bannerRef.current.getBoundingClientRect();
      const offset = (rect.top - window.innerHeight * 0.5) * 0.08;
      if (shape1Ref.current) {
        shape1Ref.current.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
      }
      if (shape2Ref.current) {
        shape2Ref.current.style.transform = `translate3d(0, ${(-offset * 0.9).toFixed(1)}px, 0) rotate(22deg)`;
      }
    }

    function schedule() {
      if (rafId === null) rafId = window.requestAnimationFrame(update);
    }

    window.addEventListener('scroll', schedule, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
    };
  }, [reducedMotion]);

  function handleCardSpotlight(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`);
  }

  return (
    <div className="startups-page">
      <section className="startups-hero">
        <img
          src={`${import.meta.env.BASE_URL}intro/intro-scene-03.avif`}
          alt="Illustrative student innovation and collaboration workspace"
          className="startups-hero__bg"
        />
        <div className="startups-hero__scrim" aria-hidden="true" />
        <div className="container">
          <div className="startups-hero__inner">
            <Reveal variant="fade-up">
              <h1 className="startups-hero__title">{startupsData.heading}</h1>
              <p className="startups-hero__subtitle">{startupsData.subtitle}</p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 1. Startups Showcase */}
      <section className="section">
        <div className="container">
          <div className="kinetic-words" aria-hidden="true">
            {['IDEAS', 'BUILD', 'CREATE', 'INNOVATE', 'GROW'].map((word, i) => (
              <span
                key={word}
                className={`kinetic-word ${i % 2 === 1 ? 'kinetic-word--accent' : ''}`.trim()}
                style={{ '--kw-i': i }}
              >
                {word}
              </span>
            ))}
          </div>

          <Reveal variant="slide-left">
            <SectionHeading
              title="Startups Showcase"
              description="Select any startup card to explore details, or connect directly to get involved."
            />
          </Reveal>

          <div className="startups-grid">
            {startupsData.startups.map((startup, idx) => (
              <Reveal key={startup.id} variant="fade-up" delay={idx * 70}>
                <article className="startup-card">
                  <div className="startup-card__top">
                    <span className="startup-card__logo" aria-hidden="true">
                      {startup.logoText}
                    </span>
                    {startup.stageApproved && startup.stage ? (
                      <span className="startup-card__stage">{startup.stage}</span>
                    ) : null}
                  </div>
                  <h3 className="startup-card__name">{startup.name}</h3>
                  <p className="startup-card__intro">{startup.intro}</p>
                  <div className="startup-card__footer">
                    <button
                      type="button"
                      className="startup-card__details-btn"
                      onClick={() => {
                        setCarouselIdx(0);
                        setSelectedStartup(startup);
                      }}
                    >
                      <span>View details</span>
                      <ArrowRightIcon size={14} />
                    </button>
                    <Button
                      to="/get-involved"
                      variant="primary"
                      size="sm"
                      className="startup-card__involve-btn"
                    >
                      Get Involved
                    </Button>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Student Innovations & Projects Bento */}
      <section className="section projects-section">
        <div className="container">
          <Reveal variant="fade-up">
            <SectionHeading
              title="Student Innovations & Projects"
              description="Asymmetric showcase of student-led prototypes and explorations. Official details will replace placeholder entries once confirmed."
            />
          </Reveal>

          <div className="projects-bento">
            {startupsData.projects.map((project, idx) => (
              <Reveal
                key={project.id}
                variant="scale-in"
                delay={idx * 65}
                className={project.span === 'wide' ? 'project-card--wide' : ''}
              >
                <article
                  className="project-card"
                  onPointerMove={handleCardSpotlight}
                >
                  <div className="project-card__media">
                    <img
                      src={project.image}
                      alt={project.alt}
                      className="project-card__img"
                      loading="lazy"
                    />
                  </div>
                  <div className="project-card__body">
                    <span className="project-card__domain">{project.domain}</span>
                    <h3 className="project-card__title">{project.title}</h3>
                    <p className="project-card__desc">{project.shortDesc}</p>
                    <div className="startup-card__footer">
                      <button
                        type="button"
                        className="startup-card__details-btn"
                        onClick={() => setSelectedProject(project)}
                      >
                        <span>View details</span>
                        <ArrowRightIcon size={14} />
                      </button>
                      <Button
                        to="/get-involved"
                        variant="primary"
                        size="sm"
                        className="startup-card__involve-btn"
                      >
                        Get Involved
                      </Button>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Submit Your Idea CTA Banner */}
      <section className="section">
        <div className="container">
          <div ref={bannerRef} className="idea-banner">
            <span ref={shape1Ref} className="idea-banner__shape idea-banner__shape--1" aria-hidden="true" />
            <span ref={shape2Ref} className="idea-banner__shape idea-banner__shape--2" aria-hidden="true" />
            <div className="idea-banner__content">
              <span className="idea-banner__eyebrow">
                {startupsData.ctaBanner.eyebrow}
              </span>
              <h2 className="idea-banner__title">{startupsData.ctaBanner.title}</h2>
              <p className="idea-banner__desc">{startupsData.ctaBanner.description}</p>
              <div className="idea-banner__actions">
                <MagneticButton
                  to="/process"
                  variant="outline-inverse"
                  className="idea-banner__btn"
                >
                  Explore the Process
                </MagneticButton>
                <MagneticButton
                  to="/submit-idea"
                  variant="primary"
                  className="idea-banner__btn"
                >
                  <span>Submit Your Idea</span>
                  <ArrowRightIcon size={16} />
                </MagneticButton>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Expanded Startup Detail Modal */}
      <Modal
        isOpen={Boolean(selectedStartup)}
        onClose={() => setSelectedStartup(null)}
        label={selectedStartup?.name || 'Startup details'}
      >
        {selectedStartup ? (
          <div>
            <div className="detail-modal__header">
              <span className="startup-card__logo" aria-hidden="true">
                {selectedStartup.logoText}
              </span>
              <div>
                <h2 className="detail-modal__title">{selectedStartup.name}</h2>
                {selectedStartup.stageApproved && selectedStartup.stage ? (
                  <span className="startup-card__stage">{selectedStartup.stage}</span>
                ) : null}
              </div>
            </div>

            <div className="detail-modal__carousel">
              {selectedStartup.images.map((img, i) => (
                <img
                  key={img.src}
                  src={img.src}
                  alt={img.alt}
                  className={`detail-modal__slide ${i === carouselIdx ? 'detail-modal__slide--active' : ''}`.trim()}
                />
              ))}
            </div>

            <p>{selectedStartup.intro}</p>

            <div className="detail-modal__callouts">
              <div className="detail-modal__callout detail-modal__callout--ash">
                <h4>Problem Being Addressed</h4>
                <p>{selectedStartup.problem}</p>
              </div>
              <div className="detail-modal__callout detail-modal__callout--navy">
                <h4>Solution Offered</h4>
                <p>{selectedStartup.solution}</p>
              </div>
            </div>

            <p className="detail-modal__meta">
              <strong>Team:</strong> {selectedStartup.team}
            </p>

            <div className="detail-modal__actions">
              <Button to="/get-involved" variant="primary">
                Support This Startup
              </Button>
              {selectedStartup.websiteUrl ? (
                <ExternalLink href={selectedStartup.websiteUrl}>Website</ExternalLink>
              ) : null}
              {selectedStartup.linkedinUrl ? (
                <ExternalLink href={selectedStartup.linkedinUrl}>LinkedIn</ExternalLink>
              ) : null}
            </div>
          </div>
        ) : null}
      </Modal>

      {/* Expanded Student Project Detail Modal */}
      <Modal
        isOpen={Boolean(selectedProject)}
        onClose={() => setSelectedProject(null)}
        label={selectedProject?.title || 'Project details'}
      >
        {selectedProject ? (
          <div>
            <div className="detail-modal__header">
              <div>
                <span className="project-card__domain">{selectedProject.domain}</span>
                <h2 className="detail-modal__title mt-2">{selectedProject.title}</h2>
              </div>
            </div>

            <div className="detail-modal__carousel">
              <img
                src={selectedProject.image}
                alt={selectedProject.alt}
                className="detail-modal__slide detail-modal__slide--active"
              />
            </div>

            <p>{selectedProject.fullDesc}</p>

            <div className="detail-modal__callouts">
              <div className="detail-modal__callout detail-modal__callout--ash">
                <h4>Problem Statement</h4>
                <p>{selectedProject.problem}</p>
              </div>
              <div className="detail-modal__callout detail-modal__callout--navy">
                <h4>Proposed Solution</h4>
                <p>{selectedProject.solution}</p>
              </div>
            </div>

            <p className="detail-modal__meta">
              <strong>Team:</strong> {selectedProject.team}
            </p>

            <div className="detail-modal__actions">
              <Button to="/get-involved" variant="primary">
                <span>Mentor or Fund This Project</span>
                <ArrowRightIcon size={16} />
              </Button>
              {selectedProject.demoVideoUrl ? (
                <ExternalLink href={selectedProject.demoVideoUrl}>
                  Watch Demo Video
                </ExternalLink>
              ) : null}
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
