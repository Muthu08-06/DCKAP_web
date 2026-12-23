import { Button } from '../components/ui/Button.jsx';
import { ExternalLink } from '../components/ui/ExternalLink.jsx';
import { Reveal } from '../components/ui/Reveal.jsx';
import { SectionHeading } from '../components/ui/SectionHeading.jsx';
import { contactData } from '../data/contact.js';
import { socialLinks } from '../data/navigation.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { useForm } from '../hooks/useForm.js';
import { validateEnquiryForm } from '../utils/validators.js';
import './GetInvolvedPage.css';
import './ContactPage.css';

export default function ContactPage() {
  useDocumentTitle('Contact Us', contactData.hero.subtitle);
  const verifiedSocials = socialLinks.filter((item) => Boolean(item.href));

  const form = useForm({
    initialValues: {
      name: '',
      email: '',
      phone: '',
      subject: '',
      message: '',
    },
    validate: (vals) => validateEnquiryForm(vals, { requireSubject: true }),
  });

  return (
    <div className="contact-page">
      {/* 1. Hero with subtle curved lines & moving connection points */}
      <section className="contact-hero">
        <svg className="contact-hero__svg" viewBox="0 0 1200 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <path d="M -40 280 C 260 110, 560 320, 880 150 C 1020 75, 1140 120, 1240 60" fill="none" stroke="#F28C28" strokeWidth="1.8" strokeDasharray="6 10" />
          <path d="M -20 120 C 320 260, 620 40, 980 230 C 1080 280, 1160 260, 1240 210" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="1.4" />
          <circle className="contact-hero__node" cx="260" cy="195" r="5" fill="#F28C28" />
          <circle className="contact-hero__node" cx="620" cy="145" r="4" fill="#FFFFFF" style={{ animationDelay: '0.8s' }} />
          <circle className="contact-hero__node" cx="880" cy="150" r="5" fill="#F28C28" style={{ animationDelay: '1.4s' }} />
        </svg>

        <div className="container">
          <div className="contact-hero__inner">
            <Reveal variant="fade-up">
              <h1 className="contact-hero__title">{contactData.hero.title}</h1>
              <p className="contact-hero__subtitle">{contactData.hero.subtitle}</p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 2. Verified/Placeholder Contact Information */}
      <section className="section">
        <div className="container">
          <div className="contact-cards">
            {contactData.cards.map((card, idx) => (
              <Reveal key={card.id} variant="fade-up" delay={idx * 70}>
                <article className="contact-card">
                  <span className="contact-card__label">{card.label}</span>
                  <p className="contact-card__value">{card.value}</p>
                  <p className="contact-card__note">{card.note}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Contact Form + Location Map Placeholder */}
      <section className="section section--subtle">
        <div className="container">
          <div className="contact-grid">
            <div>
              <SectionHeading
                title="Send a Message"
                description="Use the form below to test the contact workflow."
              />

              <div className="enquiry-card">
                <aside className="enquiry-notice">
                  <strong>Demo form notice:</strong> This form is a simulated
                  demonstration only. Messages are not stored, transmitted, or
                  delivered to DCKAP.
                </aside>

                {form.isSubmitted ? (
                  <div className="enquiry-success" role="status">
                    <h3>Demo Message Preview Complete</h3>
                    <p>
                      Thank you for testing the contact form. Because no backend
                      is connected, no message was delivered to DCKAP.
                    </p>
                    <div>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => form.resetForm()}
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
                      <label htmlFor="c-name" className="enquiry-label">
                        Name *
                      </label>
                      <input
                        id="c-name"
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
                      <label htmlFor="c-email" className="enquiry-label">
                        Email *
                      </label>
                      <input
                        id="c-email"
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
                      <label htmlFor="c-phone" className="enquiry-label">
                        Phone Number (Optional)
                      </label>
                      <input
                        id="c-phone"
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

                    <div className="enquiry-field">
                      <label htmlFor="c-subject" className="enquiry-label">
                        Subject *
                      </label>
                      <input
                        id="c-subject"
                        name="subject"
                        type="text"
                        className="enquiry-input"
                        value={form.values.subject}
                        onChange={form.handleChange}
                        aria-invalid={Boolean(form.errors.subject)}
                        required
                      />
                      {form.errors.subject ? (
                        <span className="enquiry-error">{form.errors.subject}</span>
                      ) : null}
                    </div>

                    <div className="enquiry-field enquiry-field--full">
                      <label htmlFor="c-message" className="enquiry-label">
                        Message *
                      </label>
                      <textarea
                        id="c-message"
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
                        {form.isSubmitting ? 'Simulating…' : 'Preview Contact Submission'}
                      </Button>
                    </div>
                  </form>
                )}
              </div>
            </div>

            <div className="stack stack--lg">
              <SectionHeading
                title="Location"
                description="Official location confirmation pending."
              />
              <div className="contact-map-box">
                <strong>Map Location Pending Confirmation</strong>
                <p>{contactData.map.placeholderText}</p>
              </div>

              {verifiedSocials.length > 0 ? (
                <div className="stack">
                  <h3>Official Social Media</h3>
                  <div className="cluster">
                    {verifiedSocials.map((item) => (
                      <ExternalLink key={item.id} href={item.href}>
                        {item.label}
                      </ExternalLink>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
