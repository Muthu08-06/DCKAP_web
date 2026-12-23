import { Button } from '../components/ui/Button.jsx';
import { ExternalLink } from '../components/ui/ExternalLink.jsx';
import { ArrowRightIcon } from '../components/ui/Icons.jsx';
import { Reveal } from '../components/ui/Reveal.jsx';
import { SectionHeading } from '../components/ui/SectionHeading.jsx';
import { eventsData } from '../data/events.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import './EventsPage.css';

export default function EventsPage() {
  useDocumentTitle('Events & Activities', eventsData.subtitle);
  const ev = eventsData.porikkalam;

  return (
    <div className="events-page">
      <section className="events-hero">
        <div className="container">
          <Reveal variant="fade-up">
            <h1 className="events-hero__title">{eventsData.heading}</h1>
            <p className="events-hero__subtitle">{eventsData.subtitle}</p>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <Reveal variant="scale-in">
            <article className="event-feature">
              <div className="event-feature__top">
                <div className="event-feature__body">
                  <span className="event-feature__status">{ev.statusLabel}</span>
                  <div>
                    <p className="event-feature__tamil">{ev.tamilTitle}</p>
                    <h2 className="event-feature__title">{ev.title}</h2>
                  </div>
                  <p className="event-feature__lead">{ev.lead}</p>

                  <div className="event-feature__meta">
                    <span>
                      <strong>Dates:</strong> {ev.dates}
                    </span>
                    <span>
                      <strong>Venue:</strong>{' '}
                      <a
                        href={ev.links.gct}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="event-feature__inline-link"
                      >
                        {ev.venue}
                      </a>
                    </span>
                    <span>
                      <strong>Organisers:</strong>{' '}
                      <a
                        href={ev.links.gct}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="event-feature__inline-link"
                      >
                        GCT
                      </a>{' '}
                      in association with{' '}
                      <a
                        href={ev.links.dckap}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="event-feature__inline-link"
                      >
                        DCKAP
                      </a>{' '}
                      Incubation Centre
                    </span>
                  </div>

                  <div className="event-links">
                    <Button
                      href={ev.links.officialSite}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="primary"
                      className="event-links__btn"
                    >
                      <span>Official PORIKKALAM ’26 Website</span>
                      <ArrowRightIcon size={16} />
                    </Button>
                    <Button
                      href={ev.links.recap}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="outline-inverse"
                      className="event-links__btn"
                    >
                      Read Event Recap
                    </Button>
                  </div>
                </div>

                <div className="event-feature__media">
                  <img
                    src={ev.heroImage}
                    alt={ev.heroAlt}
                    className="event-feature__img"
                    loading="lazy"
                  />
                </div>
              </div>

              <div className="event-stats">
                {ev.stats.map((stat) => (
                  <div key={stat.label} className="event-stat">
                    <div className="event-stat__value">{stat.value}</div>
                    <div className="event-stat__label">{stat.label}</div>
                  </div>
                ))}
              </div>
            </article>
          </Reveal>

          <div className="event-details">
            <Reveal variant="fade-up">
              <SectionHeading
                title="Event Highlights"
                description="Selected activities and showcases from the two-day edition."
              />
              <ul className="event-highlights">
                {ev.highlights.map((item) => (
                  <li key={item} className="event-highlight-item">
                    {item}
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal variant="fade-up" delay={80}>
              <SectionHeading
                title="Event Gallery"
                description="Official event photographs will replace these placeholder frames once supplied."
              />
              <div className="event-gallery">
                {ev.gallerySlots.map((slot) => (
                  <div key={slot.id} className="event-gallery__slot">
                    <strong>{slot.label}</strong>
                    <span>{slot.caption}</span>
                  </div>
                ))}
              </div>
            </Reveal>

            <Reveal variant="fade-up" delay={120}>
              <div className="cluster">
                <ExternalLink href={ev.links.officialSite}>
                  porikkalam.com
                </ExternalLink>
                <ExternalLink href={ev.links.recap}>
                  Event Recap
                </ExternalLink>
                <ExternalLink href={ev.links.gct}>
                  GCT Coimbatore
                </ExternalLink>
                <ExternalLink href={ev.links.dckap}>
                  DCKAP
                </ExternalLink>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
}
