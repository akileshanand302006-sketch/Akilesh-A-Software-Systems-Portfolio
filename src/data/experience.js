/* ============================================================
   EDUCATION & ACADEMIC JOURNEY DATA (2022–2026)
   Grounded strictly in verified academic & project milestones
   ============================================================ */

const educationQualifications = [
  {
    id: 'cit-msc',
    number: '01',
    qualification: 'Integrated M.Sc. Software Systems',
    programme: 'Five-Year Integrated Master of Science in Software Systems',
    institution: 'Coimbatore Institute of Technology (CIT)',
    location: 'Coimbatore, Tamil Nadu',
    period: '2024 – 2029 (Expected)',
    status: '3rd Year · Currently Pursuing',
    metricLabel: 'CGPA',
    metricValue: '6.89 / 10.0',
    metricSublabel: 'Up to 4th Semester',
    description:
      'Pursuing an integrated postgraduate programme focused on software engineering, computer science, programming, data structures, artificial intelligence, machine learning, databases, and modern application development.',
    coursework: [
      'Data Structures & Algorithms',
      'Database Management Systems',
      'Computer Networks',
      'Operating Systems',
      'Machine Learning & NLP',
      'Object-Oriented Design',
      'Microprocessor Architecture (8086)',
      'Full-Stack Web Engineering',
    ],
    subjects: null,
  },
  {
    id: 'hsc-xii',
    number: '02',
    qualification: 'Higher Secondary Certificate (HSC) – Class XII',
    programme: 'General Education · English Medium',
    board: 'Tamil Nadu State Board',
    institution: 'Saradha Vidhyalaya Matric Hr. Sec. School',
    location: 'Pooluvapatti, Tamil Nadu',
    period: 'March 2024',
    status: 'Completed',
    metricLabel: 'Percentage',
    metricValue: '87%',
    metricSublabel: 'Total Marks: 522 / 600',
    description:
      'Completed Higher Secondary education with a focus on Mathematics, Physics, Chemistry, and Computer Science, building a strong foundation for advanced studies in software systems and technology.',
    subjects: [
      { name: 'Computer Science', score: 100, max: 100 },
      { name: 'Tamil', score: 98, max: 100 },
      { name: 'Mathematics', score: 88, max: 100 },
      { name: 'Chemistry', score: 86, max: 100 },
      { name: 'Physics', score: 78, max: 100 },
      { name: 'English', score: 72, max: 100 },
    ],
  },
  {
    id: 'sslc-x',
    number: '03',
    qualification: 'Secondary School Leaving Certificate (SSLC) – Class X',
    programme: 'Secondary Education',
    board: 'Tamil Nadu State Board',
    institution: 'Saradha Vidhyalaya Matric Hr. Sec. School',
    location: 'Pooluvapatti, Tamil Nadu',
    period: 'May 2022',
    status: 'Completed',
    metricLabel: 'Percentage',
    metricValue: '88.8%',
    metricSublabel: 'Total Marks: 444 / 500',
    description:
      'Successfully completed secondary education with a strong academic foundation across languages, mathematics, and science.',
    subjects: [
      { name: 'Social Science', score: 96, max: 100 },
      { name: 'English', score: 94, max: 100 },
      { name: 'Science', score: 92, max: 100 },
      { name: 'Tamil', score: 81, max: 100 },
      { name: 'Mathematics', score: 81, max: 100 },
    ],
  },
];

// Preserved primary object alias for backwards compatibility across components
const education = {
  degree: educationQualifications[0].qualification,
  institution: educationQualifications[0].institution,
  location: educationQualifications[0].location,
  period: educationQualifications[0].period,
  status: educationQualifications[0].status,
  cgpa: educationQualifications[0].metricValue,
  cgpaNote: educationQualifications[0].metricSublabel,
  summary: educationQualifications[0].description,
  coursework: educationQualifications[0].coursework,
};

