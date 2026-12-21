/*
 * Single source of truth for header, mobile drawer, and footer navigation.
 * Five top-level items: Home, Explore (dropdown), Startups, Events, Connect (dropdown)
 * plus the persistent Submit Your Idea CTA.
 */
export const primaryNavigation = [
  {
    id: 'home',
    label: 'Home',
    to: '/',
    type: 'link',
  },
  {
    id: 'explore',
    label: 'Explore',
    type: 'group',
    items: [
      { label: 'About Us', to: '/about', description: 'Mission, history, and leadership' },
      { label: 'Our Ecosystem', to: '/ecosystem', description: 'Infrastructure and mentors' },
      { label: 'Incubation Process', to: '/process', description: 'Stages, support, and FAQs' },
    ],
  },
  {
    id: 'startups',
    label: 'Startups',
    to: '/startups',
    type: 'link',
  },
  {
    id: 'events',
    label: 'Events',
    to: '/events',
    type: 'link',
  },
  {
    id: 'connect',
    label: 'Connect',
    type: 'group',
    items: [
      { label: 'Get Involved', to: '/get-involved', description: 'Mentor, partner, or support' },
      { label: 'Contact Us', to: '/contact', description: 'Reach the centre and location' },
    ],
  },
];

export const primaryCta = {
  label: 'Submit Your Idea',
  to: '/submit-idea',
};

export const footerNavigation = [
  {
    heading: 'Explore',
    links: [
      { label: 'Home', to: '/' },
      { label: 'About Us', to: '/about' },
      { label: 'Our Ecosystem', to: '/ecosystem' },
      { label: 'Incubation Process', to: '/process' },
    ],
  },
  {
    heading: 'Ecosystem',
    links: [
      { label: 'Startups & Innovations', to: '/startups' },
      { label: 'Events & Activities', to: '/events' },
      { label: 'Submit Your Idea', to: '/submit-idea' },
    ],
  },
  {
    heading: 'Connect',
    links: [
      { label: 'Get Involved', to: '/get-involved' },
      { label: 'Contact Us', to: '/contact' },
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
