import Profile from '../models/Profile.js';
import Project from '../models/Project.js';
import Skill from '../models/Skill.js';
import Experience from '../models/Experience.js';
import Achievement from '../models/Achievement.js';
import PortfolioKnowledge from '../models/PortfolioKnowledge.js';
import { isDBConnected } from '../config/database.js';
import { normalizeToEnglishSearchQuery } from './aiLanguageService.js';
import {
  cosineSimilarity,
  ensureDocumentEmbeddings,
  generateMultilingualEmbedding,
} from './aiEmbeddingsService.js';

/**
 * Authoritative verified baseline portfolio snapshot.
 * Used directly when MongoDB is warming up or offline, and merged with DB docs when online.
 * Zero invented facts, zero unverified figures.
 */
const VERIFIED_KNOWLEDGE = {
  profile: {
    name: 'Akilesh A',
    title: '3rd Year M.Sc. Software Systems Student',
    roleLine: '3rd Year M.Sc. Software Systems Student | Full-Stack & AI/ML',
    college: 'Coimbatore Institute of Technology (CIT)',
    degree: 'Five-Year Integrated M.Sc. in Software Systems (2024–2029 Expected)',
    cgpa: '6.89 / 10.0 (up to 4th Semester)',
    location: 'Coimbatore, Tamil Nadu, India',
    availability: 'Open to Internship Opportunities (2026)',
    email: 'akileshanand302006@gmail.com',
    phone: '+91 9361314903',
    github: 'https://github.com/akileshanand302006-sketch',
    portfolioRepo:
      'https://github.com/akileshanand302006-sketch/Akilesh-A-Software-Systems-Portfolio',
    linkedin: 'https://www.linkedin.com/in/akilesh-a-37444a320',
    leetcode: 'https://leetcode.com/u/Akilesh303/',
    livePortfolio: 'https://akilesha-portfolio.netlify.app/',
    bio: 'I am a 3rd year Integrated M.Sc. Software Systems student at Coimbatore Institute of Technology (2024–2029). I build practical applications combining engineering fundamentals, full-stack web platforms, AI/ML document and telemetry pipelines, custom networking protocols, and low-level systems integration.',
    stats: [
      { label: 'Projects Engineered', value: '8' },
      { label: 'Core Technologies', value: '25+' },
      { label: 'Problems Solved', value: '150+' },
      { label: 'Integrated M.Sc. Track', value: '5 Yrs' },
    ],
  },
  projects: [
    {
      id: 1,
      slug: 'civiora',
      number: '01',
      title: 'Civiora — Intelligent Civic Issue Reporting Platform',
      shortTitle: 'Civiora',
      year: '2026',
      category: 'Full Stack | Civic Tech & AI Intelligence',
      filterCategories: ['Full Stack', 'AI / ML', 'Web Development'],
      description:
        'A civic reporting platform designed to capture location-based public issues, organize citizen reports, and streamline issue management through centralized workflows.',
      problem:
        'Traditional municipal issue reporting suffers from disconnected channels, missing geographic context, duplicate tickets, and limited visibility into resolution progress.',
      solution:
        'Unifies a React + TypeScript + Three.js + Mapbox GL interface with a Node.js/Express + Socket.IO + MongoDB backend and a FastAPI + OpenCV AI microservice for structured triage and urban visualization.',
      architecture:
        'React 18 + TypeScript + Mapbox GL / Three.js -> Express + Socket.IO + MongoDB backend <-> FastAPI + OpenCV AI service.',
      technologies: [
        'React',
        'TypeScript',
        'Three.js',
        'Node.js',
        'Express.js',
        'FastAPI',
        'MongoDB',
        'Socket.IO',
        'Mapbox GL',
        'OpenCV',
        'Docker',
      ],
      features: [
        'Location-aware civic issue submission with map coordinates',
        'Role-based dashboards for citizens, officers, managers, and field workers',
        'Centralized triage, assignment, and resolution status tracking',
        'Real-time operational updates via Socket.IO',
        'AI-assisted image analysis and FastAPI service integration',
        '3D urban spatial visualization powered by Three.js',
      ],
      image: '/projects/civiora.jpg',
      github:
        'https://github.com/akileshanand302006-sketch/Civiora-AI-Powered-Civic-Intelligence-Urban-Resilience-Platform',
      demo: 'https://civioraai.vercel.app/',
    },
    {
      id: 2,
      slug: 'certinexus-ai',
      number: '02',
      title:
        'CertiNexus AI — Intelligent Student Digital Portfolio & Certificate Intelligence Platform',
      shortTitle: 'CertiNexus AI',
      year: '2026',
      category: 'Artificial Intelligence | Machine Learning | Full Stack',
      filterCategories: ['AI / ML', 'Full Stack', 'Data & Analytics'],
      description:
        'An AI-powered document intelligence platform that extracts, classifies, and organizes information from academic certificates, resumes, and student records into searchable digital portfolios.',
      problem:
        'Students accumulate academic certificates, marksheets, resumes, and event records across scattered files, making skill attribution, categorization, and searchable portfolio creation tedious and manual.',
      solution:
        'Combines OCR text recognition pipelines (CRAFT, CRNN, BiLSTM, CTC), TF-IDF feature engineering, and supervised ML classification (Logistic Regression, LinearSVC, MultinomialNB with GridSearchCV) inside a FastAPI + React 19 + MongoDB Atlas architecture.',
      architecture:
        'React 19 + Vite frontend -> FastAPI REST & ML inference backend -> EasyOCR / OpenCV / CRAFT-CRNN-BiLSTM-CTC text extraction -> TF-IDF & Scikit-learn 11-class classifier -> MongoDB Atlas portfolio store.',
      technologies: [
        'React 19',
        'Vite',
        'FastAPI',
        'Python',
        'MongoDB Atlas',
        'OCR',
        'CRAFT',
        'CRNN',
        'BiLSTM',
        'CTC',
        'Scikit-learn',
        'NLP',
        'TF-IDF',
        'Logistic Regression',
        'LinearSVC',
        'MultinomialNB',
        'GridSearchCV',
      ],
      features: [
        'Intelligent multi-class document classification across student achievement categories',
        'Certificate, resume, marksheet, result, and timetable information extraction',
        'OCR-based text recognition for scanned Indian academic documents',
        'Automated student digital profile generation',
        'Named entity extraction for issuers, dates, and credentials',
        'Explainable ML classification confidence & term attribution',
      ],
      image: '/projects/certinexus-ai.jpg',
      github:
        'https://github.com/akileshanand302006-sketch/CertiNexus-AI-Intelligent-Student-Digital-Portfolio-Certificate-Intelligence-Platform',
      demo: '',
    },
    {
      id: 3,
      slug: 'routeveda',
      number: '03',
      title: 'RouteVeda — Smart Travel Planning Platform',
      shortTitle: 'RouteVeda',
      year: '2026',
      category: 'Full Stack | Geospatial Intelligence',
      filterCategories: ['Full Stack', 'Web Development', 'Data & Analytics'],
      description:
        'A location-aware travel discovery platform that combines geospatial search, destination recommendations, and multi-stop itinerary planning for smarter journeys.',
      problem:
        'Travelers struggle with fragmented itinerary tools and lack proximity-aware discovery across India’s diverse states, attractions, and budget constraints.',
      solution:
        'Engineered an Angular & TypeScript web platform backed by Node.js, Express, PostgreSQL, and PostGIS spatial indexing, integrating Google Places and Wikimedia Commons APIs for rich destination intelligence.',
      architecture:
        'Angular + TypeScript frontend -> Node.js / Express REST API -> PostgreSQL + PostGIS spatial queries -> Google Places & Wikimedia Commons.',
      technologies: [
        'Angular',
        'TypeScript',
        'Node.js',
        'Express.js',
        'PostgreSQL',
        'PostGIS',
        'REST APIs',
        'Bootstrap 5',
      ],
      features: [
        'Destination discovery across Indian states and union territories',
        'Location-aware search and PostGIS geospatial proximity queries',
        'Multi-stop route planning and interactive trip itinerary management',
        'Real-time budget estimation module for planned journeys',
        'Wishlist saving, user reviews, and personalized recommendations',
        'JWT-authenticated user profiles and dark/light Liquid Glass UI',
      ],
      image: '/projects/tripforge.png',
      github:
        'https://github.com/akileshanand302006-sketch/RouteVeda-Intelligent-Travel-Discovery-Adventure-Planner',
      demo: 'https://routeveda.netlify.app',
    },
    {
      id: 4,
      slug: 'finvisiq',
      number: '04',
      title: 'FinvisIQ — Personal Finance Management Platform',
      shortTitle: 'FinvisIQ',
      year: '2026',
      category: 'Full Stack | Enterprise Java & Analytics',
      filterCategories: ['Full Stack', 'Data & Analytics'],
      description:
        'A comprehensive financial management application for tracking expenses, planning budgets, monitoring savings, and analyzing investments through interactive financial insights.',
      problem:
        'Individuals lack unified personal finance software that bridges responsive web dashboards and native desktop workflows over a single reliable financial engine.',
      solution:
        'Built a unified Java 21 Spring Boot REST API connected to Aiven cloud MySQL on Railway, serving both a web dashboard and a native JavaFX desktop client for ledger tracking, SIP projections, and automated spending insights.',
      architecture:
        'JavaFX Desktop Client + Web Client -> Spring Boot 3 REST API (Railway) -> JDBC / TLS -> Aiven Cloud MySQL.',
      technologies: [
        'Java 21',
        'Spring Boot',
        'JavaFX',
        'MySQL',
        'REST APIs',
        'Aiven MySQL',
        'Railway',
      ],
      features: [
        'Income and expense transaction management with categorization',
        'Financial analytics, savings rate tracking, and category distribution',
        'Automated spending alerts, budget warnings, and financial health metrics',
        'SIP & wealth projection planner with compound growth calculations',
        'Unified Spring Boot REST API shared across web and JavaFX clients',
        'Structured financial report exports and cloud MySQL persistence',
      ],
      image: '/projects/finora.png',
      github:
        'https://github.com/akileshanand302006-sketch/FinvisIQ-Personal-Finance-Intelligence-Platform',
      demo: 'https://finvis.netlify.app/',
    },
    {
      id: 5,
      slug: 'netsync',
      number: '05',
      title:
        'NetSync — Intelligent Cross-Device State Continuity & Distributed Synchronization Platform',
      shortTitle: 'NetSync',
      year: '2026',
      category: 'Networking & Systems | Distributed Systems',
      filterCategories: ['Networking & Systems', 'Full Stack'],
      description:
        'A distributed synchronization platform that seamlessly transfers application states across devices using custom networking protocols, delta synchronization, and conflict resolution.',
      problem:
        'Maintaining live application state across desktop, browser, and mobile devices often relies solely on slow cloud polling, wasting bandwidth on full state snapshots and risking concurrent edit conflicts.',
      solution:
        'Implements a Python AsyncIO networking core with custom length-prefixed binary framing, TCP/UDP transport, WebSocket relay via FastAPI, field-level delta diffing, and monotonic revision conflict resolution backed by PostgreSQL.',
      architecture:
        'React / Vite web client & extension -> Python AsyncIO TCP/UDP socket engine + FastAPI WebSocket state broker -> Delta Engine & Conflict Resolver -> PostgreSQL persistence.',
      technologies: [
        'Python',
        'FastAPI',
        'React 19',
        'Vite',
        'TCP',
        'UDP',
        'AsyncIO',
        'WebSockets',
        'PostgreSQL',
        'Distributed Systems',
      ],
      features: [
        'Cross-device state synchronization & session handoff',
        'Local peer discovery and connection management',
        'Custom binary-framed network data transfer',
        'Field-level delta synchronization to reduce payload overhead',
        'Monotonic revision-based conflict resolution',
        'Transfer telemetry and RTT latency monitoring',
      ],
      image: '/projects/netsync.jpg',
      github:
        'https://github.com/akileshanand302006-sketch/NetSync-Intelligent-Cross-Device-State-Continuity-and-Distributed-Synchronization-Platform',
      demo: 'https://netsync-intelligent.vercel.app/',
    },
    {
      id: 6,
      slug: 'quoteverse',
      number: '06',
      title: 'QuoteVerse — A Universe of Inspiration',
      shortTitle: 'QuoteVerse',
      year: '2026',
      category: 'Web Development | Full Stack',
      filterCategories: ['Web Development', 'Full Stack'],
      description:
        'An immersive quote discovery platform featuring curated collections, personalized exploration, bookmarking, and seamless quote sharing across diverse categories.',
      problem:
        'Static quote lists fail to offer interactive discovery, personalized mood filtering, audio accessibility, or creative sharing tools.',
      solution:
        'Built a responsive React 19 + Vite application backed by Node.js, Express, and MySQL with mood-based filtering, Quote Roulette, Quote Studio card exports, Web Speech read-aloud, and Web Share API integration.',
      architecture:
        'React 19 + Vite + React Router -> Express.js REST API -> MySQL quote catalog + localStorage favorites & history.',
      technologies: [
        'React 19',
        'Vite',
        'REST APIs',
        'Node.js',
        'Express.js',
        'MySQL',
        'Bootstrap 5',
        'Web Share API',
      ],
      features: [
        'Curated collections across 11 topics',
        'Mood-based quote exploration, smart search, and author filters',
        'Daily Quote Challenge and Quote Roulette discovery wheel',
        'Quote Studio for typography customization and export',
        'Read-aloud synthesis via Web Speech API and native Web Share API',
      ],
      image: '/projects/quoteverse.png',
      github:
        'https://github.com/akileshanand302006-sketch/QuoteVerse-A-Universe-of-Inspiration',
      demo: '',
    },
    {
      id: 7,
      slug: 'velopulse-ai',
      number: '07',
      title: 'VeloPulseAI — AI-Powered Vehicle Intelligence',
      shortTitle: 'VeloPulseAI',
      year: '2026',
      category: 'AI / ML | Predictive Maintenance Prototype',
      filterCategories: ['AI / ML', 'Data & Analytics'],
      description:
        'A vehicle intelligence prototype exploring machine learning and sensor-data analytics to identify potential vehicle issues and support predictive maintenance.',
      problem:
        'Unexpected mechanical breakdowns raise safety risks and repair costs when early degradation patterns in multi-sensor vehicle telemetry go unnoticed.',
      solution:
        'Developed collaboratively as a multidisciplinary team prototype for the Smart India Hackathon 2026 Internal Round, applying Python data preprocessing, feature engineering, and Scikit-learn predictive models to analyze vehicle telemetry indicators.',
      architecture:
        'Multi-sensor telemetry ingestion -> Pandas & NumPy preprocessing -> Feature engineering & anomaly detection -> Predictive maintenance indicators.',
      technologies: [
        'Python',
        'Machine Learning',
        'Scikit-learn',
        'Pandas',
        'NumPy',
        'Predictive Analytics',
        'Vehicle Telematics',
      ],
      features: [
        'Team prototype built for Smart India Hackathon 2026 — Internal Round',
        'Multi-sensor vehicle telemetry preprocessing and normalization',
        'Feature engineering for anomalous mechanical pattern identification',
        'Time-series degradation indicator exploration',
        'Component health diagnostic summaries for predictive maintenance',
      ],
      image: '',
      github: '',
      demo: '',
      badgeNote: 'Team Prototype · SIH 2026 Internal',
    },
    {
      id: 8,
      slug: 'smart-hospital-bed-management',
      number: '08',
      title: 'Smart Hospital Bed Management System',
      shortTitle: 'Smart Hospital',
      year: '2026',
      category: 'Networking & Systems | Web Integration',
      filterCategories: ['Networking & Systems', 'Full Stack'],
      description:
        'A healthcare resource management system that monitors bed occupancy, streamlines patient admissions, prioritizes ICU allocation, and visualizes hospital capacity in real time.',
      problem:
        'High-urgency hospital admissions require deterministic priority triage and immediate ward allocation without manual logging bottlenecks.',
      solution:
        'Bridged an 8086 Assembly core allocation engine (running in EMU8086 via structured File I/O handshakes) with a PHP + MySQL backend and an AJAX-driven JavaScript dashboard featuring automatic PHP fallback.',
      architecture:
        'Browser / AJAX UI -> PHP middleware & MySQL DB <-> File I/O bridge (input.txt / output.txt / hospital.txt) <-> 8086 Assembly allocation core (EMU8086).',
      technologies: [
        '8086 Assembly',
        'EMU8086',
        'PHP',
        'MySQL',
        'JavaScript',
        'HTML5',
        'CSS3',
        'File I/O',
      ],
      features: [
        'Priority-based patient triage (Critical, Serious, Normal) & automated bed allocation',
        '8086 Assembly core allocation engine with deterministic ward assignment',
        'ICU, Private, Semi-Private, General ward, oxygen, and doctor tracking',
        'Bi-directional file-based ASM bridge (input.txt / output.txt) with PHP fallback',
        'Real-time AJAX dashboard & ASM transaction audit log',
      ],
      image: '/projects/hospital.png',
      github:
        'https://github.com/akileshanand302006-sketch/Smart-Hospital-Bed-Management-System',
      demo: '',
    },
  ],
  skills: {
    categories: [
      {
        name: 'Programming Languages',
        skills: ['Python', 'C', 'C++', 'Java', 'JavaScript', 'TypeScript', '8086 Assembly'],
      },
      {
        name: 'Frontend Development',
        skills: [
          'React',
          'React 19',
          'Angular',
          'Vite',
          'HTML5',
          'CSS3',
          'Bootstrap',
          'Responsive UI',
          'Framer Motion',
          'Motion',
        ],
      },
      {
        name: 'Backend Development',
        skills: ['Node.js', 'Express.js', 'FastAPI', 'Spring Boot', 'PHP', 'REST APIs', 'WebSockets'],
      },
      {
        name: 'Databases',
        skills: ['MongoDB', 'MongoDB Atlas', 'MySQL', 'PostgreSQL', 'PostGIS', 'Neon'],
      },
      {
        name: 'Artificial Intelligence & Machine Learning',
        skills: [
          'Scikit-learn',
          'OpenCV',
          'NumPy',
          'Pandas',
          'OCR',
          'NLP',
          'TF-IDF',
          'Classification',
          'Regression',
          'CRNN',
          'BiLSTM',
          'CTC',
          'Computer Vision',
        ],
      },
      {
        name: 'Tools & Platforms',
        skills: ['Git', 'GitHub', 'VS Code', 'Linux', 'Arch Linux', 'Docker', 'Netlify', 'Render', 'Railway'],
      },
    ],
  },
  education: [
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
        'Integrated postgraduate programme focused on software engineering, computer science, programming, data structures, AI/ML, databases, and modern application development.',
    },
    {
      id: 'hsc-xii',
      number: '02',
      qualification: 'Higher Secondary Certificate (HSC) – Class XII',
      board: 'Tamil Nadu State Board',
      institution: 'Saradha Vidhyalaya Matric Hr. Sec. School',
      location: 'Pooluvapatti, Tamil Nadu',
      period: 'March 2024',
      status: 'Completed',
      metricLabel: 'Percentage',
      metricValue: '87% (522 / 600)',
      subjects: {
        'Computer Science': '100/100',
        Tamil: '98/100',
        Mathematics: '88/100',
        Chemistry: '86/100',
        Physics: '78/100',
        English: '72/100',
      },
    },
    {
      id: 'sslc-x',
      number: '03',
      qualification: 'Secondary School Leaving Certificate (SSLC) – Class X',
      board: 'Tamil Nadu State Board',
      institution: 'Saradha Vidhyalaya Matric Hr. Sec. School',
      location: 'Pooluvapatti, Tamil Nadu',
      period: 'May 2022',
      status: 'Completed',
      metricLabel: 'Percentage',
      metricValue: '88.8% (444 / 500)',
      subjects: {
        'Social Science': '96/100',
        English: '94/100',
        Science: '92/100',
        Tamil: '81/100',
        Mathematics: '81/100',
      },
    },
  ],
  journey: [
    {
      period: '2022',
      title: 'Secondary Education Completed (Class X – SSLC)',
      detail: 'Scored 444 / 500 (88.8%) at Saradha Vidhyalaya Matric Hr. Sec. School.',
    },
    {
      period: '2024',
      title: 'Higher Secondary Education Completed (Class XII – HSC)',
      detail: 'Scored 522 / 600 (87%) with 100 / 100 in Computer Science and 88 / 100 in Mathematics.',
    },
    {
      period: '2024',
      title: 'Began Integrated M.Sc. Software Systems',
      detail: 'Joined Coimbatore Institute of Technology (CIT) for the 5-year Integrated M.Sc. track.',
    },
    {
      period: '2025',
      title: 'Technical Growth & Project Development',
      detail: 'Strengthened Python, Java, DSA, Web Development, and Database Engineering.',
    },
    {
      period: '2026',
      title: 'Smart India Hackathon 2026 (Internal Round) — VeloPulseAI',
      detail: 'Developed and presented VeloPulseAI, an AI-powered vehicle intelligence team prototype.',
    },
    {
      period: '2026',
      title: 'Projects, AI & Interactive Systems Engineering',
      detail:
        'Built Civiora, CertiNexus AI, RouteVeda, FinvisIQ, NetSync, QuoteVerse, and Smart Hospital Bed Management System.',
    },
  ],
  achievements: [
    {
      id: 'oop-python',
      title: 'Object Oriented Programming using Python',
      issuer: 'Infosys Springboard',
      date: 'December 9, 2026',
      pdfUrl: '/certificates/oop-python.pdf',
      verifyUrl: 'https://verify.onwingspan.com',
    },
    {
      id: 'dsa-java',
      title: 'Data Structures and Algorithms using Java',
      issuer: 'Infosys Springboard',
      date: 'December 4, 2026',
      pdfUrl: '/certificates/dsa-java.pdf',
      verifyUrl: 'https://verify.onwingspan.com',
    },
    {
      id: 'reactjs',
      title: 'ReactJS',
      issuer: 'Infosys Springboard',
      date: 'December 4, 2026',
      pdfUrl: '/certificates/reactjs.pdf',
      verifyUrl: 'https://verify.onwingspan.com',
    },
    {
      id: 'programming-java',
      title: 'Programming using Java',
      issuer: 'Infosys Springboard',
      date: 'December 3, 2026',
      pdfUrl: '/certificates/programming-java.pdf',
      verifyUrl: 'https://verify.onwingspan.com',
    },
    {
      id: 'ml-onramp-matlab',
      title: 'Machine Learning Onramp',
      issuer: 'MathWorks Training Services',
      date: 'December 19, 2026',
      pdfUrl: '/certificates/ml-onramp-matlab.pdf',
      verifyUrl: '',
    },
    {
      id: 'prompt-engineering',
      title: 'Prompt Engineering for Developers',
      issuer: 'Infosys Springboard',
      date: 'December 18, 2026',
      pdfUrl: '/certificates/prompt-engineering.pdf',
      verifyUrl: 'https://verify.onwingspan.com',
    },
  ],
  resumes: [
    {
      id: 'sde',
      title: 'Software Development Engineer (SDE)',
      badge: 'Core Technical Profile',
      description:
        'Focused on full-stack engineering, backend architecture, REST APIs, and AI-powered applications across Civiora, CertiNexus AI, RouteVeda, and FinvisIQ.',
      highlights: [
        'Full-Stack & Backend (React.js, Angular, Node.js, FastAPI, Spring Boot)',
        'Languages & CS Core (Java, Python, TypeScript, DSA, OOPs, DBMS)',
        'Databases (PostgreSQL, PostGIS, MongoDB, MySQL, Supabase)',
        'Verified Certifications (DSA in Java, Python OOP, Core Java)',
      ],
      pdfUrl: '/resumes/Akilesh_A_SDE_Resume.pdf',
      downloadFilename: 'Akilesh-A-SDE-Resume.pdf',
      apiViewUrl: '/api/resume?type=sde&download=false',
      apiDownloadUrl: '/api/resume?type=sde&download=true',
    },
    {
      id: 'data',
      title: 'Data Science & Analytics',
      badge: 'Data & AI Profile',
      description:
        'Focused on machine learning pipelines, predictive analytics, NLP document classification, and geospatial data engineering across CertiNexus AI, Civiora, VeloPulseAI, and RouteVeda.',
      highlights: [
        'ML & NLP Pipelines (Scikit-learn, TF-IDF, Naive Bayes, Logistic Regression, SVC)',
        'Data & Telemetry Workflows (Python, SQL, Pandas, NumPy, Predictive Analytics)',
        'Geospatial & Data Modeling (PostgreSQL, PostGIS, MongoDB, MySQL)',
        'Verified Certifications (Python OOP, DSA in Java, Core Java)',
      ],
      pdfUrl: '/resumes/Akilesh_A_Data_Resume.pdf',
      downloadFilename: 'Akilesh-A-Data-Resume.pdf',
      apiViewUrl: '/api/resume?type=data&download=false',
      apiDownloadUrl: '/api/resume?type=data&download=true',
    },
    {
      id: 'ai-ml',
      title: 'AI & Machine Learning Engineer',
      badge: 'Artificial Intelligence Track',
      description:
        'Tailored for AI/ML internships featuring OCR/NLP document intelligence (CRAFT, CRNN-BiLSTM-CTC), Scikit-learn model tuning, and Prompt Engineering.',
      highlights: [
        'ML & Document AI (Scikit-learn, OCR, NLP, TF-IDF, NER, Model Evaluation)',
        'Model Pipelines (Logistic Regression, LinearSVC, MultinomialNB, GridSearchCV)',
        'AI Systems (CertiNexus AI, Civiora, RouteVeda, FinvisIQ)',
        'Verified Certifications (Prompt Engineering for Developers, Python OOP, DSA in Java)',
      ],
      pdfUrl: '/resumes/Akilesh_A_AI_ML_Resume.pdf',
      downloadFilename: 'Akilesh-A-AI-ML-Resume.pdf',
      apiViewUrl: '/api/resume?type=ai-ml&download=false',
      apiDownloadUrl: '/api/resume?type=ai-ml&download=true',
    },
  ],
};

