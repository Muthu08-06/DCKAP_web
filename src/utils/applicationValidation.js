/*
 * Shared pure validation, status lifecycle, and filtering helpers
 * for Incubation Centre applications. Safe to use in both browser and Node tests.
 */

export const APPLICATION_STAGES = [
  'Idea',
  'Concept Validation',
  'Prototype',
  'MVP',
  'Early Revenue',
];

export const APPLICATION_STATUSES = [
  'new',
  'under_review',
  'shortlisted',
  'accepted',
  'rejected',
];

export const STATUS_LABELS = {
  new: 'New',
  under_review: 'Under Review',
  shortlisted: 'Shortlisted',
  accepted: 'Accepted',
  rejected: 'Rejected',
};

/*
 * Status lifecycle:
 *   new -> under_review | rejected
 *   under_review -> shortlisted | rejected | new
 *   shortlisted -> accepted | rejected | under_review
 *   accepted -> accepted (terminal, allows note edits)
 *   rejected -> under_review | rejected (allows reopening for reconsideration)
 */
export const ALLOWED_TRANSITIONS = {
  new: ['new', 'under_review', 'rejected'],
  under_review: ['under_review', 'shortlisted', 'rejected', 'new'],
  shortlisted: ['shortlisted', 'accepted', 'rejected', 'under_review'],
  accepted: ['accepted'],
  rejected: ['rejected', 'under_review'],
};

export function isValidStatusTransition(fromStatus, toStatus) {
  if (!APPLICATION_STATUSES.includes(fromStatus) || !APPLICATION_STATUSES.includes(toStatus)) {
    return false;
  }
  return ALLOWED_TRANSITIONS[fromStatus].includes(toStatus);
}

export function isValidOptionalHttpUrl(value) {
  const trimmed = String(value || '').trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function validateApplicationForm(raw = {}) {
  const data = {
    applicant_name: String(raw.applicant_name || '').trim(),
    email: String(raw.email || '').trim().toLowerCase(),
    phone: String(raw.phone || '').trim(),
    department: String(raw.department || '').trim(),
    year_of_study: String(raw.year_of_study || '').trim(),
    startup_name: String(raw.startup_name || '').trim(),
    stage: String(raw.stage || 'Idea').trim(),
    problem_statement: String(raw.problem_statement || '').trim(),
    proposed_solution: String(raw.proposed_solution || '').trim(),
    team_size: Number(raw.team_size ?? 1),
    deck_url: String(raw.deck_url || '').trim(),
    website_url: String(raw.website_url || '').trim(),
    company_website: String(raw.company_website || '').trim(), // honeypot
  };

  const errors = {};

  if (data.company_website) {
    errors._spam = 'Submission rejected.';
  }

  if (data.applicant_name.length < 2 || data.applicant_name.length > 120) {
    errors.applicant_name = 'Enter your full name (2–120 characters).';
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) || data.email.length > 180) {
    errors.email = 'Enter a valid email address.';
  }

  const phoneDigits = data.phone.replace(/\D/g, '');
  if (phoneDigits.length < 7 || phoneDigits.length > 15 || data.phone.length > 24) {
    errors.phone = 'Enter a valid phone number (7–15 digits).';
  }

  if (data.department.length > 120) {
    errors.department = 'Department must be 120 characters or fewer.';
  }

  if (data.year_of_study.length > 60) {
    errors.year_of_study = 'Year of study must be 60 characters or fewer.';
  }

  if (data.startup_name.length < 2 || data.startup_name.length > 140) {
    errors.startup_name = 'Enter a startup or project name (2–140 characters).';
  }

  if (!APPLICATION_STAGES.includes(data.stage)) {
    errors.stage = 'Select a valid venture stage.';
  }

  if (data.problem_statement.length < 20 || data.problem_statement.length > 2000) {
    errors.problem_statement = 'Describe the problem in 20–2,000 characters.';
  }

  if (data.proposed_solution.length < 20 || data.proposed_solution.length > 2000) {
    errors.proposed_solution = 'Describe your proposed solution in 20–2,000 characters.';
  }

  if (!Number.isInteger(data.team_size) || data.team_size < 1 || data.team_size > 10) {
    errors.team_size = 'Team size must be a whole number between 1 and 10.';
  }

  if (!isValidOptionalHttpUrl(data.deck_url)) {
    errors.deck_url = 'Pitch deck URL must start with http:// or https://';
  }

  if (!isValidOptionalHttpUrl(data.website_url)) {
    errors.website_url = 'Website / demo URL must start with http:// or https://';
  }

  return {
    valid: Object.keys(errors).length === 0,
    isSpam: Boolean(errors._spam),
    errors,
    sanitized: {
      applicant_name: data.applicant_name,
      email: data.email,
      phone: data.phone,
      department: data.department,
      year_of_study: data.year_of_study,
      startup_name: data.startup_name,
      stage: data.stage,
      problem_statement: data.problem_statement,
      proposed_solution: data.proposed_solution,
      team_size: data.team_size,
      deck_url: data.deck_url,
      website_url: data.website_url,
    },
  };
}

export function generateReferenceCode(date = new Date()) {
  const year = date.getUTCFullYear();
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `DCKAP-${year}-${suffix}`;
}

export function buildSubmissionKey(email, startupName, windowDate = new Date()) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const normalizedStartup = String(startupName || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const day = windowDate.toISOString().slice(0, 10);
  return `${day}:${normalizedEmail}:${normalizedStartup}`;
}

export function filterAndSortApplications(
  applications,
  { search = '', status = 'all', sortOrder = 'desc' } = {},
) {
  const q = String(search || '').trim().toLowerCase();
  const filtered = (Array.isArray(applications) ? applications : []).filter((app) => {
    if (status && status !== 'all' && app.status !== status) return false;
    if (!q) return true;
    const hay = [
      app.applicant_name,
      app.email,
      app.startup_name,
      app.reference_code,
      app.department,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return hay.includes(q);
  });

  return filtered.sort((a, b) => {
    const ta = new Date(a.created_at || 0).getTime();
    const tb = new Date(b.created_at || 0).getTime();
    return sortOrder === 'asc' ? ta - tb : tb - ta;
  });
}

export function paginateItems(items, page = 1, pageSize = 10) {
  const safeList = Array.isArray(items) ? items : [];
  const totalPages = Math.max(1, Math.ceil(safeList.length / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;
  return {
    items: safeList.slice(start, start + pageSize),
    page: safePage,
    totalPages,
    total: safeList.length,
  };
}
