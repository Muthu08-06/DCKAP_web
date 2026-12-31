const BASE = import.meta.env.BASE_URL;

export const eventsData = {
  heading: 'Events & Activities',
  subtitle:
    'Highlights, archives, and ecosystem gatherings bringing together students, builders, startups, and mentors.',
  porikkalam: {
    statusLabel: 'Past Event Archive',
    title: 'PORIKKALAM ’26 — An Arena for Engineers',
    tamilTitle: 'பொறிக்களம்',
    dates: '25–26 September 2026',
    venue: 'Government College of Technology, Coimbatore',
    organisers: 'Organised by GCT in association with DCKAP Incubation Centre',
    lead:
      'Two days of ideas, engineering, competition and collaboration brought students from across Tamil Nadu together at GCT.',
    stats: [
      { value: '600+', label: 'Student Participants' },
      { value: '17', label: 'Technical & Non-Technical Events' },
      { value: '19', label: 'THULIRA Startup Teams' },
      { value: '50+', label: 'Hackathon Teams' },
    ],
    highlights: [
      'Robotics & Engineering Challenges',
      'Coding & Circuit Debugging',
      'Paper Presentations & Reverse Engineering',
      'Business Problem-Solving & Creative Design',
      'THULIRA — 19 student startup teams showcasing ideas & products',
      'TECH THIRAL — startup and technology showcase',
    ],
    heroImage: `${BASE}media/GCT_image.jpg`,
    heroAlt: 'Government College of Technology, Coimbatore main building',
    gallerySlots: [
      { id: 'ev-1', label: 'Event Photograph Slot 01', caption: 'Official PORIKKALAM ’26 photo pending' },
      { id: 'ev-2', label: 'Event Photograph Slot 02', caption: 'Official THULIRA showcase photo pending' },
      { id: 'ev-3', label: 'Event Photograph Slot 03', caption: 'Official TECH THIRAL photo pending' },
    ],
    links: {
      officialSite: 'https://www.porikkalam.com/',
      recap: 'https://www.karthikchidambaram.com/gct-coimbatore-dckap-incubation-center-porikkalam-2026/',
      gct: 'https://gct.ac.in/',
      dckap: 'https://www.dckap.com/',
    },
  },

  /*
   * Reusable Activities array.
   * Add new visits, workshops, or pitching sessions here.
   * Missing dates/details remain editable via the admin dashboard once Supabase is connected.
   */
  activities: [
    {
      id: 'chennai-pitching-visit',
      title: 'Chennai – Pitching Session Visit',
      shortDesc:
        'A team visit to Chennai for a pitching session. Additional details, date, and approved photographs can be updated once supplied.',
      date: 'Date pending confirmation',
      location: 'Chennai',
      details: '',
      photos: [
        { id: 'act-1', src: null, caption: 'Activity photo slot 01 — pending upload' },
        { id: 'act-2', src: null, caption: 'Activity photo slot 02 — pending upload' },
        { id: 'act-3', src: null, caption: 'Activity photo slot 03 — pending upload' },
      ],
      published: true,
    },
  ],
};
