export const processData = {
  heading: 'Incubation Process',
  subtitle:
    'Overview of the seven-stage incubation pathway from initial concept to growth. Exact official stages, timelines, and services remain pending confirmation with DCKAP.',
  stages: [
    {
      number: '01',
      title: 'Idea Submission',
      description:
        'Aspiring innovators outline the problem they want to solve, their early concept, and team details once official submissions open.',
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
   * IMPORTANT: Only entries with confirmed: true are rendered publicly.
   * Unconfirmed services stay hidden until DCKAP confirms availability.
   */
  supportServices: [
    {
      id: 'technical',
      title: 'Technical Guidance',
      description: 'Confirmed technical mentorship details will appear here once approved.',
      confirmed: false,
    },
    {
      id: 'industry',
      title: 'Industry Mentorship',
      description: 'Confirmed industry mentorship details will appear here once approved.',
      confirmed: false,
    },
    {
      id: 'research',
      title: 'Research Guidance',
      description: 'Confirmed research guidance details will appear here once approved.',
      confirmed: false,
    },
    {
      id: 'business',
      title: 'Business Guidance',
      description: 'Confirmed business guidance details will appear here once approved.',
      confirmed: false,
    },
    {
      id: 'prototype',
      title: 'Prototype Support',
      description: 'Confirmed prototyping resources will appear here once approved.',
      confirmed: false,
    },
    {
      id: 'infrastructure',
      title: 'Infrastructure Access',
      description: 'Confirmed workspace and facility access details will appear here once approved.',
      confirmed: false,
    },
  ],

  faqs: [
    {
      id: 'who',
      question: 'Who can apply?',
      answer:
        'Placeholder — official eligibility criteria (including students, teams, or external applicants) will be published once confirmed by DCKAP.',
    },
    {
      id: 'how',
      question: 'How can an idea be submitted?',
      answer:
        'The official submission workflow is currently pending approval. When launched, instructions and approved forms will be available on the Submit Your Idea page.',
    },
    {
      id: 'after',
      question: 'What happens after submission?',
      answer:
        'Placeholder — official review stages, timelines, and communication procedures will be confirmed before applications open.',
    },
    {
      id: 'support',
      question: 'What support is available?',
      answer:
        'Only officially confirmed services and resources will be listed in the Support & Guidance section above once approved by DCKAP.',
    },
    {
      id: 'selection',
      question: 'How does the selection process work?',
      answer:
        'Placeholder — official evaluation parameters and selection committee details are awaiting confirmation.',
    },
  ],

  applyBanner: {
    eyebrow: 'Next Step',
    title: 'Take your idea forward with purpose.',
    description:
      'Review the submission guidelines and stay ready for when the official DCKAP Incubation Centre submission window opens.',
    ctaLabel: 'Submit Your Idea',
    ctaHref: 'https://lnkd.in/gdzqRnaT',
  },
};
