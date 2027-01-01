import { useEffect, useState } from 'react';
import { Button } from '../ui/Button.jsx';
import { homeData } from '../../data/home.js';
import { siteConfig } from '../../data/siteConfig.js';
import { getPublicRowById, isSafeHttpUrl, upsertSingleton } from '../../lib/supabase.js';

const EMPTY_SETTINGS = {
  id: 'home',
  heading: `${homeData.headline} ${homeData.headlineAccent}`,
  description: homeData.announcement,
  application_status: 'open',
  opening_date: '',
  closing_deadline: homeData.deadline.value,
  registration_url: homeData.registrationUrl,
  cta_text: homeData.ctaLabel,
  cta_visible: true,
  site_title: siteConfig.siteName,
  seo_description: siteConfig.oneLineIntro,
  contact_email: siteConfig.contactInfo.email,
  contact_phone: siteConfig.contactInfo.phone,
  address: siteConfig.contactInfo.address,
  footer_text: '',
  hero_image_url: '',
  og_image_url: '',
  logo_url: '',
  social_links: { linkedin: '', instagram: '', x: '' },
};

function isValidOptionalHttpUrl(value) {
  const trimmed = String(value || '').trim();
  if (!trimmed) return true;
  return isSafeHttpUrl(trimmed);
}

