import { useEffect, useState } from 'react';
import { PageScrollRail } from '../components/about/PageScrollRail.jsx';
import { PianoHeading } from '../components/about/PianoHeading.jsx';
import { RelationshipStory } from '../components/about/RelationshipStory.jsx';
import { Button } from '../components/ui/Button.jsx';
import { ExternalLink } from '../components/ui/ExternalLink.jsx';
import { ArrowRightIcon } from '../components/ui/Icons.jsx';
import { SectionHeading } from '../components/ui/SectionHeading.jsx';
import { aboutData, aboutSections } from '../data/about.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { useReducedMotion } from '../hooks/useReducedMotion.js';
import './AboutPage.css';

export default function AboutPage() {
  useDocumentTitle('About Us', aboutData.hero.description);
  const reducedMotion = useReducedMotion();
  const [slideIndex, setSlideIndex] = useState(0);

  const slides = aboutData.hero.cards;
  const loopedVideos = [...aboutData.leadership.videos, ...aboutData.leadership.videos];

  useEffect(() => {
    if (reducedMotion) return undefined;
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % slides.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [reducedMotion, slides.length]);

  return (
    <div className="about-page">
      <PageScrollRail sections={aboutSections} />

      {/* 1. Hero — single-line IDEAS → INNOVATION → GROWTH + single auto-rotating image */}
      <section id="overview" className="about-hero">
        <div className="container">
          <div className="about-hero__grid">
            <div>
              <div className="about-hero__mottos">
                {aboutData.hero.mottos.map((motto, idx) => (
                  <span key={motto} className="about-hero__motto-group">
                    <span
                      className="about-hero__motto"
                      style={{ '--motto-idx': idx }}
                    >
                      {motto}
                    </span>
                    {idx < aboutData.hero.mottos.length - 1 ? (
                      <span className="about-hero__motto-arrow" aria-hidden="true">
                        <ArrowRightIcon size={22} />
                      </span>
                    ) : null}
                  </span>
                ))}
              </div>

              <h1 className="about-hero__title">{aboutData.hero.title}</h1>
              <p className="about-hero__desc">{aboutData.hero.description}</p>
              <div className="about-hero__actions">
                <Button
                  to={aboutData.hero.primaryCta.to}
                  variant="primary"
                  className="about-hero__btn"
                >
                  <span>{aboutData.hero.primaryCta.label}</span>
                  <ArrowRightIcon size={16} />
                </Button>
                <Button
                  to={aboutData.hero.secondaryCta.to}
                  variant="outline"
                  className="about-hero__btn"
                >
                  {aboutData.hero.secondaryCta.label}
                </Button>
              </div>
            </div>

            <div className="about-hero__carousel" aria-label="Innovation highlights">
              {slides.map((slide, idx) => (
                <figure
                  key={slide.id}
                  className={`about-hero__slide ${idx === slideIndex ? 'about-hero__slide--active' : ''}`.trim()}
                  aria-hidden={idx !== slideIndex}
                >
                  <img
                    src={slide.image}
                    alt={slide.alt}
                    className="about-hero__card-img"
                  />
                  <figcaption className="about-hero__card-overlay">
                    <div className="about-hero__card-label">{slide.label}</div>
                    <div className="about-hero__card-caption">{slide.caption}</div>
                  </figcaption>
                </figure>
              ))}

              <div className="about-hero__dots" aria-hidden="true">
                {slides.map((slide, idx) => (
                  <span
                    key={slide.id}
                    className={`about-hero__dot ${idx === slideIndex ? 'about-hero__dot--active' : ''}`.trim()}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Who Should Choose DCKAP Incubation Centre? */}
      <section id="who-should-choose" className="about-audience">
        <div className="container">
          <SectionHeading
            title={aboutData.audiences.title}
            align="center"
            inverse
          />

          <div className="about-audience__strip">
            {aboutData.audiences.cards.map((card) => (
              <article key={card.id} className="about-audience__card">
                <img
                  src={card.image}
                  alt={card.alt}
                  className="about-audience__img"
                  loading="lazy"
                />
                <div className="about-audience__scrim" aria-hidden="true" />
                <div className="about-audience__content">
                  <span className="about-audience__tag">{card.label}</span>
                  <h3 className="about-audience__title">{card.title}</h3>
                  <p className="about-audience__desc">{card.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3. A Message from Our Leadership */}
      <section id="leadership" className="about-leadership">
        <div className="container">
          <div className="about-leadership__head">
            <PianoHeading text={aboutData.leadership.heading} />
          </div>
        </div>

        <div className="about-video-marquee" aria-label="Leadership video previews">
          <div className="about-video-marquee__track">
            {loopedVideos.map((vid, idx) => (
              <article key={`${vid.id}-${idx}`} className="about-video-card">
                <div className="about-video-card__play" aria-hidden="true">
                  <span className="about-video-card__triangle" />
                </div>
                <div className="about-video-card__label">{vid.label}</div>
                <div className="about-video-card__caption">{vid.caption}</div>
              </article>
            ))}
          </div>
        </div>

        <div className="container">
          <div className="about-leader-grid">
            <div className="about-leader-grid__profile">
              <div className="about-leader-grid__portrait">
                <span>Approved leadership photograph pending confirmation</span>
              </div>
              <div className="about-leader-grid__name">
                {aboutData.leadership.name}
              </div>
              <div className="about-leader-grid__role">
                {aboutData.leadership.designation}
              </div>
              <ExternalLink
                href={aboutData.leadership.linkedinUrl}
                fallbackText="LinkedIn pending verification"
              >
                LinkedIn Profile
              </ExternalLink>
            </div>

            <div className="about-leader-grid__message-wrap">
              <span className="about-leader-grid__mark" aria-hidden="true">
                &ldquo;
              </span>
              <blockquote className="about-leader-grid__quote">
                {aboutData.leadership.message}
              </blockquote>
            </div>
          </div>

          {/* Three faster independent Telegram-style paper-plane arrows launching toward HISTORY */}
          <div className="about-plane-zone" aria-hidden="true">
            <svg className="about-paper-plane about-paper-plane--left" viewBox="0 0 48 48" fill="none">
              <path
                d="M44 6L4 21.5L18.5 27.5L36.5 14L23.5 31L23.5 41.5L30.5 34.5L39.5 41L44 6Z"
                fill="#F28C28"
                stroke="#142B4A"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>
            <svg className="about-paper-plane about-paper-plane--center" viewBox="0 0 48 48" fill="none">
              <path
                d="M44 6L4 21.5L18.5 27.5L36.5 14L23.5 31L23.5 41.5L30.5 34.5L39.5 41L44 6Z"
                fill="#F28C28"
                stroke="#142B4A"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>
            <svg className="about-paper-plane about-paper-plane--right" viewBox="0 0 48 48" fill="none">
              <path
                d="M44 6L4 21.5L18.5 27.5L36.5 14L23.5 31L23.5 41.5L30.5 34.5L39.5 41L44 6Z"
                fill="#F28C28"
                stroke="#142B4A"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>
            <span className="about-plane-spark" />
          </div>
        </div>
      </section>

      {/* 4. DCKAP & GCT Double-Helix Scroll Collaboration */}
      <RelationshipStory />
    </div>
  );
}
