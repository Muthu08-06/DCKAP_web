// Deterministic Supabase REST/Auth/Storage route mocking for Playwright E2E tests.
// Never touches live Supabase or real applicant data.

export const MOCK_PROJECTS = [
  {
    id: 'proj-1',
    title: 'Smart Play Bank AI',
    short_desc: 'Learn personal finance through interactive gameplay simulations.',
    problem: 'Students lack hands-on financial literacy tools.',
    category: 'FinTech',
    featured: true,
    images: ['/DCKAP_web/media/GCT_image.jpg'],
    team_members: [{ name: 'Asha K', linkedin_url: 'https://www.linkedin.com/in/asha-example' }],
    media: [],
    published: true,
    created_at: '2027-01-02T10:00:00Z',
    updated_at: '2027-01-02T10:00:00Z',
  },
  {
    id: 'proj-draft',
    title: 'Secret Draft Project',
    short_desc: 'Should never appear on public pages.',
    problem: 'Confidential draft.',
    category: 'AI',
    featured: false,
    images: [],
    team_members: [],
    media: [],
    published: false,
    created_at: '2027-01-03T10:00:00Z',
    updated_at: '2027-01-03T10:00:00Z',
  },
];

export const MOCK_EVENTS = [
  {
    id: 'ev-1',
    title: 'PORIKKALAM ’26 — An Arena for Engineers',
    tamil_title: 'பொறிக்களம்',
    status_label: 'Past Event Archive',
    short_desc: 'Two days of engineering, innovation, and collaboration at GCT.',
    date: '25–26 September 2026',
    location: 'Government College of Technology, Coimbatore',
    organisers: 'GCT in association with DCKAP Incubation Centre',
    official_url: 'https://www.porikkalam.com/',
    recap_url: '',
    images: [{ url: '/DCKAP_web/media/GCT_image.jpg', type: 'image' }],
    stats: [{ value: '600+', label: 'Participants' }],
    published: true,
    created_at: '2026-09-26T10:00:00Z',
    updated_at: '2026-09-26T10:00:00Z',
  },
];

export const MOCK_ACTIVITIES = [
  {
    id: 'act-1',
    title: 'Chennai Pitching Visit',
    date: '12 October 2026',
    location: 'Chennai',
    short_desc: 'Student founders pitched early prototypes to mentors.',
    details: 'Included feedback sessions on market validation.',
    images: [{ url: '/DCKAP_web/media/GCT_image.jpg', type: 'image' }],
    published: true,
    created_at: '2026-10-12T10:00:00Z',
    updated_at: '2026-10-12T10:00:00Z',
  },
];

export const MOCK_APPLICATIONS = [
  {
    id: 'app-1',
    reference_code: 'DCKAP-2027-ABC123',
    applicant_name: 'Priya Raman',
    email: 'priya@gct.ac.in',
    phone: '9876543210',
    department: 'CSE',
    year_of_study: 'III Year',
    startup_name: 'GridSense AI',
    stage: 'Prototype',
    team_size: 3,
    problem_statement: 'Small factories lose energy from undetected machine inefficiencies.',
    proposed_solution: 'Low-cost IoT sensors with real-time anomaly alerts.',
    deck_url: 'https://example.com/deck.pdf',
    website_url: 'https://gridsense.example.com',
    status: 'new',
    admin_notes: '',
    created_at: '2027-01-04T09:00:00Z',
    updated_at: '2027-01-04T09:00:00Z',
  },
];

export const MOCK_SETTINGS = {
  id: 'home',
  heading: 'Have an Idea? Start Building It.',
  description: 'DCKAP Incubation Center at GCT, Coimbatore invites applications for Cohort 2.',
  application_status: 'open',
  opening_date: '',
  closing_deadline: '31 January 2027.',
  registration_url: 'https://forms.gle/Dv26ZHFkRysoJv2P9',
  cta_text: 'Submit Your Idea',
  cta_visible: true,
  site_title: 'DCKAP Incubation Centre | GCT Coimbatore',
  seo_description: 'Supporting student innovators and startups at GCT Coimbatore.',
  contact_email: 'gct@dckap.com',
  contact_phone: '7200726364',
  address: 'DCKAP Incubation Center, PJ 308, Platinum Jubilee Building, GCT Campus.',
};

export async function mockSupabase(page, options = {}) {
  const {
    isAdmin = true,
    submitStatus = 201,
    submitBody = {
      ok: true,
      reference_code: 'DCKAP-2027-TEST99',
      email_status: 'skipped_unconfigured',
      admin_email_status: 'skipped_unconfigured',
    },
    notifyEmailStatus = 'skipped_unconfigured',
  } = options;

  await page.route('https://mock-project.supabase.co/**', async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const path = url.pathname;
    const method = req.method();

    if (method === 'OPTIONS') {
      return route.fulfill({ status: 204, body: '' });
    }

    if (path.startsWith('/auth/v1/token')) {
      const expiresAt = Math.floor(Date.now() / 1000) + 3600;
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          access_token: 'mock-access-token',
          refresh_token: 'mock-refresh-token',
          expires_at: expiresAt,
          user: { id: 'mock-user-1', email: 'admin@dckap.com' },
        }),
      });
    }

    if (path.startsWith('/auth/v1/logout')) {
      return route.fulfill({ status: 204, body: '' });
    }

    if (path === '/rest/v1/rpc/is_admin') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(isAdmin),
      });
    }

    if (path === '/functions/v1/submit-application') {
      return route.fulfill({
        status: submitStatus,
        contentType: 'application/json',
        body: JSON.stringify(submitBody),
      });
    }

    if (path === '/functions/v1/notify-status-update') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ok: notifyEmailStatus === 'sent', email_status: notifyEmailStatus }),
      });
    }

    if (path === '/rest/v1/site_settings') {
      if (method === 'POST' || method === 'PATCH') {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify([MOCK_SETTINGS]),
        });
      }
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([MOCK_SETTINGS]),
      });
    }

    if (path === '/rest/v1/projects') {
      if (method === 'PATCH' || method === 'POST') {
        const body = req.postDataJSON();
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify([{ ...MOCK_PROJECTS[0], ...body }]),
        });
      }
      if (method === 'DELETE') {
        return route.fulfill({ status: 204, body: '' });
      }
      const onlyPublished = url.searchParams.get('published') === 'eq.true';
      const rows = onlyPublished ? MOCK_PROJECTS.filter((p) => p.published) : MOCK_PROJECTS;
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(rows),
      });
    }

    if (path === '/rest/v1/events') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(MOCK_EVENTS),
      });
    }

    if (path === '/rest/v1/activities') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(MOCK_ACTIVITIES),
      });
    }

    if (path === '/rest/v1/applications') {
      if (method === 'PATCH') {
        const body = req.postDataJSON();
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify([{ ...MOCK_APPLICATIONS[0], ...body }]),
        });
      }
      if (method === 'DELETE') {
        return route.fulfill({ status: 204, body: '' });
      }
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(MOCK_APPLICATIONS),
      });
    }

    if (path === '/rest/v1/site_media') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([]),
      });
    }

    return route.fulfill({ status: 404, contentType: 'application/json', body: '{}' });
  });
}
