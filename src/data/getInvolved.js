const BASE = import.meta.env.BASE_URL;

export const getInvolvedData = {
  hero: {
    title: 'Be Part of Something That Builds the Future.',
    subtitle:
      'Whether you bring mentorship, technical insight, industry perspective, or collaborative energy — there are meaningful ways to contribute to the DCKAP Incubation Centre ecosystem.',
    image: `${BASE}intro/intro-scene-03.avif`,
    imageAlt: 'Illustrative collaboration and teamwork workspace',
    words: ['CONNECT', 'COLLABORATE', 'BUILD', 'GROW'],
  },
  pathways: [
    {
      id: 'mentor',
      span: 'wide',
      icon: 'M',
      title: 'Become a Mentor',
      shortDesc: 'Share practical experience with student builders and early-stage founders.',
      detail: 'Explore mentorship opportunities across product, design, engineering, or venture building.',
    },
    {
      id: 'industry',
      span: 'normal',
      icon: 'I',
      title: 'Industry Collaboration',
      shortDesc: 'Connect real-world problem statements with curious engineering talent.',
      detail: 'Potential collaborations on innovation challenges, pilot discussions, and knowledge exchanges.',
    },
    {
      id: 'technical',
      span: 'normal',
      icon: 'T',
      title: 'Technical Guidance',
      shortDesc: 'Support teams exploring architecture, prototyping, and engineering workflows.',
      detail: 'Contribute targeted technical feedback during project reviews or build sprints.',
    },
    {
      id: 'business',
      span: 'normal',
      icon: 'B',
      title: 'Business Guidance',
      shortDesc: 'Help teams think clearly about customer discovery and sustainability.',
      detail: 'Offer perspectives on validation, market positioning, and presentation clarity.',
    },
    {
      id: 'sponsorship',
      span: 'normal',
      icon: 'S',
      title: 'Sponsorship and Funding',
      shortDesc: 'Enquire about supporting programs, events, or student innovation initiatives.',
      detail: 'Start a conversation regarding potential sponsorships or ecosystem support.',
    },
    {
      id: 'workshops',
      span: 'normal',
      icon: 'W',
      title: 'Workshops and Knowledge Sharing',
      shortDesc: 'Lead talks, hands-on sessions, or discussions on emerging domains.',
      detail: 'Share practical frameworks, case studies, or career insights with campus innovators.',
    },
    {
      id: 'team',
      span: 'wide',
      icon: 'J',
      title: 'Join the Team',
      shortDesc:
        'For people with experience working on similar initiatives or an interest in contributing to innovation activities.',
      detail: 'Connect with us if you would like to support coordination, programs, or community efforts.',
    },
  ],
  partnersNotice:
    'Verified partner organizations and individual contributor profiles will be displayed here once officially approved.',
};
