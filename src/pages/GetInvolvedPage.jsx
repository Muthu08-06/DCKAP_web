import { useSearchParams } from 'react-router';
import { Button } from '../components/ui/Button.jsx';
import { ArrowRightIcon } from '../components/ui/Icons.jsx';
import { Reveal } from '../components/ui/Reveal.jsx';
import { SectionHeading } from '../components/ui/SectionHeading.jsx';
import { getInvolvedData } from '../data/getInvolved.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { useForm } from '../hooks/useForm.js';
import { validateEnquiryForm } from '../utils/validators.js';
import './GetInvolvedPage.css';

export default function GetInvolvedPage() {
  useDocumentTitle('Get Involved', getInvolvedData.hero.subtitle);
  const [searchParams] = useSearchParams();
  const trackParam = searchParams.get('track');

  const initialInterest =
    getInvolvedData.pathways.find((p) => p.id === trackParam)?.title ||
    getInvolvedData.pathways[0].title;

  const form = useForm({
    initialValues: {
      name: '',
      organization: '',
      email: '',
      phone: '',
      interest: initialInterest,
      message: '',
    },
    validate: (vals) => validateEnquiryForm(vals, { requireOrganization: true }),
  });

  function selectPathway(title) {
    form.setFieldValue('interest', title);
    const el = document.getElementById('collaboration-enquiry');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <div className="inv-page">
      {/* 1. Hero */}
      <section className="inv-hero">
        <img
          src={getInvolvedData.hero.image}
          alt={getInvolvedData.hero.imageAlt}
          className="inv-hero__img"
        />
        <div className="inv-hero__scrim" aria-hidden="true" />
        <div className="container">
          <div className="inv-hero__inner">
            <div className="inv-hero__words" aria-hidden="true">
              {getInvolvedData.hero.words.map((word, idx) => (
                <span
                  key={word}
                  className="inv-hero__word"
                  style={{ '--w-i': idx }}
                >
                  {word}
                </span>
              ))}
            </div>
            <h1 className="inv-hero__title">{getInvolvedData.hero.title}</h1>
            <p className="inv-hero__subtitle">{getInvolvedData.hero.subtitle}</p>
            <div className="inv-hero__actions">
              <Button
                href="#ways-to-collaborate"
                variant="primary"
                className="inv-hero__btn"
              >
                Explore Collaboration Opportunities
              </Button>
              <Button
                href="#collaboration-enquiry"
                variant="outline-inverse"
                className="inv-hero__btn"
              >
                Start a Conversation
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Ways to Collaborate — asymmetric 7-card grid with staggered background steps */}
      <section id="ways-to-collaborate" className="section inv-collab-section">
        <div className="inv-steps-bg" aria-hidden="true">
          <span className="inv-step-rect inv-step-rect--1" />
          <span className="inv-step-rect inv-step-rect--2" />
          <span className="inv-step-rect inv-step-rect--3" />
          <span className="inv-float-dot inv-float-dot--1" />
          <span className="inv-float-dot inv-float-dot--2" />
        </div>

        <div className="container inv-collab-inner">
          <Reveal variant="fade-up">
            <h2 className="inv-collab-heading">WAYS TO COLLABORATE</h2>
          </Reveal>

          <div className="inv-grid">
            {getInvolvedData.pathways.map((item, idx) => {
              const selected = form.values.interest === item.title;
              return (
                <Reveal
                  key={item.id}
                  variant="fade-up"
                  delay={idx * 55}
                  className={item.span === 'wide' ? 'inv-card--wide' : ''}
                >
                  <button
                    type="button"
                    className={`inv-card ${selected ? 'inv-card--selected' : ''}`.trim()}
                    onClick={() => selectPathway(item.title)}
                  >
                    <span className="inv-card__icon" aria-hidden="true">
                      {item.icon}
                    </span>
                    <h3 className="inv-card__title">{item.title}</h3>
                    <p className="inv-card__short">{item.shortDesc}</p>
                    <p className="inv-card__detail">{item.detail}</p>
                    <span className="inv-card__cta">
                      <span>Express interest</span>
                      <span className="inv-card__arrow" aria-hidden="true">
                        <ArrowRightIcon size={14} />
                      </span>
                    </span>
                  </button>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Existing Partners & Supporters (verified-only notice) */}
      <section className="section inv-partners">
        <div className="container">
          <SectionHeading
            title="Partners & Supporters"
            description="Verified organizations and individual contributors supporting the ecosystem."
          />
          <p className="inv-partners__box">{getInvolvedData.partnersNotice}</p>
        </div>
      </section>

      {/* 4. Collaboration Enquiry Form (Demo Submission Only) */}
      <section id="collaboration-enquiry" className="section">
        <div className="container">
          <SectionHeading
            title="Collaboration Enquiry"
            description="Share your background and area of interest."
          />

          <div className="enquiry-card">
            {form.isSubmitted ? (
              <div className="enquiry-success" role="status">
                <h3>Demo Submission Recorded Locally in Preview</h3>
                <p>
                  Thank you for trying the enquiry flow for{' '}
                  <strong>{form.values.interest}</strong>. This is a demonstration
                  state only — nothing was sent to DCKAP.
                </p>
                <div>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => form.resetForm({ interest: form.values.interest })}
                  >
                    Reset Form
                  </Button>
                </div>
              </div>
            ) : (
              <form
                className="enquiry-form enquiry-form--2col"
                onSubmit={form.handleSubmit}
                noValidate
              >
                <div className="enquiry-field">
                  <label htmlFor="inv-name" className="enquiry-label">
                    Name *
                  </label>
                  <input
                    id="inv-name"
                    name="name"
                    type="text"
                    className="enquiry-input"
                    value={form.values.name}
                    onChange={form.handleChange}
                    aria-invalid={Boolean(form.errors.name)}
                    required
                  />
                  {form.errors.name ? (
                    <span className="enquiry-error">{form.errors.name}</span>
                  ) : null}
                </div>

                <div className="enquiry-field">
                  <label htmlFor="inv-org" className="enquiry-label">
                    Organization *
                  </label>
                  <input
                    id="inv-org"
                    name="organization"
                    type="text"
                    className="enquiry-input"
                    value={form.values.organization}
                    onChange={form.handleChange}
                    aria-invalid={Boolean(form.errors.organization)}
                    required
                  />
                  {form.errors.organization ? (
                    <span className="enquiry-error">{form.errors.organization}</span>
                  ) : null}
                </div>

                <div className="enquiry-field">
                  <label htmlFor="inv-email" className="enquiry-label">
                    Email *
                  </label>
                  <input
                    id="inv-email"
                    name="email"
                    type="email"
                    className="enquiry-input"
                    value={form.values.email}
                    onChange={form.handleChange}
                    aria-invalid={Boolean(form.errors.email)}
                    required
                  />
                  {form.errors.email ? (
                    <span className="enquiry-error">{form.errors.email}</span>
                  ) : null}
                </div>

                <div className="enquiry-field">
                  <label htmlFor="inv-phone" className="enquiry-label">
                    Contact Number (Optional)
                  </label>
                  <input
                    id="inv-phone"
                    name="phone"
                    type="tel"
                    className="enquiry-input"
                    value={form.values.phone}
                    onChange={form.handleChange}
                    aria-invalid={Boolean(form.errors.phone)}
                  />
                  {form.errors.phone ? (
                    <span className="enquiry-error">{form.errors.phone}</span>
                  ) : null}
                </div>

                <div className="enquiry-field enquiry-field--full">
                  <label htmlFor="inv-interest" className="enquiry-label">
                    Area of Interest
                  </label>
                  <select
                    id="inv-interest"
                    name="interest"
                    className="enquiry-select"
                    value={form.values.interest}
                    onChange={form.handleChange}
                  >
                    {getInvolvedData.pathways.map((p) => (
                      <option key={p.id} value={p.title}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="enquiry-field enquiry-field--full">
                  <label htmlFor="inv-message" className="enquiry-label">
                    Message *
                  </label>
                  <textarea
                    id="inv-message"
                    name="message"
                    rows={4}
                    className="enquiry-textarea"
                    value={form.values.message}
                    onChange={form.handleChange}
                    aria-invalid={Boolean(form.errors.message)}
                    required
                  />
                  {form.errors.message ? (
                    <span className="enquiry-error">{form.errors.message}</span>
                  ) : null}
                </div>

                <div className="enquiry-field--full">
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={form.isSubmitting}
                  >
                    {form.isSubmitting ? 'Simulating…' : 'Preview Enquiry Submission'}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
