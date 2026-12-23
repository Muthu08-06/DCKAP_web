const BASE = import.meta.env.BASE_URL;

export const introData = {
  brand: {
    logoSrc: `${BASE}media/DCKAP_incubation_logo.png`,
    logoAlt: 'DCKAP Incubation Centre',
    logoWidth: 261,
    logoHeight: 111,
    gctLogoSrc: `${BASE}media/GCT_logo.png`,
    gctLogoAlt: 'Government College of Technology, Coimbatore',
    gctLogoWidth: 439,
    gctLogoHeight: 493,
  },
  opening: {
    headline: 'Where Ideas Evolve Into Impact',
    statement:
      'A collaborative innovation and startup ecosystem bridging curiosity, technology, and entrepreneurship.',
    scrollCue: 'SCROLL DOWN TO EXPLORE',
    skipLabel: 'Skip Intro',
  },
  media: {
    videoSrc: `${BASE}intro/intro-background.mp4`,
    posterSrc: `${BASE}intro/intro-scene-01.jpeg`,
    stage1Src: `${BASE}intro/intro-scene-01.jpeg`,
    stage3Src: `${BASE}intro/intro-scene-03.avif`,
  },
  stages: [
    {
      id: 'stage-1',
      number: '01',
      title: 'IDEAS BEGIN HERE',
      message: 'Every innovation starts with an idea.',
      threshold: 0.16,
      xPercent: 30,
      yPercent: 28,
    },
    {
      id: 'stage-2',
      number: '02',
      title: 'INNOVATION TAKES SHAPE',
      message: 'Transforming ideas into possibilities.',
      threshold: 0.44,
      xPercent: 54,
      yPercent: 60,
    },
    {
      id: 'stage-3',
      number: '03',
      title: 'GROW BEYOND POSSIBILITIES',
      message: 'Moving forward through innovation.',
      threshold: 0.69,
      xPercent: 77,
      yPercent: 27,
    },
  ],
  finale: {
    heading: 'Step into the DCKAP Incubation Centre ecosystem.',
    ctaLabel: 'Begin Your Innovation Journey',
    threshold: 0.86,
  },
};
