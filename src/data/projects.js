/* ============================================================
   PROJECTS DATA — VERIFIED 8-PROJECT COLLECTION
   Strict Order:
   1. Civiora
   2. CertiNexus AI
   3. RouteVeda
   4. FinvisIQ
   5. NetSync
   6. QuoteVerse
   7. VeloPulseAI
   8. Smart Hospital Bed Management System
   ============================================================ */

const projects = [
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
    visualType: 'civiora',
    github:
      'https://github.com/akileshanand302006-sketch/Civiora-AI-Powered-Civic-Intelligence-Urban-Resilience-Platform',
    demo: 'https://civioraai.vercel.app/',
    featured: true,
    color: '#D6B779',
  },
  {
    id: 2,
    slug: 'certinexus-ai',
    number: '02',
    title: 'CertiNexus AI — Intelligent Student Digital Portfolio & Certificate Intelligence Platform',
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
      'Skills and academic information categorization',
      'Multiple document format support (PDF & images)',
      'Explainable ML classification confidence & term attribution',
    ],
    image: '/projects/certinexus-ai.jpg',
    visualType: 'certinexus',
    github:
      'https://github.com/akileshanand302006-sketch/CertiNexus-AI-Intelligent-Student-Digital-Portfolio-Certificate-Intelligence-Platform',
    demo: '',
    featured: true,
    color: '#D6B779',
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
    visualType: 'routeveda',
    github:
      'https://github.com/akileshanand302006-sketch/RouteVeda-Intelligent-Travel-Discovery-Adventure-Planner',
    demo: 'https://routeveda.netlify.app',
    featured: true,
    color: '#6C9B83',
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
    visualType: 'finvisiq',
    github:
      'https://github.com/akileshanand302006-sketch/FinvisIQ-Personal-Finance-Intelligence-Platform',
    demo: 'https://finvis.netlify.app/',
    featured: true,
    color: '#C8CDD4',
  },
  {
    id: 5,
    slug: 'netsync',
    number: '05',
    title: 'NetSync — Intelligent Cross-Device State Continuity & Distributed Synchronization Platform',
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
      'Continuous state continuity across connected clients',
      'Monotonic revision-based conflict resolution',
      'Transfer telemetry and RTT latency monitoring',
      'Network-aware LAN direct vs. WebSocket fallback communication',
    ],
    image: '/projects/netsync.jpg',
    visualType: 'netsync',
    github:
      'https://github.com/akileshanand302006-sketch/NetSync-Intelligent-Cross-Device-State-Continuity-and-Distributed-Synchronization-Platform',
    demo: 'https://netsync-intelligent.vercel.app/',
    featured: true,
    color: '#6C9B83',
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
      'Curated collections across Motivation, Success, Life, Wisdom, Technology, Leadership, Happiness, Friendship, Love, Study, and Creativity',
      'Mood-based quote exploration, smart search, and author filters',
      'Daily Quote Challenge and Quote Roulette discovery wheel',
      'Quote Studio for typography customization and export',
      'Read-aloud synthesis via Web Speech API and native Web Share API',
      'Favorites bookmarking and exploration history',
    ],
    image: '/projects/quoteverse.png',
    visualType: 'quoteverse',
    github:
      'https://github.com/akileshanand302006-sketch/QuoteVerse-A-Universe-of-Inspiration',
    demo: '',
    featured: true,
    color: '#A98555',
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
    visualType: 'velopulse',
    github: '',
    demo: '',
    featured: true,
    badgeNote: 'Team Prototype · SIH 2026 Internal',
    color: '#D6B779',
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
      'Patient admission, discharge, and emergency batch admission workflows',
      'Bi-directional file-based ASM bridge (input.txt / output.txt) with PHP fallback',
      'Real-time AJAX dashboard & ASM transaction audit log',
    ],
    image: '/projects/hospital.png',
    visualType: 'hospital',
    github:
      'https://github.com/akileshanand302006-sketch/Smart-Hospital-Bed-Management-System',
    demo: '',
    featured: true,
    color: '#6C9B83',
  },
];

export default projects;