let cache = { snapshot: null, expiresAt: 0 };

/**
 * Returns live knowledge snapshot combining MongoDB data (when connected) with verified baseline.
 */
export async function getPortfolioSnapshot() {
  const now = Date.now();
  if (cache.snapshot && cache.expiresAt > now) {
    return cache.snapshot;
  }

  const snapshot = structuredClone(VERIFIED_KNOWLEDGE);

  if (isDBConnected()) {
    try {
      const [dbProfile, dbProjects, dbSkills, dbAchievements] = await Promise.all([
        Profile.findOne().lean().catch(() => null),
        Project.find().sort({ order: 1, id: 1 }).lean().catch(() => []),
        Skill.find().lean().catch(() => []),
        Achievement.find().lean().catch(() => []),
      ]);

      if (dbProfile) {
        snapshot.profile.email = dbProfile.email || snapshot.profile.email;
        snapshot.profile.location = dbProfile.location || snapshot.profile.location;
        snapshot.profile.availability = dbProfile.availability || snapshot.profile.availability;
      }

      if (Array.isArray(dbProjects) && dbProjects.length > 0) {
        // Enrich verified projects with any live links/updates from MongoDB
        const bySlug = new Map(dbProjects.map((p) => [String(p.slug || '').toLowerCase(), p]));
        snapshot.projects = snapshot.projects.map((p) => {
          const match = bySlug.get(p.slug.toLowerCase());
          return match
            ? {
                ...p,
                github: match.github || p.github,
                demo: match.demo || p.demo,
              }
            : p;
        });
      }

      if (Array.isArray(dbSkills) && dbSkills.length > 0) {
        // Preserve canonical categories; DB records are synced from seed
        snapshot.dbSkillCount = dbSkills.length;
      }

      if (Array.isArray(dbAchievements) && dbAchievements.length > 0) {
        snapshot.dbAchievementCount = dbAchievements.length;
      }
    } catch (err) {
      console.warn('[AI KNOWLEDGE] MongoDB enrichment skipped:', err.message);
    }
  }

  cache = { snapshot, expiresAt: now + 60 * 1000 };
  return snapshot;
}

