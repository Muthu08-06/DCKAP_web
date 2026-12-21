export const CONTENT_STATUS = Object.freeze({
  PLACEHOLDER: 'placeholder',
  PENDING: 'pending-verification',
  VERIFIED: 'verified',
});

export const placeholderLabels = {
  dckapLogo: 'DCKAP Logo',
  gctLogo: 'GCT Logo',
  genericNotice: 'This section uses placeholder content and will be updated with verified official information.',
  pendingNotice: 'Information in this section is awaiting official confirmation.',
};

export const pageShells = {
  home: {
    eyebrow: 'DCKAP Incubation Centre',
    title: 'Innovation Ecosystem at GCT Coimbatore',
    description: 'Home page content will be implemented in Phase 4 after the Interactive Introduction.',
    status: CONTENT_STATUS.PLACEHOLDER,
    sourceNote: 'Full hero, DCKAP-GCT relationship, leadership spotlight, and previews scheduled for Phase 4.',
  },
  about: {
    eyebrow: 'About Us',
    title: 'About the Incubation Centre',
    description: 'Centre introduction, vision, mission, history, and leadership information will appear here.',
    status: CONTENT_STATUS.PLACEHOLDER,
    sourceNote: 'Official history, relationship details, and leadership bios pending DCKAP verification.',
  },
  ecosystem: {
    eyebrow: 'Our Ecosystem',
    title: 'Infrastructure & Mentors',
    description: 'Infrastructure photo gallery and mentor directory will appear here.',
    status: CONTENT_STATUS.PLACEHOLDER,
    sourceNote: 'Verified campus/lab photos and mentor details pending collection.',
  },
  startups: {
    eyebrow: 'Startups & Innovations',
    title: 'Startups & Student Projects',
    description: 'Filterable showcase of incubated startups and student innovations will appear here.',
    status: CONTENT_STATUS.PLACEHOLDER,
    sourceNote: 'Verified startup profiles, team info, demo links, and approved documents pending collection.',
  },
  process: {
    eyebrow: 'Incubation Process',
    title: 'From Idea to Growth',
    description: 'Incubation stages, support information, and FAQs will appear here once reviewed.',
    status: CONTENT_STATUS.PENDING,
    sourceNote: '7-stage incubation flow and support services require official DCKAP verification.',
  },
  submitIdea: {
    eyebrow: 'Submit Your Idea',
    title: 'Idea Submission Overview',
    description: 'Eligibility guidelines and submission workflow will remain disabled until officially approved.',
    status: CONTENT_STATUS.PENDING,
    sourceNote: 'Keep official submission disabled until DCKAP approves the workflow and IP policy.',
  },
  events: {
    eyebrow: 'Events & Activities',
    title: 'Workshops, Programs & Porikalam ’26',
    description: 'Upcoming and past events along with the featured Porikalam ’26 highlight will appear here.',
    status: CONTENT_STATUS.PLACEHOLDER,
    sourceNote: 'Verified event posters, dates, registration URLs, and Porikalam ’26 site URL pending.',
  },
  getInvolved: {
    eyebrow: 'Get Involved',
    title: 'Collaborate With the Ecosystem',
    description: 'Mentorship, industry collaboration, sponsorship, and contribution pathways will appear here.',
    status: CONTENT_STATUS.PLACEHOLDER,
    sourceNote: 'Simulated enquiry form scheduled for Phase 8 with zero data storage or transmission.',
  },
  contact: {
    eyebrow: 'Contact Us',
    title: 'Connect With the Centre',
    description: 'Verified contact details, campus map location, and a demonstration contact form will appear here.',
    status: CONTENT_STATUS.PENDING,
    sourceNote: 'Official email, phone, map embed URL, and social links pending DCKAP confirmation.',
  },
};
