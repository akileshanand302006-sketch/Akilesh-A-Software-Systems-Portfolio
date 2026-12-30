/* ============================================================
   ACHIEVEMENTS & CERTIFICATES DATA
   Verified Infosys Springboard & MathWorks Course Completion Certificates
   ============================================================ */

const BASE = import.meta.env?.BASE_URL || '/';
const cleanBase = BASE.endsWith('/') ? BASE : `${BASE}/`;

const certificates = [
  {
    id: 'oop-python',
    number: '01',
    title: 'Object Oriented Programming using Python',
    issuer: 'Infosys Springboard',
    completedDate: 'December 9, 2026',
    issuedDate: 'December 9, 2026',
    category: 'Python · OOP',
    accent: '#D6B779',
    description:
      'Course completion certification from Infosys Springboard covering object-oriented design principles, encapsulation, inheritance, polymorphism, and modular software architecture in Python.',
    highlights: ['Classes & Objects', 'Inheritance & Polymorphism', 'Modular Architecture'],
    coverImage: `${cleanBase}certificates/oop-python.png`,
    pdfUrl: `${cleanBase}certificates/oop-python.pdf`,
    verifyUrl: 'https://verify.onwingspan.com',
  },
  {
    id: 'dsa-java',
    number: '02',
    title: 'Data Structures and Algorithms using Java',
    issuer: 'Infosys Springboard',
    completedDate: 'December 4, 2026',
    issuedDate: 'December 9, 2026',
    category: 'Java · DSA',
    accent: '#6C9B83',
    description:
      'Course completion certification from Infosys Springboard focused on linear and hierarchical data structures, recursion, searching, sorting, and algorithmic complexity analysis in Java.',
    highlights: ['Trees & Graphs', 'Sorting & Searching', 'Algorithmic Complexity'],
    coverImage: `${cleanBase}certificates/dsa-java.png`,
    pdfUrl: `${cleanBase}certificates/dsa-java.pdf`,
    verifyUrl: 'https://verify.onwingspan.com',
  },
  {
    id: 'reactjs',
    number: '03',
    title: 'ReactJS',
    issuer: 'Infosys Springboard',
    completedDate: 'December 4, 2026',
    issuedDate: 'December 4, 2026',
    category: 'Frontend · React',
    accent: '#D6B779',
    description:
      'Course completion certification from Infosys Springboard covering component-driven UI engineering, React hooks, state management, declarative rendering, and scalable frontend workflows.',
    highlights: ['Component Design', 'Hooks & State', 'Declarative UI'],
    coverImage: `${cleanBase}certificates/reactjs.png`,
    pdfUrl: `${cleanBase}certificates/reactjs.pdf`,
    verifyUrl: 'https://verify.onwingspan.com',
  },
  {
    id: 'programming-java',
    number: '04',
    title: 'Programming using Java',
    issuer: 'Infosys Springboard',
    completedDate: 'December 3, 2026',
    issuedDate: 'December 3, 2026',
    category: 'Core Java',
    accent: '#A98555',
    description:
      'Course completion certification from Infosys Springboard covering core Java programming fundamentals, control structures, exception handling, collections, and object-oriented execution.',
    highlights: ['Core Java Syntax', 'Exception Handling', 'Collections API'],
    coverImage: `${cleanBase}certificates/programming-java.png`,
    pdfUrl: `${cleanBase}certificates/programming-java.pdf`,
    verifyUrl: 'https://verify.onwingspan.com',
  },
  {
    id: 'ml-onramp-matlab',
    number: '05',
    title: 'Machine Learning Onramp',
    issuer: 'MathWorks Training Services',
    completedDate: 'December 19, 2026',
    issuedDate: 'December 19, 2026',
    category: 'MATLAB · ML',
    accent: '#6C9B83',
    description:
      '100% completion of the self-paced MathWorks Training Services Machine Learning Onramp course (2 hours), covering supervised learning workflows, classification, regression, and clustering in MATLAB.',
    highlights: ['Supervised Learning', 'MATLAB Workflows', 'Classification & Clustering'],
    coverImage: `${cleanBase}certificates/ml-onramp-matlab.png`,
    pdfUrl: `${cleanBase}certificates/ml-onramp-matlab.pdf`,
    verifyUrl: '',
  },
  {
    id: 'prompt-engineering',
    number: '06',
    title: 'Prompt Engineering for Developers',
    issuer: 'Infosys Springboard',
    completedDate: 'December 18, 2026',
    issuedDate: 'December 18, 2026',
    category: 'AI · Prompting',
    accent: '#D6B779',
    description:
      'Course completion certification from Infosys Springboard focused on structured prompting patterns, iterative refinement, and applying prompt engineering in developer workflows.',
    highlights: ['Structured Prompting', 'Developer Workflows', 'LLM Interaction'],
    coverImage: `${cleanBase}certificates/prompt-engineering.png`,
    pdfUrl: `${cleanBase}certificates/prompt-engineering.pdf`,
    verifyUrl: 'https://verify.onwingspan.com',
  },
];

export default certificates;