const experience = [
  {
    id: 1,
    type: 'education',
    badgeLabel: 'Academic Milestone',
    title: 'Secondary Education Completed (Class X – SSLC)',
    organization: 'Saradha Vidhyalaya Matric Hr. Sec. School · Tamil Nadu State Board',
    period: '2022',
    description:
      'Successfully completed Class X (SSLC) under the Tamil Nadu State Board, scoring 444 / 500 (88.8%) with strong fundamentals across mathematics, science, and languages.',
    technologies: ['SSLC (Class X)', '444 / 500 (88.8%)', 'Science 92/100', 'Mathematics'],
    icon: 'Award',
  },
  {
    id: 2,
    type: 'education',
    badgeLabel: 'Academic Milestone',
    title: 'Higher Secondary Education Completed (Class XII – HSC)',
    organization: 'Saradha Vidhyalaya Matric Hr. Sec. School · Tamil Nadu State Board',
    period: '2024',
    description:
      'Completed Class XII (HSC) under the Tamil Nadu State Board in the General Education (English Medium) group, scoring 522 / 600 (87%) with 100 / 100 in Computer Science and 88 / 100 in Mathematics.',
    technologies: ['HSC (Class XII)', '522 / 600 (87%)', 'Computer Science 100/100', 'Mathematics 88/100'],
    icon: 'BookOpen',
  },
  {
    id: 3,
    type: 'education',
    badgeLabel: 'Higher Education',
    title: 'Began Integrated M.Sc. Software Systems',
    organization: 'Coimbatore Institute of Technology (CIT)',
    period: '2024',
    description:
      'Joined Coimbatore Institute of Technology to pursue the five-year Integrated M.Sc. Software Systems programme, building foundations in programming, computer science, problem-solving, and software engineering.',
    technologies: ['Integrated M.Sc.', 'Programming Fundamentals', 'Computer Science', 'C / C++'],
    icon: 'GraduationCap',
  },
  {
    id: 4,
    type: 'technical',
    badgeLabel: 'Technical Growth',
    title: 'Technical Growth & Project Development',
    organization: 'Programming, Databases & Application Engineering',
    period: '2025',
    description:
      'Continued developing programming, software engineering, database architecture, and computer science skills while starting practical academic and independent software projects.',
    technologies: ['Python', 'Java', 'Data Structures', 'Algorithms', 'Web Development', 'Database Systems'],
    icon: 'Code2',
  },
  {
    id: 5,
    type: 'hackathon',
    badgeLabel: 'Hackathon Prototype',
    title: 'Smart India Hackathon 2026 (Internal Round) — VeloPulseAI',
    organization: 'VeloPulseAI · Multidisciplinary Team Prototype',
    period: '2026',
    description:
      'Participated in Smart India Hackathon 2026 (Internal Round) with VeloPulseAI, an AI-powered vehicle intelligence prototype exploring machine learning and predictive analytics.',
    technologies: ['Artificial Intelligence', 'Machine Learning', 'Predictive Analytics', 'VeloPulseAI'],
    icon: 'Cpu',
  },
  {
    id: 6,
    type: 'technical',
    badgeLabel: 'Projects & Innovation',
    title: 'Projects, AI & Interactive Systems Engineering',
    organization: 'Full-Stack, AI/ML & 3D Web Engineering',
    period: '2026',
    description:
      'Engineered real-world applications across full-stack development, AI/ML, and distributed systems — including Civiora, CertiNexus AI, RouteVeda, FinvisIQ, NetSync, QuoteVerse, and Smart Hospital Bed Management System using React Three Fiber, Three.js, GSAP, Motion, and Liquid Glass UI.',
    technologies: ['React', 'FastAPI', 'Spring Boot', 'PostgreSQL', 'React Three Fiber', 'GSAP', 'Motion', 'Distributed Systems'],
    icon: 'Brain',
  },
];

export { education, educationQualifications };
export default experience;
