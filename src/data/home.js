const BASE = import.meta.env.BASE_URL;

/*
 * Editable Home page content.
 * Update the Cohort 2 announcement, deadline, registration link,
 * address, email, or phone numbers here without modifying JSX.
 */
export const homeData = {
  eyebrow: 'COHORT 2 APPLICATIONS OPEN',
  headline: 'Have an Idea?',
  headlineAccent: 'Start Building It.',
  pillars: [
    'Engage in Research',
    'Publish Papers',
    'File Patents',
    'Build Startups',
  ],
  announcement:
    'DCKAP Incubation Center at GCT, Coimbatore invites applications for Cohort 2.',
  ctaLabel: 'Submit Your Idea',
  registrationUrl: 'https://forms.gle/Dv26ZHFkRysoJv2P9',
  heroImage: {
    src: `${BASE}intro/intro-scene-01.jpeg`,
    alt: 'Glowing innovation lightbulb representing ideas, research, and startup building',
  },
  locationImage: {
    src: `${BASE}media/GCT_image.jpg`,
    alt: 'Government College of Technology, Coimbatore campus',
  },
  eligibility: {
    label: 'Who can apply?',
    value: 'UG / PG / PhD students of Government College of Technology, Coimbatore.',
  },
  deadline: {
    label: 'Last date to apply',
    value: '31 January 2027.',
  },
  location: {
    label: 'Location',
    value: 'DCKAP Incubation Center, PJ 308, Platinum Jubilee Building, GCT Campus.',
  },
  contact: {
    emailLabel: 'Email',
    email: 'gct@dckap.com',
    phoneLabel: 'Contact',
    phones: ['7200726364', '8056364764'],
  },
  closingHeadline:
    'The next GCT startup could be yours. Are you ready to build it?',
};
