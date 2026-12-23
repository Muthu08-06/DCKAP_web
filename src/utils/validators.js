export function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').trim());
}

export function isValidPhone(value) {
  const digits = String(value || '').replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

export function validateEnquiryForm(values, { requireOrganization = false, requireSubject = false } = {}) {
  const errors = {};

  if (!values.name?.trim()) {
    errors.name = 'Please enter your full name.';
  }

  if (requireOrganization && !values.organization?.trim()) {
    errors.organization = 'Please enter your organization or affiliation.';
  }

  if (!values.email?.trim()) {
    errors.email = 'Please enter your email address.';
  } else if (!isValidEmail(values.email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (values.phone?.trim() && !isValidPhone(values.phone)) {
    errors.phone = 'Please enter a valid phone number (10–15 digits).';
  }

  if (requireSubject && !values.subject?.trim()) {
    errors.subject = 'Please enter a subject.';
  }

  if (!values.message?.trim() || values.message.trim().length < 10) {
    errors.message = 'Please enter a short message (at least 10 characters).';
  }

  return errors;
}
