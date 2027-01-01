/*
 * Active navigation:
 * - Home (#/)
 * - Startups & Innovations (#/startups)
 * - Incubation Process (#/process)
 * - Events & Activities (#/events)
 * Primary CTA: Submit Your Idea (Cohort 2 Registration Form)
 */
export const primaryNavigation = [
  { id: 'home', label: 'Home', to: '/' },
  { id: 'startups', label: 'Startups & Innovations', to: '/startups' },
  { id: 'process', label: 'Incubation Process', to: '/process' },
  { id: 'events', label: 'Events & Activities', to: '/events' },
  { id: 'apply', label: 'Apply', to: '/apply' },
];

export const primaryCta = {
  label: 'Submit Your Idea',
  href: 'https://forms.gle/Dv26ZHFkRysoJv2P9',
};

export const footerNavigation = [
  {
    heading: 'Explore',
    links: [
      { label: 'Home', to: '/' },
      { label: 'Startups & Innovations', to: '/startups' },
      { label: 'Incubation Process', to: '/process' },
      { label: 'Events & Activities', to: '/events' },
      { label: 'Apply', to: '/apply' },
    ],
  },
];

export const socialLinks = [
  {
    id: 'linkedin',
    label: 'LinkedIn',
    href: null,
    status: 'pending-verification',
    sourceNote: 'Add verified official DCKAP Incubation Centre LinkedIn URL.',
  },
  {
    id: 'instagram',
    label: 'Instagram',
    href: null,
    status: 'pending-verification',
    sourceNote: 'Add verified official Instagram URL.',
  },
  {
    id: 'x',
    label: 'X (Twitter)',
    href: null,
    status: 'pending-verification',
    sourceNote: 'Add verified official X/Twitter URL if active.',
  },
];
