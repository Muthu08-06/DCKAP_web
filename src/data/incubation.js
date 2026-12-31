/*
 * Editable Incubation Process & Support Ecosystem data.
 * Update stages, support cards, FAQs, or the application CTA here.
 */
export const incubationData = {
  heading: 'Incubation Process',
  subtitle:
    'Overview of the seven-stage incubation pathway from initial concept to growth, along with our support ecosystem.',
  stages: [
    {
      number: '01',
      title: 'Idea Submission',
      description:
        'Aspiring innovators outline the problem they want to solve, their early concept, and team details.',
    },
    {
      number: '02',
      title: 'Initial Evaluation',
      description:
        'Submitted concepts are proposed to be reviewed for clarity, relevance, feasibility, and alignment with the ecosystem.',
    },
    {
      number: '03',
      title: 'Selection',
      description:
        'Shortlisted teams progress into the incubation pathway based on officially approved selection criteria.',
    },
    {
      number: '04',
      title: 'Mentorship & Guidance',
      description:
        'Selected teams explore product, technical, and entrepreneurial direction with confirmed mentors and advisors.',
    },
    {
      number: '05',
      title: 'Prototype Development',
      description:
        'Ideas move from paper sketches into working early prototypes through focused experimentation and iteration.',
    },
    {
      number: '06',
      title: 'Testing & Validation',
      description:
        'Prototypes are tested with prospective users to gather feedback, refine assumptions, and improve usability.',
    },
    {
      number: '07',
      title: 'Further Development and Growth',
      description:
        'Promising ventures plan next milestones for refinement, collaboration, and sustainable long-term growth.',
    },
  ],

  /*
   * Support Ecosystem items sourced directly from the Cohort 2 poster.
   */
  supportHeading: 'Our Support Ecosystem',
  supportDescription:
    'Six core support areas featured for Cohort 2 at DCKAP Incubation Center, GCT Coimbatore.',
  supportEcosystem: [
    {
      id: 'mentorship',
      title: 'Continuous Mentorship',
      description: 'Ongoing guidance to help teams refine ideas and move forward.',
      icon: 'users',
    },
    {
      id: 'workspace',
      title: 'Well-equipped Workspace with Wi-Fi',
      description: 'Dedicated workspace with internet connectivity for student teams.',
      icon: 'wifi',
    },
    {
      id: 'industry-training',
      title: 'Industry Mentorship and Skill Training',
      description: 'Practical industry perspectives and skill-building sessions.',
      icon: 'briefcase',
    },
    {
      id: 'research-publications',
      title: 'Support for Research and Publications',
      description: 'Encouragement and guidance for applied research and papers.',
      icon: 'book',
    },
    {
      id: 'prototype-mvp',
      title: 'Prototype and MVP Development',
      description: 'Focused support to turn concepts into testable prototypes and MVPs.',
      icon: 'cpu',
    },
    {
      id: 'startup-funding',
      title: 'Startup Funding Opportunities',
      description: 'Exposure to startup funding opportunities for qualifying ideas.',
      icon: 'rocket',
    },
  ],

  faqs: [
    {
      id: 'who',
      question: 'Who can apply?',
      answer:
        'UG, PG, and PhD students of Government College of Technology (GCT), Coimbatore can apply for Cohort 2.',
    },
    {
      id: 'how',
      question: 'How can an idea be submitted?',
      answer:
        'Click the Submit Your Idea button to open the official Cohort 2 registration form before the application deadline.',
    },
    {
      id: 'deadline',
      question: 'What is the last date to apply?',
      answer: 'The application deadline for Cohort 2 is 31 January 2027.',
    },
    {
      id: 'support',
      question: 'What support is available?',
      answer:
        'Cohort 2 highlights the six support areas listed in Our Support Ecosystem above.',
    },
    {
      id: 'selection',
      question: 'How does the selection process work?',
      answer:
        'Placeholder — official evaluation parameters and selection committee details are awaiting confirmation.',
    },
  ],

  applyBanner: {
    eyebrow: 'Cohort 2 Open',
    title: 'Take your idea forward with purpose.',
    description:
      'Applications are open until 31 January 2027. Submit your idea through the official Google Form.',
    ctaLabel: 'Submit Your Idea',
    ctaHref: 'https://forms.gle/Dv26ZHFkRysoJv2P9',
  },
};
