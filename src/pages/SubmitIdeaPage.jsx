import { ArrowRightIcon, ExternalLinkIcon } from '../components/ui/Icons.jsx';
import { Reveal } from '../components/ui/Reveal.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import './SubmitIdeaPage.css';

const FORM_URL = 'https://forms.gle/Dv26ZHFkRysoJv2P9';

export default function SubmitIdeaPage() {
  useDocumentTitle(
    'Submit Your Idea',
    'Applications are now open for Cohort 2 of DCKAP Incubation Center at Government College of Technology (GCT), Coimbatore.',
  );

  return (
    <section className="idea-hero">
      <span className="idea-hero__orb idea-hero__orb--1" aria-hidden="true" />
      <span className="idea-hero__orb idea-hero__orb--2" aria-hidden="true" />

      <div className="container">
        <div className="idea-hero__grid">
          <div>
            <Reveal variant="fade-up">
              <span className="idea-hero__badge">Cohort 2 Applications Open</span>
              <h1 className="idea-hero__title">
                Have an idea? Ready to turn it into reality?
              </h1>
            </Reveal>

            <Reveal variant="fade-up" delay={90} className="idea-hero__copy">
              <p className="idea-hero__announcement">
                Applications are now open for Cohort 2 of DCKAP Incubation Center at
                Government College of Technology (GCT), Coimbatore!
              </p>
              <p>
                Have a problem you&apos;ve always wanted to solve? A product
                you&apos;ve dreamed of building? Or a research idea you believe
                could make a difference?
              </p>
              <p>
                Don&apos;t let it remain just an idea. Take it beyond the
                classroom, experiment, build, test and turn it into something
                real.
              </p>
              <p>
                Building on the momentum of our first cohort, DCKAP Incubation
                Center is now welcoming its next cohort of aspiring student
                innovators to turn ideas into action and create solutions that
                make a difference.
              </p>
              <p>
                Get access to mentorship, industry guidance, resources and
                support to take your ideas from concept to creation.
              </p>
            </Reveal>

            <Reveal variant="fade-up" delay={160}>
              <div className="idea-hero__meta">
                <div className="idea-hero__who">
                  <div className="idea-hero__who-label">Who can apply?</div>
                  <div className="idea-hero__who-value">UG / PG / PhD students</div>
                </div>
              </div>

              <p className="idea-hero__closing">
                From Ideas to Impactful Innovations.
              </p>

              <div className="idea-hero__cta-wrap">
                <a
                  href={FORM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="idea-hero__cta"
                >
                  <span>Apply for Cohort 2</span>
                  <ArrowRightIcon size={18} />
                  <ExternalLinkIcon size={14} />
                </a>
              </div>
            </Reveal>
          </div>

          <Reveal variant="scale-in" delay={120}>
            <div className="idea-hero__visual">
              <img
                src={`${import.meta.env.BASE_URL}intro/intro-scene-03.avif`}
                alt="Student innovators collaborating in a workspace"
                className="idea-hero__img"
              />
              <div className="idea-hero__visual-overlay" aria-hidden="true" />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