export function SiteSettingsPanel({ token, onUnauthorized, onStatusMessage }) {
  const [form, setForm] = useState(EMPTY_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getPublicRowById('site_settings', 'home')
      .then((row) => {
        if (!active || !row) return;
        setForm({
          ...EMPTY_SETTINGS,
          ...row,
          cta_visible: Boolean(row.cta_visible),
          social_links: {
            linkedin: row.social_links?.linkedin || '',
            instagram: row.social_links?.instagram || '',
            x: row.social_links?.x || '',
          },
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const urlFields = [
      ['Application Form URL', form.registration_url],
      ['Hero Image URL', form.hero_image_url],
      ['Social Sharing (OG) Image URL', form.og_image_url],
      ['Logo URL', form.logo_url],
      ['LinkedIn URL', form.social_links?.linkedin],
      ['Instagram URL', form.social_links?.instagram],
      ['X URL', form.social_links?.x],
    ];

    for (const [label, val] of urlFields) {
      if (!isValidOptionalHttpUrl(val)) {
        setError(`${label} must start with http:// or https://`);
        return;
      }
    }

    setSaving(true);
    try {
      await upsertSingleton(
        'site_settings',
        {
          id: 'home',
          heading: (form.heading || '').trim(),
          description: (form.description || '').trim(),
          application_status: form.application_status || 'open',
          opening_date: (form.opening_date || '').trim(),
          closing_deadline: (form.closing_deadline || '').trim(),
          registration_url: (form.registration_url || '').trim(),
          cta_text: (form.cta_text || '').trim() || 'Submit Your Idea',
          cta_visible: Boolean(form.cta_visible),
          site_title: (form.site_title || '').trim(),
          seo_description: (form.seo_description || '').trim(),
          contact_email: (form.contact_email || '').trim(),
          contact_phone: (form.contact_phone || '').trim(),
          address: (form.address || '').trim(),
          footer_text: (form.footer_text || '').trim(),
          hero_image_url: (form.hero_image_url || '').trim(),
          og_image_url: (form.og_image_url || '').trim(),
          logo_url: (form.logo_url || '').trim(),
          social_links: {
            linkedin: (form.social_links?.linkedin || '').trim(),
            instagram: (form.social_links?.instagram || '').trim(),
            x: (form.social_links?.x || '').trim(),
          },
          updated_at: new Date().toISOString(),
        },
        token,
      );
      onStatusMessage?.('Site settings saved successfully.');
    } catch (err) {
      if (err?.status === 401) {
        onUnauthorized?.();
      } else {
        setError(err?.message || 'Failed to save site settings.');
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="admin-panel admin-panel--narrow">
      <h2 className="admin-panel__title">Site-Wide &amp; Home Announcement Settings</h2>
      {loading ? <p className="admin-muted">Loading current settings…</p> : null}
      {error ? (
        <div className="admin-alert admin-alert--error" role="alert">
          {error}
        </div>
      ) : null}

      <form className="admin-form" onSubmit={handleSubmit} noValidate>
        <h3 className="admin-section-label">Homepage Hero &amp; Cohort Announcement</h3>
        <label className="admin-field">
          <span>Main Hero Heading</span>
          <input
            type="text"
            value={form.heading}
            onChange={(e) => setForm({ ...form, heading: e.target.value })}
          />
        </label>
        <label className="admin-field">
          <span>Hero / Announcement Description</span>
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </label>
        <div className="admin-form__row">
          <label className="admin-field">
            <span>Application Status</span>
            <select
              value={form.application_status}
              onChange={(e) => setForm({ ...form, application_status: e.target.value })}
            >
              <option value="open">Open</option>
              <option value="upcoming">Upcoming</option>
              <option value="closed">Closed</option>
            </select>
          </label>
          <label className="admin-field">
            <span>Primary CTA Text</span>
            <input
              type="text"
              value={form.cta_text}
              onChange={(e) => setForm({ ...form, cta_text: e.target.value })}
            />
          </label>
        </div>
        <div className="admin-form__row">
          <label className="admin-field">
            <span>Opening Date (Optional)</span>
            <input
              type="text"
              placeholder="e.g., 1 January 2027"
              value={form.opening_date}
              onChange={(e) => setForm({ ...form, opening_date: e.target.value })}
            />
          </label>
          <label className="admin-field">
            <span>Closing Date / Deadline</span>
            <input
              type="text"
              placeholder="e.g., 31 January 2027."
              value={form.closing_deadline}
              onChange={(e) => setForm({ ...form, closing_deadline: e.target.value })}
            />
          </label>
        </div>
        <label className="admin-field">
          <span>Application Form URL</span>
          <input
            type="url"
            placeholder="https://forms.gle/..."
            value={form.registration_url}
            onChange={(e) => setForm({ ...form, registration_url: e.target.value })}
          />
        </label>
        <label className="admin-field">
          <span>Hero Image URL (Optional — copy from Media Library)</span>
          <input
            type="url"
            placeholder="https://..."
            value={form.hero_image_url}
            onChange={(e) => setForm({ ...form, hero_image_url: e.target.value })}
          />
        </label>
        <label className="admin-checkbox">
          <input
            type="checkbox"
            checked={Boolean(form.cta_visible)}
            onChange={(e) => setForm({ ...form, cta_visible: e.target.checked })}
          />
          <span>Show primary CTA button on Home page</span>
        </label>

        <h3 className="admin-section-label">Branding, SEO &amp; Contact</h3>
        <label className="admin-field">
          <span>Website Title</span>
          <input
            type="text"
            value={form.site_title}
            onChange={(e) => setForm({ ...form, site_title: e.target.value })}
          />
        </label>
        <label className="admin-field">
          <span>SEO Meta Description</span>
          <textarea
            rows={2}
            value={form.seo_description}
            onChange={(e) => setForm({ ...form, seo_description: e.target.value })}
          />
        </label>
        <div className="admin-form__row">
          <label className="admin-field">
            <span>Contact Email</span>
            <input
              type="email"
              value={form.contact_email}
              onChange={(e) => setForm({ ...form, contact_email: e.target.value })}
            />
          </label>
          <label className="admin-field">
            <span>Contact Phone</span>
            <input
              type="text"
              value={form.contact_phone}
              onChange={(e) => setForm({ ...form, contact_phone: e.target.value })}
            />
          </label>
        </div>
        <label className="admin-field">
          <span>Address</span>
          <input
            type="text"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
        </label>
        <label className="admin-field">
          <span>Footer Note (Optional)</span>
          <input
            type="text"
            value={form.footer_text}
            onChange={(e) => setForm({ ...form, footer_text: e.target.value })}
          />
        </label>

        <h3 className="admin-section-label">Media References &amp; Social Links</h3>
        <div className="admin-form__row">
          <label className="admin-field">
            <span>Logo URL (Optional)</span>
            <input
              type="url"
              placeholder="https://..."
              value={form.logo_url}
              onChange={(e) => setForm({ ...form, logo_url: e.target.value })}
            />
          </label>
          <label className="admin-field">
            <span>Default Social Sharing Image URL</span>
            <input
              type="url"
              placeholder="https://..."
              value={form.og_image_url}
              onChange={(e) => setForm({ ...form, og_image_url: e.target.value })}
            />
          </label>
        </div>
        <div className="admin-form__row">
          <label className="admin-field">
            <span>LinkedIn URL</span>
            <input
              type="url"
              placeholder="https://linkedin.com/..."
              value={form.social_links?.linkedin || ''}
              onChange={(e) =>
                setForm({ ...form, social_links: { ...form.social_links, linkedin: e.target.value } })
              }
            />
          </label>
          <label className="admin-field">
            <span>Instagram URL</span>
            <input
              type="url"
              placeholder="https://instagram.com/..."
              value={form.social_links?.instagram || ''}
              onChange={(e) =>
                setForm({ ...form, social_links: { ...form.social_links, instagram: e.target.value } })
              }
            />
          </label>
        </div>

        <div className="admin-form__actions">
          <Button type="submit" variant="primary" disabled={saving || loading}>
            {saving ? 'Saving…' : 'Save Site Settings'}
          </Button>
        </div>
      </form>
    </section>
  );
}
