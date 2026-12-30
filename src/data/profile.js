/* ============================================================
   PROFILE — Personal & Academic Information
   ============================================================ */
const BASE = import.meta.env.BASE_URL || '/';
const cleanBase = BASE.endsWith('/') ? BASE : `${BASE}/`;

const profile = {
  /* ── Identity ── */
  name: 'Akilesh A',
  firstName: 'Akilesh',
  lastName: 'A',
  roleLine: '3rd Year M.Sc. Software Systems Student | Full-Stack & AI/ML',
  title: '3rd Year M.Sc. Software Systems Student',
  heroHeadline: 'Engineering Ideas Into Intelligent Digital Experiences.',
  heroSubline:
    'Building intelligent applications, scalable systems, and immersive digital experiences as a 3rd year Integrated M.Sc. Software Systems student.',
  college: 'Coimbatore Institute of Technology',
  degree: '3rd Year Integrated M.Sc. in Software Systems (2024–2029)',
  tagline:
    '3rd Year Integrated M.Sc. Software Systems Student at CIT Coimbatore — building full-stack applications, AI/ML intelligence platforms, computer networks, and low-level systems.',

  /* ── Detailed Bio for About Section ── */
  bio: `I am a 3rd year Integrated M.Sc. Software Systems student at Coimbatore Institute of Technology (2024–2029). I enjoy developing practical applications that combine engineering fundamentals, modern technologies, and intuitive user experiences — spanning full-stack web platforms, AI/ML document and telemetry pipelines, custom networking protocols, and low-level systems integration.`,

  /* ── About Highlights ── */
  highlights: [
    '3rd Year M.Sc. Software Systems (2024–2029)',
    'Coimbatore Institute of Technology',
    'Coimbatore, Tamil Nadu, India',
    'Full-Stack, AI/ML & Systems',
  ],

  /* ── Academic & Technical Interests ── */
  interests: [
    'Software Engineering',
    'Full-Stack Development',
    'Artificial Intelligence and Machine Learning',
    'Computer Networks',
    'Systems Programming',
    'Backend Architecture',
    'Data Science',
  ],

  /* ── Statistics (shown in About section) ── */
  stats: [
    { label: 'Projects Engineered', value: 8, suffix: '' },
    { label: 'Core Technologies', value: 25, suffix: '+' },
    { label: 'Problems Solved', value: 150, suffix: '+' },
    { label: 'Integrated M.Sc. Track', value: 5, suffix: ' Yrs' },
  ],

  /* ── Contact ── */
  email: 'akileshanand302006@gmail.com',
  phone: '+91 9361314903',
  location: 'Coimbatore, Tamil Nadu, India',
  availability: 'Open to Internship Opportunities (2026)',

  profileImage: `${cleanBase}profile.jpg`,
  resumePath: `${cleanBase}resumes/Akilesh_A_SDE_Resume.pdf`,
  dataResumePath: `${cleanBase}resumes/Akilesh_A_Data_Resume.pdf`,
  aiResumePath: `${cleanBase}resumes/Akilesh_A_AI_ML_Resume.pdf`,

  /* ── Social / Developer Links ── */
  github: 'https://github.com/akileshanand302006-sketch',
  portfolioRepo: 'https://github.com/akileshanand302006-sketch/Akilesh-A-Software-Systems-Portfolio',
  linkedin: 'https://www.linkedin.com/in/akilesh-a-37444a320',
  leetcode: 'https://leetcode.com/u/Akilesh303/',
};

export default profile;