/**
 * Bilingual alias metadata for projects & domains (English · Tamil · Tanglish)
 */
const PROJECT_BILINGUAL_ALIASES = {
  civiora: ['civic issue', 'smart city', 'urban resilience', 'mapbox', 'நகராட்சி', 'குடிமை புகார்', 'civioraai'],
  'certinexus-ai': ['certificate intelligence', 'student portfolio', 'ocr', 'document intelligence', 'சான்றிதழ் மேலாண்மை', 'certificate project', 'certinexus'],
  routeveda: ['travel planner', 'smart travel', 'postgis', 'geospatial', 'பயண திட்டமிடல்', 'trip planner', 'tripforge'],
  finvisiq: ['personal finance', 'expense tracker', 'spring boot', 'javafx', 'நிதி மேலாண்மை', 'finance app', 'finora'],
  netsync: ['cross device sync', 'state continuity', 'distributed synchronization', 'tcp udp', 'சாதன ஒத்திசைவு', 'sync platform'],
  quoteverse: ['quote discovery', 'quotes app', 'inspiration quotes', 'மேற்கோள் தளம்', 'quoteverse'],
  'velopulse-ai': ['vehicle intelligence', 'sih 2026', 'smart india hackathon', 'predictive maintenance', 'வாகன நுண்ணறிவு', 'velopulse'],
  'smart-hospital-bed-management': ['hospital bed', '8086 assembly', 'emu8086', 'healthcare triage', 'மருத்துவமனை படுக்கை', 'hospital management'],
};

