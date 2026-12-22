export const CONTENT_STATUS = Object.freeze({
  PLACEHOLDER: 'placeholder',
  PENDING: 'pending-verification',
  VERIFIED: 'verified',
});

export const placeholderLabels = {
  genericNotice: 'Additional verified details will be published here once confirmed.',
  pendingNotice: 'Details in this section are awaiting official confirmation.',
};

/*
 * Clean semantic page outlines for public-facing routes.
 * Internal sourceNote metadata is strictly internal and never rendered in UI.
 */
export const pageOutlines = {
  about: {
    eyebrow: 'DCKAP Incubation Centre',
    title: 'About Us',
    description:
      'Building a collaborative startup and student innovation ecosystem at Government College of Technology, Coimbatore.',
    status: CONTENT_STATUS.PENDING,
    sections: [
      { heading: 'Vision & Mission', detail: 'Core purpose, innovation focus, and guiding statement.' },
      { heading: 'Why Choose DCKAP Incubation Centre?', detail: 'Key strengths and institutional support pillars.' },
      { heading: 'DCKAP & GCT Relationship', detail: 'Connecting DCKAP, GCT Coimbatore, and the Incubation Centre.' },
      { heading: 'Message from Leadership', detail: 'Approved leadership perspective and profile.' },
      { heading: 'Our Ecosystem', detail: 'Preview of workspace, facilities, and mentors.' },
      { heading: 'Featured Startups & Student Innovations', detail: 'Highlights of emerging ventures and student builds.' },
      { heading: 'Incubation Process Overview', detail: 'Journey from idea exploration to growth.' },
      { heading: 'Featured Events', detail: 'Programs, workshops, and Porikalam ’26 highlights.' },
    ],
    sourceNote: 'Full 12-section About Us main homepage scheduled for Phase 4.',
  },
  ecosystem: {
    eyebrow: 'Our Ecosystem',
    title: 'Infrastructure & Mentors',
    description:
      'Explore the innovation spaces, collaborative facilities, and mentorship network supporting builders at GCT.',
    status: CONTENT_STATUS.PLACEHOLDER,
    sections: [
      { heading: 'Infrastructure Gallery', detail: 'Campus workspaces, innovation labs, and collaborative facilities.' },
      { heading: 'Mentor Network', detail: 'Mentors, designations, and areas of guidance.' },
    ],
    sourceNote: 'Verified gallery photos and mentor profiles pending collection (Phase 5).',
  },
  startups: {
    eyebrow: 'Startups & Innovations',
    title: 'Startups & Student Innovations',
    description:
      'Discover incubated ventures and student-led technical projects solving real-world problems.',
    status: CONTENT_STATUS.PLACEHOLDER,
    sections: [
      { heading: 'Incubated Startups', detail: 'Startup introductions, problems addressed, solutions, and teams.' },
      { heading: 'Student Innovations', detail: 'Student project domains, problem statements, demos, and team details.' },
    ],
    sourceNote: 'Verified startup profiles, logos, demo videos, and approved links pending (Phase 6).',
  },
  process: {
    eyebrow: 'Incubation Process',
    title: 'From Idea to Growth',
    description:
      'An overview of the proposed incubation pathway from initial concept through validation and growth.',
    status: CONTENT_STATUS.PENDING,
    sections: [
      { heading: 'Idea Submission & Initial Evaluation', detail: 'Proposed entry and review stages awaiting official confirmation.' },
      { heading: 'Selection & Mentorship', detail: 'Guidance and milestone check-ins for selected teams.' },
      { heading: 'Prototype, Testing & Growth', detail: 'Build, validate, and scale stages pending DCKAP verification.' },
      { heading: 'Support, Guidance & FAQs', detail: 'Frequently asked questions and support resources.' },
    ],
    sourceNote: '7 proposed stages and support services require official DCKAP verification (Phase 7).',
  },
  submitIdea: {
    eyebrow: 'Submit Your Idea',
    title: 'Idea Submission',
    description:
      'The official idea submission workflow is not yet active. Guidelines and process details will be published once approved.',
    status: CONTENT_STATUS.PENDING,
    sections: [
      { heading: 'Eligibility & Guidelines', detail: 'Criteria and requirements for aspiring innovators and teams.' },
      { heading: 'Submission Overview', detail: 'Applicant details, project overview, and document checklist.' },
      { heading: 'Approved Documents', detail: 'Official downloadable templates and presentations once released.' },
    ],
    sourceNote: 'Keep submission disabled until DCKAP approves the workflow and IP policy (Phase 8).',
  },
  events: {
    eyebrow: 'Events & Activities',
    title: 'Events & Porikalam ’26',
    description:
      'Programs, workshops, hackathons, and community gatherings across the innovation ecosystem.',
    status: CONTENT_STATUS.PLACEHOLDER,
    sections: [
      { heading: 'Upcoming Events', detail: 'Schedules, venues, descriptions, and verified registration links.' },
      { heading: 'Featured: Porikalam ’26', detail: 'Official highlights, posters, and link to the event website once available.' },
    ],
    sourceNote: 'Verified event posters, dates, registration links, and Porikalam ’26 URL pending (Phase 7).',
  },
  getInvolved: {
    eyebrow: 'Get Involved',
    title: 'Collaborate With Us',
    description:
      'Join the community as a mentor, industry partner, advisor, sponsor, or contributor.',
    status: CONTENT_STATUS.PLACEHOLDER,
    sections: [
      { heading: 'Become a Mentor', detail: 'Guide student teams and early-stage founders.' },
      { heading: 'Industry Collaboration', detail: 'Partner on innovation challenges, projects, and workshops.' },
      { heading: 'Technical & Business Guidance', detail: 'Share domain expertise and product feedback.' },
      { heading: 'Sponsorship & Funding Enquiries', detail: 'Support programs, infrastructure, and events.' },
      { heading: 'Workshops & Project Teams', detail: 'Host sessions or contribute alongside student builders.' },
    ],
    sourceNote: 'Verified-only partners section and demonstration enquiry form scheduled for Phase 8.',
  },
  contact: {
    eyebrow: 'Contact Us',
    title: 'Get in Touch',
    description:
      'Connect with the DCKAP Incubation Centre at Government College of Technology, Coimbatore.',
    status: CONTENT_STATUS.PENDING,
    sections: [
      { heading: 'Official Contact Information', detail: 'Address, verified email, and phone details.' },
      { heading: 'Campus Location', detail: 'Map and directions to GCT Coimbatore.' },
      { heading: 'Enquiry Form & Social Channels', detail: 'Contact enquiries and verified official profiles.' },
    ],
    sourceNote: 'Confirm official email, phone, map embed URL, and social links (Phase 8).',
  },
};
