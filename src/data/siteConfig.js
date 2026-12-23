const BASE = import.meta.env.BASE_URL;

export const siteConfig = {
  siteName: 'DCKAP Incubation Centre',
  brandWordmark: 'DCKAP',
  brandSubtitle: 'Incubation Centre',
  oneLineIntro:
    'Supporting student innovators, startups, and industry collaboration at Government College of Technology, Coimbatore.',
  institutionName: 'Government College of Technology (GCT), Coimbatore',
  institutionShort: 'GCT',
  gctWebsiteUrl: 'https://gct.ac.in/',
  gctWebsiteStatus: 'verified',
  dckapWebsiteUrl: 'https://www.dckap.com/',
  porikkalamWebsiteUrl: 'https://www.porikkalam.com/',
  logos: {
    dckap: {
      src: `${BASE}media/DCKAP.png`,
      alt: 'DCKAP',
      width: 1762,
      height: 468,
    },
    gct: {
      src: `${BASE}media/GCT_logo.png`,
      alt: 'Government College of Technology, Coimbatore',
      width: 439,
      height: 493,
    },
  },
  contentStatus: 'pending-verification',
  features: {
    showRelationshipYears: false,
    ideaSubmissionEnabled: false,
    showOfficialLogos: true,
    showVerificationBadges: false,
    introVideoSrc: `${BASE}intro/intro-background.mp4`,
  },
  contactInfo: {
    address: 'Government College of Technology (GCT), Coimbatore, Tamil Nadu',
    email: null,
    phone: null,
    status: 'pending-verification',
    sourceNote: 'Confirm official DCKAP Incubation Centre email, phone, and exact building address.',
  },
};
