const BASE = import.meta.env.BASE_URL;

export const ecosystemSections = [
  { id: 'infrastructure', label: 'Infrastructure' },
  { id: 'mentors', label: 'Mentors' },
];

export const ecosystemData = {
  infrastructure: {
    heading: 'Infrastructure',
    subtitle:
      'Explore the physical spaces and collaborative resources that support experimentation, prototyping, and entrepreneurial growth.',
    featuredRow: [
      {
        id: 'infra-1',
        label: 'Campus Space (Official Photo)',
        caption: 'Government College of Technology, Coimbatore',
        image: `${BASE}media/GCT_image.jpg`,
        alt: 'Government College of Technology, Coimbatore main building',
      },
      {
        id: 'infra-2',
        label: 'Collaboration Zone (Placeholder)',
        caption: 'Illustrative workspace scene — official photo pending',
        image: `${BASE}intro/intro-scene-03.avif`,
        alt: 'Illustrative collaborative workspace environment',
      },
      {
        id: 'infra-3',
        label: 'Ideation Space (Placeholder)',
        caption: 'Illustrative concept visual — official photo pending',
        image: `${BASE}intro/intro-scene-01.jpeg`,
        alt: 'Illustrative glowing lightbulb innovation visual',
      },
    ],
    bentoGrid: [
      {
        id: 'bento-1',
        span: 'tall',
        label: 'Facility Slot 01 (Pending)',
        caption: 'Official facility photograph to be supplied',
        image: `${BASE}media/GCT_image.jpg`,
        alt: 'Campus architecture reference image',
      },
      {
        id: 'bento-2',
        span: 'wide',
        label: 'Facility Slot 02 (Pending)',
        caption: 'Collaborative desk area — official photo pending',
        image: `${BASE}intro/intro-scene-03.avif`,
        alt: 'Illustrative collaborative seating visual',
      },
      {
        id: 'bento-3',
        span: 'normal',
        label: 'Facility Slot 03 (Pending)',
        caption: 'Prototyping & maker area — pending confirmation',
        image: null,
        alt: 'Facility photograph pending official release',
      },
      {
        id: 'bento-4',
        span: 'normal',
        label: 'Facility Slot 04 (Pending)',
        caption: 'Meeting & mentoring room — pending confirmation',
        image: `${BASE}intro/intro-scene-01.jpeg`,
        alt: 'Illustrative innovation visual',
      },
      {
        id: 'bento-5',
        span: 'wide',
        label: 'Facility Slot 05 (Pending)',
        caption: 'Seminar & workshop hall — pending confirmation',
        image: null,
        alt: 'Workshop hall photograph pending official release',
      },
    ],
  },

  mentors: {
    heading: 'Mentors',
    subtitle:
      'Verified mentor profiles, designations, and professional links will be published here once officially confirmed.',
    list: [
      {
        id: 'mentor-1',
        name: 'Mentor Name Placeholder',
        designation: 'Designation Pending Verification',
        photo: null,
        linkedinUrl: null,
      },
      {
        id: 'mentor-2',
        name: 'Mentor Name Placeholder',
        designation: 'Designation Pending Verification',
        photo: null,
        linkedinUrl: null,
      },
      {
        id: 'mentor-3',
        name: 'Mentor Name Placeholder',
        designation: 'Designation Pending Verification',
        photo: null,
        linkedinUrl: null,
      },
      {
        id: 'mentor-4',
        name: 'Mentor Name Placeholder',
        designation: 'Designation Pending Verification',
        photo: null,
        linkedinUrl: null,
      },
      {
        id: 'mentor-5',
        name: 'Mentor Name Placeholder',
        designation: 'Designation Pending Verification',
        photo: null,
        linkedinUrl: null,
      },
      {
        id: 'mentor-6',
        name: 'Mentor Name Placeholder',
        designation: 'Designation Pending Verification',
        photo: null,
        linkedinUrl: null,
      },
    ],
  },
};
