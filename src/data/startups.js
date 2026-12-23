const BASE = import.meta.env.BASE_URL;

export const startupsData = {
  heading: 'Startups & Innovations',
  subtitle:
    'A showcase space for incubated startups and student-led technical innovations. Official profiles will replace clearly marked placeholders once verified.',
  startups: [
    {
      id: 'startup-1',
      name: 'Startup Profile Placeholder 01',
      logoText: 'S1',
      stage: null, // Display badge ONLY when approved
      stageApproved: false,
      intro:
        'Verified startup summary will appear here once approved by the venture and DCKAP Incubation Centre.',
      problem:
        'Problem statement placeholder — awaiting verified details from the founding team.',
      solution:
        'Solution overview placeholder — awaiting verified details from the founding team.',
      team: 'Team member details and approved photographs will be added once confirmed.',
      images: [
        { src: `${BASE}intro/intro-scene-01.jpeg`, alt: 'Illustrative innovation concept image' },
        { src: `${BASE}intro/intro-scene-03.avif`, alt: 'Illustrative collaboration workspace image' },
      ],
      websiteUrl: null,
      linkedinUrl: null,
    },
    {
      id: 'startup-2',
      name: 'Startup Profile Placeholder 02',
      logoText: 'S2',
      stage: null,
      stageApproved: false,
      intro:
        'Verified startup summary will appear here once approved by the venture and DCKAP Incubation Centre.',
      problem:
        'Problem statement placeholder — awaiting verified details from the founding team.',
      solution:
        'Solution overview placeholder — awaiting verified details from the founding team.',
      team: 'Team member details and approved photographs will be added once confirmed.',
      images: [
        { src: `${BASE}intro/intro-scene-03.avif`, alt: 'Illustrative team collaboration visual' },
        { src: `${BASE}media/GCT_image.jpg`, alt: 'Government College of Technology, Coimbatore main building' },
      ],
      websiteUrl: null,
      linkedinUrl: null,
    },
    {
      id: 'startup-3',
      name: 'Startup Profile Placeholder 03',
      logoText: 'S3',
      stage: null,
      stageApproved: false,
      intro:
        'Verified startup summary will appear here once approved by the venture and DCKAP Incubation Centre.',
      problem:
        'Problem statement placeholder — awaiting verified details from the founding team.',
      solution:
        'Solution overview placeholder — awaiting verified details from the founding team.',
      team: 'Team member details and approved photographs will be added once confirmed.',
      images: [
        { src: `${BASE}media/GCT_image.jpg`, alt: 'GCT campus building reference image' },
        { src: `${BASE}intro/intro-scene-01.jpeg`, alt: 'Illustrative innovation lightbulb concept' },
      ],
      websiteUrl: null,
      linkedinUrl: null,
    },
  ],

  projects: [
    {
      id: 'proj-1',
      span: 'wide',
      title: 'Student Project Placeholder 01',
      domain: 'Domain TBD',
      shortDesc:
        'Placeholder card for a student-built prototype or innovation project awaiting official confirmation.',
      problem: 'Problem statement placeholder — awaiting team submission.',
      solution: 'Proposed solution placeholder — awaiting team submission.',
      fullDesc:
        'Detailed project overview, technical approach, and prototype highlights will be added here once verified.',
      team: 'Team member names and photographs pending approval.',
      image: `${BASE}intro/intro-scene-03.avif`,
      alt: 'Illustrative collaborative project scene',
      demoVideoUrl: null,
    },
    {
      id: 'proj-2',
      span: 'normal',
      title: 'Student Project Placeholder 02',
      domain: 'Domain TBD',
      shortDesc:
        'Placeholder slot highlighting student experimentation and research work.',
      problem: 'Problem statement placeholder — awaiting team submission.',
      solution: 'Proposed solution placeholder — awaiting team submission.',
      fullDesc:
        'Detailed project overview and verified documentation will be added once supplied.',
      team: 'Team member names and photographs pending approval.',
      image: `${BASE}intro/intro-scene-01.jpeg`,
      alt: 'Illustrative innovation concept image',
      demoVideoUrl: null,
    },
    {
      id: 'proj-3',
      span: 'normal',
      title: 'Student Project Placeholder 03',
      domain: 'Domain TBD',
      shortDesc:
        'Placeholder slot for a campus-developed technical innovation.',
      problem: 'Problem statement placeholder — awaiting team submission.',
      solution: 'Proposed solution placeholder — awaiting team submission.',
      fullDesc:
        'Detailed project overview and prototype visuals will be added once verified.',
      team: 'Team member names and photographs pending approval.',
      image: `${BASE}media/GCT_image.jpg`,
      alt: 'Government College of Technology, Coimbatore campus',
      demoVideoUrl: null,
    },
    {
      id: 'proj-4',
      span: 'wide',
      title: 'Student Project Placeholder 04',
      domain: 'Domain TBD',
      shortDesc:
        'Placeholder slot showcasing interdisciplinary student problem-solving.',
      problem: 'Problem statement placeholder — awaiting team submission.',
      solution: 'Proposed solution placeholder — awaiting team submission.',
      fullDesc:
        'Detailed project overview, screenshots, and demo links will be added once verified.',
      team: 'Team member names and photographs pending approval.',
      image: `${BASE}intro/intro-scene-03.avif`,
      alt: 'Illustrative collaboration workspace',
      demoVideoUrl: null,
    },
  ],

  ctaBanner: {
    eyebrow: 'For Aspiring Innovators',
    title: 'Have an idea worth exploring?',
    description:
      'Discover how the incubation journey is structured and explore opportunities to share your concept once the official submission process opens.',
  },
};
