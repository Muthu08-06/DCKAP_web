const BASE = import.meta.env.BASE_URL;

/*
 * Editable Startups & Innovations project showcase data.
 * Each project contains only:
 * 1. title (Project Title)
 * 2. shortDesc (Brief Description — approximately two lines)
 * 3. problem (Problem Being Addressed)
 * 4. image (src + alt)
 * Append entries to `projects` to add more projects later.
 */
export const projectsData = {
  heading: 'Startups & Innovations',
  subtitle:
    'A focused showcase of student-led projects and innovations at DCKAP Incubation Center.',
  sectionTitle: 'Featured Projects',
  sectionDescription:
    'Explore the projects currently featured in our incubation showcase.',
  contactEmail: 'gct@dckap.com',

  projects: [
    {
      id: 'proj-1',
      title: 'Project 01 — Pending Confirmation',
      shortDesc:
        'A student-led innovation project undergoing documentation. Official title and summary will be updated shortly.',
      problem: 'Problem statement pending official confirmation from the team.',
      image: {
        src: `${BASE}intro/intro-scene-03.avif`,
        alt: 'Illustrative collaborative project workspace',
      },
    },
    {
      id: 'proj-2',
      title: 'Project 02 — Pending Confirmation',
      shortDesc:
        'An applied engineering prototype in the incubation showcase. Official project overview will be published once verified.',
      problem: 'Problem statement pending official confirmation from the team.',
      image: {
        src: `${BASE}intro/intro-scene-01.jpeg`,
        alt: 'Illustrative innovation lightbulb concept',
      },
    },
  ],
};
