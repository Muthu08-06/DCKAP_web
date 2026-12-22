/*
 * Single source of truth for primary single-line desktop navigation,
 * mobile/tablet drawer, and footer links.
 * No dropdown menus — all primary links stay on one horizontal line on desktop.
 */
export const primaryNavigation = [
  { id: 'about', label: 'About Us', to: '/about' },
  { id: 'ecosystem', label: 'Our Ecosystem', to: '/ecosystem' },
  { id: 'startups', label: 'Startups & Innovations', to: '/startups' },
  { id: 'process', label: 'Incubation Process', to: '/process' },
  { id: 'events', label: 'Events & Activities', to: '/events' },
  { id: 'get-involved', label: 'Get Involved', to: '/get-involved' },
  { id: 'contact', label: 'Contact Us', to: '/contact' },
];

export const primaryCta = {
  label: 'Join Now',
  to: '/get-involved',
};

export const footerNavigation = [
  {
    heading: 'Centre',
    links: [
      { label: 'About Us', to: '/about' },
      { label: 'Our Ecosystem', to: '/ecosystem' },
      { label: 'Startups & Innovations', to: '/startups' },
      { label: 'Incubation Process', to: '/process' },
    ],
  },
  {
    heading: 'Engage',
    links: [
      { label: 'Events & Activities', to: '/events' },
      { label: 'Submit Your Idea', to: '/submit-idea' },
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
