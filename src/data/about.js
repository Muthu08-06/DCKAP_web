const BASE = import.meta.env.BASE_URL;

export const aboutSections = [
  { id: 'overview', label: 'Overview' },
  { id: 'who-should-choose', label: "Who It's For" },
  { id: 'leadership', label: 'Leadership' },
  { id: 'relationship', label: 'DCKAP & GCT' },
];

export const aboutData = {
  hero: {
    mottos: ['IDEAS', 'INNOVATION', 'GROWTH'],
    title: 'Where student curiosity meets purposeful venture building.',
    description:
      'DCKAP Incubation Centre brings together students, innovators, mentors, and industry perspectives at Government College of Technology, Coimbatore.',
    primaryCta: { label: 'Submit Your Idea', to: '/submit-idea' },
    secondaryCta: { label: 'Join as a Mentor', to: '/get-involved?track=mentor' },
    cards: [
      {
        id: 'card-ideas',
        label: 'Ideas',
        caption: 'Curiosity & Problem Discovery',
        prompt: 'Turn a spark into a problem statement…',
        image: `${BASE}intro/intro-scene-01.jpeg`,
        alt: 'Illuminated wireframe lightbulb symbolizing early innovation ideas',
      },
      {
        id: 'card-innovation',
        label: 'Innovation',
        caption: 'Collaboration & Prototyping',
        prompt: 'Collaborate to build real prototypes…',
        image: `${BASE}intro/intro-scene-03.avif`,
        alt: 'Collaborators discussing charts and ideas at a workspace table',
      },
      {
        id: 'card-growth',
        label: 'Growth',
        caption: 'Government College of Technology, Coimbatore',
        prompt: 'Shape ideas into lasting ventures…',
        image: `${BASE}media/GCT_image.jpg`,
        alt: 'Government College of Technology, Coimbatore main building',
      },
    ],
  },

  audiences: {
    title: 'Who Should Choose DCKAP Incubation Centre?',
    cards: [
      {
        id: 'students',
        label: 'Students',
        title: 'Students & Aspiring Innovators',
        description:
          'Learners exploring real-world problems, entrepreneurship fundamentals, and early concept validation.',
        image: `${BASE}intro/intro-scene-01.jpeg`,
        alt: 'Lightbulb representing student curiosity and ideas',
      },
      {
        id: 'teams',
        label: 'Project Teams',
        title: 'Student Project Teams',
        description:
          'Interdisciplinary groups looking to transform academic ideas into structured prototypes and demos.',
        image: `${BASE}intro/intro-scene-03.avif`,
        alt: 'Team collaborating together at a workspace',
      },
      {
        id: 'startups',
        label: 'Founders',
        title: 'Early-Stage Startups',
        description:
          'Founding teams seeking a collaborative environment to refine solutions and grow thoughtfully.',
        image: `${BASE}intro/intro-scene-01.jpeg`,
        alt: 'Warm glowing innovation concept representing early startups',
      },
      {
        id: 'mentors',
        label: 'Mentors',
        title: 'Mentors & Industry Experts',
        description:
          'Practitioners interested in sharing practical perspectives, feedback, and domain experience.',
        image: `${BASE}intro/intro-scene-03.avif`,
        alt: 'Discussion scene representing mentorship and knowledge sharing',
      },
      {
        id: 'organizations',
        label: 'Partners',
        title: 'Supporting Organizations',
        description:
          'Institutions and organizations interested in exploring innovation collaborations and community initiatives.',
        image: `${BASE}intro/intro-scene-01.jpeg`,
        alt: 'Connected network lightbulb representing ecosystem partnerships',
      },
    ],
  },

  leadership: {
    heading: 'A Message from Our Leadership',
    videos: [
      { id: 'vid-1', label: 'Leadership Insight 01', caption: 'Official video pending release' },
      { id: 'vid-2', label: 'Ecosystem Vision 02', caption: 'Official video pending release' },
      { id: 'vid-3', label: 'Innovation Spotlight 03', caption: 'Official video pending release' },
      { id: 'vid-4', label: 'Founder Perspective 04', caption: 'Official video pending release' },
      { id: 'vid-5', label: 'Community Story 05', caption: 'Official video pending release' },
    ],
    name: 'Official Leadership Name',
    designation: 'Designation Pending Official Confirmation',
    message:
      'An official message from leadership sharing the vision, purpose, and aspirations for DCKAP Incubation Centre will be published here once approved. Until then, this editorial layout preserves space for the verified statement.',
    linkedinUrl: null,
    photoSrc: null,
    photoAlt: 'Approved leadership photograph pending release',
  },

  relationship: {
    dckap: {
      name: 'DCKAP',
      logoSrc: `${BASE}media/DCKAP.png`,
      logoAlt: 'DCKAP logo',
      width: 1762,
      height: 468,
      imageSrc: `${BASE}intro/intro-scene-01.jpeg`,
      imageAlt: 'Illustrative technology and ideation visual',
      description:
        'A technology organization supporting innovation and industry-connected learning opportunities.',
      year: 2005, // Proposed — update once officially confirmed
    },
    gct: {
      name: 'GCT, Coimbatore',
      logoSrc: `${BASE}media/GCT_logo.png`,
      logoAlt: 'Government College of Technology, Coimbatore emblem',
      width: 439,
      height: 493,
      imageSrc: `${BASE}media/GCT_image.jpg`,
      imageAlt: 'Government College of Technology, Coimbatore main building',
      description:
        'Government College of Technology, Coimbatore — a premier public engineering institution nurturing talent and inquiry.',
      year: 1945, // Proposed — update once officially confirmed
    },
    centre: {
      name: 'DCKAP Incubation Centre',
      logoSrc: `${BASE}media/DCKAP_incubation_logo.png`,
      logoAlt: 'DCKAP Incubation Centre logo',
      width: 261,
      height: 111,
      imageSrc: `${BASE}intro/intro-scene-03.avif`,
      imageAlt: 'Illustrative collaborative workspace scene',
      description:
        'A shared innovation environment connecting students, startups, mentors, and ideas toward real-world impact.',
      year: 2026, // Proposed — update once officially confirmed
    },
  },
};