function levenshtein(a = '', b = '') {
  const m = a.length;
  const n = b.length;
  if (!m) return n;
  if (!n) return m;
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

function buildKnowledgeDocuments(snapshot) {
  const docs = [];

  docs.push({
    docId: 'profile:akilesh',
    category: 'profile',
    title: `${snapshot.profile.name} — ${snapshot.profile.title}`,
    content: `${snapshot.profile.bio} Location: ${snapshot.profile.location}. Availability: ${snapshot.profile.availability}. College: ${snapshot.profile.college}. Degree: ${snapshot.profile.degree}. CGPA: ${snapshot.profile.cgpa}.`,
    aliases: ['who is akilesh', 'about akilesh', 'அகிலேஷ் பற்றி', 'akilesh pathi', 'akilesh yaaru'],
    keywords: ['Akilesh A', '3rd Year', 'M.Sc. Software Systems', 'CIT', 'Coimbatore'],
    sourceLabel: 'Verified portfolio profile',
    sectionId: 'about',
    data: snapshot.profile,
    type: 'profile',
  });

  for (const p of snapshot.projects) {
    const aliases = PROJECT_BILINGUAL_ALIASES[p.slug] || [];
    docs.push({
      docId: `project:${p.slug}`,
      category: 'projects',
      title: p.title,
      content: `${p.description} Problem: ${p.problem} Solution: ${p.solution} Architecture: ${p.architecture} Technologies: ${(p.technologies || []).join(', ')}. Features: ${(p.features || []).join('; ')}.`,
      aliases: [p.shortTitle.toLowerCase(), p.slug, ...aliases],
      keywords: [...(p.technologies || []), ...(p.filterCategories || [])],
      sourceLabel: `Project documentation · ${p.shortTitle}`,
      sectionId: 'projects',
      data: p,
      type: 'project',
    });
  }

  for (const cat of snapshot.skills.categories) {
    docs.push({
      docId: `skill:${cat.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      category: 'skills',
      title: cat.name,
      content: `${cat.name}: ${cat.skills.join(', ')}`,
      aliases: ['skills', 'tech stack', 'திறன்கள்', 'technologies'],
      keywords: cat.skills,
      sourceLabel: 'Verified technical skills',
      sectionId: 'skills',
      data: cat,
      type: 'skill_category',
    });
  }

  for (const edu of snapshot.education) {
    docs.push({
      docId: `education:${edu.id}`,
      category: 'education',
      title: edu.qualification,
      content: `${edu.qualification} at ${edu.institution} (${edu.period}). Metric: ${edu.metricValue}. ${edu.description || ''}`,
      aliases: ['education', 'college', 'cgpa', 'marks', '10th', '12th', 'sslc', 'hsc', 'கல்வி', 'படிப்பு'],
      keywords: [edu.institution, edu.qualification, edu.metricValue],
      sourceLabel: 'Education profile',
      sectionId: 'experience',
      data: edu,
      type: 'education',
    });
  }

  for (const j of snapshot.journey) {
    docs.push({
      docId: `journey:${j.period}:${j.title.slice(0, 18).toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      category: 'journey',
      title: `${j.period} — ${j.title}`,
      content: `${j.period}: ${j.title}. ${j.detail}`,
      aliases: ['journey', 'timeline', 'sih 2026', 'hackathon'],
      keywords: [j.period, j.title],
      sourceLabel: 'Academic & engineering journey',
      sectionId: 'experience',
      data: j,
      type: 'journey',
    });
  }

  for (const a of snapshot.achievements) {
    docs.push({
      docId: `achievement:${a.id}`,
      category: 'achievements',
      title: a.title,
      content: `${a.title} issued by ${a.issuer} (${a.date}).`,
      aliases: ['certificates', 'achievements', 'infosys springboard', 'சான்றிதழ்'],
      keywords: [a.title, a.issuer],
      sourceLabel: 'Verified certification records',
      sectionId: 'achievements',
      data: a,
      type: 'achievement',
    });
  }

  for (const r of snapshot.resumes) {
    docs.push({
      docId: `resume:${r.id}`,
      category: 'resumes',
      title: r.title,
      content: `${r.title} (${r.badge}): ${r.description}. Highlights: ${r.highlights.join('; ')}`,
      aliases: ['resume', 'cv', 'sde resume', 'data resume', 'ரெஸ்யூம்'],
      keywords: [r.id, r.title],
      sourceLabel: 'Resume center',
      sectionId: 'resume',
      data: r,
      type: 'resume',
    });
  }

  return docs.map((d) => ({
    ...d,
    corpus: `${d.title} ${d.content} ${d.aliases.join(' ')} ${d.keywords.join(' ')}`,
  }));
}

let syncedToMongo = false;

export async function syncPortfolioKnowledgeToDB() {
  if (!isDBConnected() || syncedToMongo) return;
  try {
    const snapshot = await getPortfolioSnapshot();
    const docs = buildKnowledgeDocuments(snapshot);
    await Promise.all(
      docs.map((d) =>
        PortfolioKnowledge.updateOne(
          { docId: d.docId },
          {
            $set: {
              docId: d.docId,
              category: d.category,
              title: d.title,
              content: d.content,
              aliases: d.aliases,
              keywords: d.keywords,
              sourceLabel: d.sourceLabel,
              sectionId: d.sectionId,
              metadata: d.data,
            },
          },
          { upsert: true }
        )
      )
    );
    await ensureDocumentEmbeddings(docs);
    syncedToMongo = true;
  } catch (err) {
    console.warn('[AI KNOWLEDGE SYNC]', err.message);
  }
}

/**
 * Hybrid Retrieval (BM25-weighted lexical + bilingual aliases + optional embedding cosine similarity via RRF).
 */
export async function searchKnowledgeBase(query = '', domain = 'all', options = {}) {
  const snapshot = await getPortfolioSnapshot();
  const rawQuery = String(query || '').trim();
  const englishQuery = options.englishSearchQuery || normalizeToEnglishSearchQuery(rawQuery);
  const combinedQuery = `${rawQuery} ${englishQuery}`.toLowerCase();

  if (isDBConnected() && !syncedToMongo) {
    syncPortfolioKnowledgeToDB().catch(() => {});
  }

  const allDocs = buildKnowledgeDocuments(snapshot);
  const scopedDocs =
    domain === 'all'
      ? allDocs
      : allDocs.filter((d) => {
          if (domain === 'experience') return d.category === 'education' || d.category === 'journey';
          return d.category === domain;
        });

  const tokens = combinedQuery
    .split(/[^a-z0-9+.#\u0B80-\u0BFF]+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 1);

  // Rank 1: Weighted BM25-style lexical + bilingual alias scoring
  const lexicalScored = scopedDocs.map((doc) => {
    const titleLow = doc.title.toLowerCase();
    const corpusLow = doc.corpus.toLowerCase();
    const aliasLow = doc.aliases.join(' ').toLowerCase();

    let score = 0;
    if (!tokens.length) {
      score = 1;
    } else {
      for (const tok of tokens) {
        if (titleLow.includes(tok)) score += 3.5;
        if (aliasLow.includes(tok)) score += 3.0;
        if (corpusLow.includes(tok)) score += 1.6;
      }
      // Bonus for exact phrase alias match
      for (const alias of doc.aliases) {
        if (alias.length > 3 && combinedQuery.includes(alias.toLowerCase())) {
          score += 5;
        }
      }
    }
    return { doc, lexicalScore: score };
  });

  const lexicalRanked = [...lexicalScored]
    .filter((r) => r.lexicalScore > 0)
    .sort((a, b) => b.lexicalScore - a.lexicalScore);

  // Rank 2: Vector similarity when multilingual embedding key is configured
  let vectorRankMap = new Map();
  if (rawQuery && (process.env.GEMINI_API_KEY?.trim() || process.env.OPENAI_API_KEY?.trim())) {
    try {
      const [queryEmb, docEmbMap] = await Promise.all([
        generateMultilingualEmbedding(rawQuery),
        ensureDocumentEmbeddings(scopedDocs),
      ]);
      if (queryEmb?.vector && docEmbMap.size > 0) {
        const vecScored = scopedDocs
          .map((doc) => ({
            docId: doc.docId,
            sim: cosineSimilarity(queryEmb.vector, docEmbMap.get(doc.docId)),
          }))
          .sort((a, b) => b.sim - a.sim);
        vecScored.forEach((item, idx) => {
          if (item.sim > 0.28) {
            vectorRankMap.set(item.docId, { rank: idx + 1, sim: item.sim });
          }
        });
      }
    } catch {
      // Non-fatal fallback to lexical ranking
    }
  }

  // Reciprocal Rank Fusion (RRF, k = 60)
  const K = 60;
  const fused = new Map();
  lexicalRanked.forEach((item, idx) => {
    const rrf = 1 / (K + idx + 1);
    fused.set(item.doc.docId, {
      doc: item.doc,
      score: rrf + item.lexicalScore * 0.01,
      lexicalScore: item.lexicalScore,
      vectorSim: 0,
    });
  });

  for (const [docId, vecInfo] of vectorRankMap.entries()) {
    const doc = scopedDocs.find((d) => d.docId === docId);
    if (!doc) continue;
    const prev = fused.get(docId) || { doc, score: 0, lexicalScore: 0, vectorSim: 0 };
    prev.score += 1 / (K + vecInfo.rank);
    prev.vectorSim = vecInfo.sim;
    fused.set(docId, prev);
  }

  const matches = Array.from(fused.values())
    .sort((a, b) => b.score - a.score)
    .slice(0, 12)
    .map((m) => ({
      type: m.doc.type,
      score: m.score,
      sourceLabel: m.doc.sourceLabel,
      sectionId: m.doc.sectionId,
      data: m.doc.data,
    }));

  const citations = [];
  const seenSources = new Set();
  for (const m of matches.slice(0, 4)) {
    const key = `${m.sourceLabel}:${m.sectionId}`;
    if (!seenSources.has(key)) {
      seenSources.add(key);
      citations.push({ label: m.sourceLabel, sectionId: m.sectionId });
    }
  }

  return {
    snapshot,
    matches,
    citations,
    topScore: matches[0]?.score || 0,
  };
}

/**
 * Resolve a project by slug, id, shortTitle, bilingual alias, or fuzzy typo tolerance (Levenshtein <= 2).
 */
export function resolveProject(projects, identifier = '') {
  const raw = String(identifier || '').trim().toLowerCase();
  const key = raw.replace(/[^a-z0-9]/g, '');
  if (!raw) return null;

  // 1. Exact or substring match across slug, shortTitle, title, or bilingual aliases
  const direct = projects.find((p) => {
    const slugNorm = p.slug.toLowerCase().replace(/[^a-z0-9]/g, '');
    const shortNorm = p.shortTitle.toLowerCase().replace(/[^a-z0-9]/g, '');
    const titleNorm = p.title.toLowerCase().replace(/[^a-z0-9]/g, '');
    const aliases = PROJECT_BILINGUAL_ALIASES[p.slug] || [];
    const aliasMatch = aliases.some(
      (a) => raw.includes(a.toLowerCase()) || a.toLowerCase().replace(/[^a-z0-9]/g, '') === key
    );
    return (
      aliasMatch ||
      (key &&
        (slugNorm === key ||
          shortNorm === key ||
          titleNorm.includes(key) ||
          slugNorm.includes(key) ||
          key.includes(shortNorm)))
    );
  });
  if (direct) return direct;

  // 2. Fuzzy typo tolerance for misspelled names (e.g., "certinexuz", "civoraa", "netsink")
  if (key.length >= 4) {
    let best = null;
    let bestDist = Infinity;
    for (const p of projects) {
      const candidates = [
        p.shortTitle.toLowerCase().replace(/[^a-z0-9]/g, ''),
        p.slug.toLowerCase().replace(/[^a-z0-9]/g, ''),
      ];
      for (const cand of candidates) {
        const dist = levenshtein(key, cand);
        if (dist <= 2 && dist < bestDist) {
          bestDist = dist;
          best = p;
        }
      }
    }
    if (best) return best;
  }

  return null;
}

export default {
  getPortfolioSnapshot,
  searchKnowledgeBase,
  resolveProject,
  syncPortfolioKnowledgeToDB,
};
