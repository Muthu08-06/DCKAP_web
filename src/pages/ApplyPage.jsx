import { useState } from 'react';
import { Button } from '../components/ui/Button.jsx';
import { ArrowRightIcon } from '../components/ui/Icons.jsx';
import { Reveal } from '../components/ui/Reveal.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { isSupabaseConfigured, submitApplication } from '../lib/supabase.js';
import {
  APPLICATION_STAGES,
  validateApplicationForm,
} from '../utils/applicationValidation.js';
import './ApplyPage.css';

const INITIAL_FORM = {
  applicant_name: '',
  email: '',
  phone: '',
  department: '',
  year_of_study: '',
  startup_name: '',
  stage: 'Idea',
  team_size: 1,
  problem_statement: '',
  proposed_solution: '',
  deck_url: '',
  website_url: '',
  company_website: '', // honeypot anti-spam field
};

export default function ApplyPage() {
  useDocumentTitle(
    'Apply for Incubation',
    'Submit your startup or innovation idea to DCKAP Incubation Centre at GCT Coimbatore.',
  );

  const [form, setForm] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === 'team_size' ? Number(value) : value,
    }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;

    setSubmitError('');
    const check = validateApplicationForm(form);
    if (!check.valid) {
      setFieldErrors(check.errors);
      setSubmitError(
        check.isSpam
          ? 'Your submission could not be processed.'
          : 'Please fix the highlighted fields before submitting.',
      );
      return;
    }

    if (!isSupabaseConfigured) {
      setSubmitError(
        'Applications are temporarily unavailable while the backend service is being configured. Please try again later.',
      );
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      const response = await submitApplication({
        ...check.sanitized,
        company_website: form.company_website,
      });
      setResult(response);
      setForm(INITIAL_FORM);
    } catch (err) {
      setSubmitError(
        err?.message || 'We could not submit your application right now. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="apply-page">
      <section className="apply-hero">
        <div className="container">
          <Reveal variant="fade-up">
            <span className="apply-hero__eyebrow">Cohort Application</span>
            <h1 className="apply-hero__title page-heading-flow">Apply for Incubation</h1>
            <p className="apply-hero__subtitle">
              Share your problem statement, proposed solution, and team details with the DCKAP
              Incubation Centre at GCT, Coimbatore.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container container--narrow">
          {result ? (
            <div className="apply-success" role="status" aria-live="polite">
              <span className="apply-success__badge">Application Saved</span>
              <h2>Thank you for applying!</h2>
              <p>
                Your application has been recorded securely. Please save your reference code for
                future communication.
              </p>
              <div className="apply-success__ref">
                <span>Reference Code</span>
                <strong>{result.reference_code}</strong>
              </div>
              <p className="apply-success__email-note">
                {result.email_status === 'sent'
                  ? 'A confirmation email has been sent to your email address.'
                  : 'Your application is saved. Automated confirmation email delivery is not configured yet, so please keep the reference code above.'}
              </p>
              <div className="apply-success__actions">
                <Button to="/" variant="primary">
                  Back to Home
                </Button>
                <Button type="button" variant="outline" onClick={() => setResult(null)}>
                  Submit Another Application
                </Button>
              </div>
            </div>
          ) : (
            <form className="apply-card" onSubmit={handleSubmit} noValidate>
              {submitError ? (
                <div className="apply-alert apply-alert--error" role="alert">
                  {submitError}
                </div>
              ) : null}

              {/* Honeypot field hidden from humans and screen readers */}
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="company_website">Company website</label>
                <input
                  id="company_website"
                  type="text"
                  name="company_website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.company_website}
                  onChange={handleChange}
                />
              </div>

              <fieldset className="apply-fieldset">
                <legend className="apply-legend">1. Applicant Details</legend>
                <div className="apply-row">
                  <label className="apply-field">
                    <span>Full Name *</span>
                    <input
                      type="text"
                      name="applicant_name"
                      required
                      maxLength={120}
                      autoComplete="name"
                      value={form.applicant_name}
                      onChange={handleChange}
                      aria-invalid={Boolean(fieldErrors.applicant_name)}
                      aria-describedby={fieldErrors.applicant_name ? 'err-applicant_name' : undefined}
                      placeholder="Your full name"
                    />
                    {fieldErrors.applicant_name ? (
                      <span id="err-applicant_name" className="apply-error" role="alert">{fieldErrors.applicant_name}</span>
                    ) : null}
                  </label>

                  <label className="apply-field">
                    <span>Email Address *</span>
                    <input
                      type="email"
                      name="email"
                      required
                      maxLength={180}
                      autoComplete="email"
                      value={form.email}
                      onChange={handleChange}
                      aria-invalid={Boolean(fieldErrors.email)}
                      aria-describedby={fieldErrors.email ? 'err-email' : undefined}
                      placeholder="you@gct.ac.in"
                    />
                    {fieldErrors.email ? (
                      <span id="err-email" className="apply-error" role="alert">{fieldErrors.email}</span>
                    ) : null}
                  </label>
                </div>

                <div className="apply-row apply-row--3">
                  <label className="apply-field">
                    <span>Phone Number *</span>
                    <input
                      type="tel"
                      name="phone"
                      required
                      maxLength={24}
                      autoComplete="tel"
                      value={form.phone}
                      onChange={handleChange}
                      aria-invalid={Boolean(fieldErrors.phone)}
                      aria-describedby={fieldErrors.phone ? 'err-phone' : undefined}
                      placeholder="+91 98765 43210"
                    />
                    {fieldErrors.phone ? (
                      <span id="err-phone" className="apply-error" role="alert">{fieldErrors.phone}</span>
                    ) : null}
                  </label>

                  <label className="apply-field">
                    <span>Department (Optional)</span>
                    <input
                      type="text"
                      name="department"
                      maxLength={120}
                      value={form.department}
                      onChange={handleChange}
                      placeholder="e.g., CSE, ECE, Mech"
                    />
                  </label>

                  <label className="apply-field">
                    <span>Year / Programme (Optional)</span>
                    <input
                      type="text"
                      name="year_of_study"
                      maxLength={60}
                      value={form.year_of_study}
                      onChange={handleChange}
                      placeholder="e.g., III Year B.E., M.E., PhD"
                    />
                  </label>
                </div>
              </fieldset>

              <fieldset className="apply-fieldset">
                <legend className="apply-legend">2. Startup / Project Details</legend>
                <div className="apply-row">
                  <label className="apply-field">
                    <span>Startup / Project Name *</span>
                    <input
                      type="text"
                      name="startup_name"
                      required
                      maxLength={140}
                      value={form.startup_name}
                      onChange={handleChange}
                      aria-invalid={Boolean(fieldErrors.startup_name)}
                      placeholder="Name of your startup or project"
                    />
                    {fieldErrors.startup_name ? (
                      <span className="apply-error">{fieldErrors.startup_name}</span>
                    ) : null}
                  </label>

                  <div className="apply-row">
                    <label className="apply-field">
                      <span>Current Stage *</span>
                      <select name="stage" value={form.stage} onChange={handleChange}>
                        {APPLICATION_STAGES.map((stage) => (
                          <option key={stage} value={stage}>
                            {stage}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="apply-field">
                      <span>Team Size *</span>
                      <input
                        type="number"
                        name="team_size"
                        min={1}
                        max={10}
                        required
                        value={form.team_size}
                        onChange={handleChange}
                        aria-invalid={Boolean(fieldErrors.team_size)}
                      />
                      {fieldErrors.team_size ? (
                        <span className="apply-error">{fieldErrors.team_size}</span>
                      ) : null}
                    </label>
                  </div>
                </div>

                <label className="apply-field">
                  <span>
                    Problem Statement * <small>({form.problem_statement.length}/2000)</small>
                  </span>
                  <textarea
                    name="problem_statement"
                    rows={4}
                    required
                    maxLength={2000}
                    value={form.problem_statement}
                    onChange={handleChange}
                    aria-invalid={Boolean(fieldErrors.problem_statement)}
                    aria-describedby={fieldErrors.problem_statement ? 'err-problem_statement' : undefined}
                    placeholder="What real-world problem are you solving, and who experiences it?"
                  />
                  {fieldErrors.problem_statement ? (
                    <span id="err-problem_statement" className="apply-error" role="alert">{fieldErrors.problem_statement}</span>
                  ) : null}
                </label>

                <label className="apply-field">
                  <span>
                    Proposed Solution * <small>({form.proposed_solution.length}/2000)</small>
                  </span>
                  <textarea
                    name="proposed_solution"
                    rows={4}
                    required
                    maxLength={2000}
                    value={form.proposed_solution}
                    onChange={handleChange}
                    aria-invalid={Boolean(fieldErrors.proposed_solution)}
                    aria-describedby={fieldErrors.proposed_solution ? 'err-proposed_solution' : undefined}
                    placeholder="How does your product, prototype, or research address this problem?"
                  />
                  {fieldErrors.proposed_solution ? (
                    <span id="err-proposed_solution" className="apply-error" role="alert">{fieldErrors.proposed_solution}</span>
                  ) : null}
                </label>
              </fieldset>

              <fieldset className="apply-fieldset">
                <legend className="apply-legend">3. Supporting Links (Optional)</legend>
                <div className="apply-row">
                  <label className="apply-field">
                    <span>Pitch Deck URL</span>
                    <input
                      type="url"
                      name="deck_url"
                      value={form.deck_url}
                      onChange={handleChange}
                      aria-invalid={Boolean(fieldErrors.deck_url)}
                      placeholder="https://..."
                    />
                    {fieldErrors.deck_url ? (
                      <span className="apply-error">{fieldErrors.deck_url}</span>
                    ) : null}
                  </label>

                  <label className="apply-field">
                    <span>Website / Demo / GitHub URL</span>
                    <input
                      type="url"
                      name="website_url"
                      value={form.website_url}
                      onChange={handleChange}
                      aria-invalid={Boolean(fieldErrors.website_url)}
                      placeholder="https://..."
                    />
                    {fieldErrors.website_url ? (
                      <span className="apply-error">{fieldErrors.website_url}</span>
                    ) : null}
                  </label>
                </div>
              </fieldset>

              <p className="apply-privacy">
                Your submission is stored privately and visible only to authorized DCKAP Incubation
                Centre administrators for evaluation purposes.
              </p>

              <div className="apply-actions">
                <Button type="submit" variant="primary" size="lg" disabled={submitting}>
                  <span>{submitting ? 'Submitting…' : 'Submit Application'}</span>
                  <ArrowRightIcon size={16} />
                </Button>
              </div>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
