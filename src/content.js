// Every word and link on the home page lives here.

export const profile = {
  name: 'Jacob Nguyen',
  email: 'jacobptnguyen@gmail.com',
  github: 'https://github.com/jacobptnguyen',
  linkedin: 'https://www.linkedin.com/in/jacob-nguyen-138267262/',
  resume: '/Jacob_Nguyen_resume.pdf',
  photo: { src: '/images/profile.jpg', alt: 'Jacob Nguyen' },
}

export const hero = {
  lead: 'I build for real people with ',
  highlight: 'real problems',
  tail: '.',
  sub: 'And I can explain every decision behind it. UC Davis CS grad, interning at Aprentech, VettyFilms, and Think Round.',
}

export const education = {
  school: 'University of California, Davis',
  degree: 'B.S. Computer Science, Minor in Statistics',
  gpa: '3.59',
  graduated: 'Graduated Jun 2026',
  coursework: [
    'Machine Learning',
    'Artificial Intelligence',
    'Statistical Data Science',
    'Database Systems',
    'Data Structures',
    'Algorithm Design & Analysis',
    'Object-Oriented Programming',
    'Operating Systems',
  ],
}

export const experience = [
  {
    role: 'Software Engineer Intern',
    company: 'Aprentech',
    logo: '/images/logos/aprentech.png',
    location: 'Greenfield, CA (Remote)',
    dates: 'Oct 2026 – Present',
    bullets: [
      'Redesigned the account onboarding flow, cutting the verification steps before first use of the core service from **4 to 2** and replacing access checks duplicated across web and mobile API endpoints with one shared server-side helper that still works with older app builds',
      'Restructured the backend by splitting monolithic route and service files into focused modules with no change in behavior, enforcing account-status checks across web and mobile APIs, and moving legacy URLs to clean routes with method-preserving redirects',
      'Rebuilt the frontend on a shared design system with reusable components, bilingual English/Spanish support, and accessibility features, and cut site image weight **88%** to speed up page loads',
    ],
  },
  {
    role: 'Full Stack Engineer Intern',
    company: 'VettyFilms',
    logo: '/images/logos/vettyfilms.png',
    location: 'Monterey, CA (Remote)',
    dates: 'Oct 2026 – Present',
    bullets: [
      'Develop and maintain full-stack features for an open-beta platform connecting filmmakers with freelance creative professionals',
      "Redesigned the platform's user interface to a new design system, delivering a consistent experience across the entire site",
      'Strengthened the reliability and security of payment, hiring, and account workflows by identifying issues through independent code audits and resolving them with tested fixes',
    ],
  },
  {
    role: 'Gen AI + Full Stack Intern',
    company: 'Think Round',
    logo: '/images/logos/thinkround.png',
    location: 'San Francisco, CA (Remote)',
    dates: 'Aug 2026 – Present',
    bullets: [
      "Reviewed and merged **3** teammates' PRs as full stack co-lead, triaging a **25-finding** production code review into per-person sub-issues grouped by shared files to avoid merge conflicts",
      'Hardened public form APIs with IP-based rate limiting and correct HTTP error semantics (400/404/429), and patched critical Next.js CVEs',
      "Nearly quadrupled the AI agent platform's guardrail tests from **14 to 55** by adding Pydantic schema validation that swaps malformed LLM responses for a safe fallback, **15** end-to-end misuse tests for harmful requests and prompt injection, a **19-case** regression set, and a first LLM-judge baseline for two chatbots",
    ],
    link: {
      label: '8 merged PRs on GitHub',
      href: 'https://github.com/search?q=org%3AThink-Round-Inc+author%3Ajacobptnguyen+is%3Apr+is%3Amerged&type=pullrequests',
    },
  },
  {
    role: 'Open Source Contributor',
    company: 'freeCodeCamp',
    logo: '/images/logos/freecodecamp.svg',
    location: 'Remote',
    dates: 'Aug 2026 – Oct 2026',
    bullets: [
      'Fixed **4** freeCodeCamp curriculum workshops and labs (JavaScript and TypeScript) by replacing brittle regex/string-matching test assertions with behavior- and AST-based checks, so arrow functions and alternate styles pass without weakening test rigor',
      "Corrected inaccurate DAG, disconnected-graph, binary-search-tree, and priority-queue definitions in freeCodeCamp's Graphs and Trees review, and added missing coverage of BFS/DFS mechanics, adjacency list vs. matrix complexity, shortest paths, tries, and array-backed heaps",
    ],
    link: {
      label: '6 merged PRs on GitHub',
      href: 'https://github.com/freeCodeCamp/freeCodeCamp/pulls?q=is%3Apr+author%3Ajacobptnguyen+is%3Amerged',
    },
  },
  {
    role: 'IT Intern',
    company: 'Hartnell College',
    logo: '/images/logos/hartnell.png',
    location: 'Salinas, CA',
    dates: 'Aug 2026 – Present',
    bullets: [
      'Resolved **50+** IT support requests from students and staff by phone and live chat, including password resets, MFA setup and troubleshooting, account lockouts, and campus badge access',
      'Triaged incoming requests in real time, resolving routine issues directly and escalating the rest with the diagnostic context needed for a coworker to continue without starting over',
    ],
  },
  {
    role: 'Machine Learning Researcher',
    company: 'PRISM ML Lab, UC Davis',
    logo: '/images/logos/ucdavis.png',
    location: 'Davis, CA (Remote)',
    dates: 'Oct – Dec 2025',
    bullets: [
      'Designed **4** LLM evaluation tasks that Gemini 2.5 failed, each with a Python verification script, a computed ground truth, and an analysis of the error, catching invented data rows, malformed fields, and correct code paired with wrong reported output',
      'Wrote **7** test questions to evaluate a RAG marketing agent on Mistral-7B and Gemini 2.0 Flash, covering competitor analysis, market trends, and target audiences across three startup scenarios',
    ],
  },
  {
    role: 'Software Engineer Intern',
    company: 'Monterey Peninsula College',
    logo: '/images/logos/mpc.png',
    location: 'Monterey, CA',
    dates: 'Jun – Jul 2024',
    bullets: [
      'Built a data visualization tool in Component Pascal (BlackBox Framework) parsing arbitrary CSVs into a linked-list structure, dynamically rendering histograms',
      'Designed a binning algorithm for multi-histogram rendering, mentored by an industry mentor at Applied Solar Energy',
    ],
    image: {
      src: '/images/mpc-data-viz-poster.jpg',
      alt: 'NSF / C6-LSAMP research poster: "Data Visualization in an Object Oriented Pascal Based Language" by Jacob Nguyen and Grant McGregor, Monterey Peninsula College Computer Science Department',
      caption: 'NSF / C6-LSAMP research poster on the project',
    },
  },
]

// Ordered like the resume. `decisions` restate choices already named in the bullets.
export const projects = [
  {
    id: 'salon-calendar',
    name: 'Salon Calendar',
    category: 'Web Apps',
    stack: ['React', 'Vite', 'Tailwind CSS', 'Framer Motion', 'Supabase', 'PostgreSQL', 'Vercel'],
    bullets: [
      "Captured **300+** real appointments on one shared calendar that replaced a salon's stack of per-employee paper books, which gave no single view of the day and sat one coffee spill away from lost bookings. Syncs across every device instantly via Supabase Realtime",
      "Engineered a time parser across **36** asserted cases, so staff type appointments exactly as they write them on paper ('230 Full set', '2;30', '2:30p', 24-hour). Stored plain date and time columns instead of timestamps, since UTC conversion silently shifts a booking to the wrong day",
    ],
    decisions: [
      'One shared calendar instead of a book per employee, so the whole day is visible in one place',
      'A time parser that reads appointments the way staff already write them on paper',
      'Plain date and time columns instead of timestamps, so time zone conversion never moves a booking to the wrong day',
    ],
    image: { src: '/images/salon-calendar.png', alt: 'Salon Calendar month view showing a full month of appointments' },
    demo: 'https://saloncalendar.vercel.app/',
    github: 'https://github.com/jacobptnguyen/salon_calendar',
    explainer: '/salon-calendar/how-it-works',
  },
  {
    id: 'autofit',
    name: 'AutoFit',
    category: 'AI & Machine Learning',
    stack: ['Next.js', 'TypeScript', 'Flask', 'Python', 'scikit-learn', 'Claude API'],
    bullets: [
      'Built an end-to-end AutoML pipeline on Next.js, Flask, and scikit-learn where Claude selects the target variable, predictor columns, model type, and evaluation metrics from a raw CSV upload',
      'Added a **1-5** data-quality score assessing completeness and authenticity rather than just predictions, manual override of any AI decision with instant client-side re-fitting, and production safeguards (**4MB** upload limit, **50K** row cap, rate limiting, zero data persistence)',
    ],
    decisions: [
      'Claude picks the target, predictors, model, and metrics, so no ML expertise is needed',
      'Every AI choice can be overridden, with instant re-fitting in the browser',
      'Upload and row caps, rate limiting, and no stored data',
    ],
    image: {
      src: '/images/autofit.png',
      alt: 'AutoFit data-quality score and gradient boosting model results, showing predicted vs. actual price and feature importance',
    },
    demo: 'https://auto-fit-pi.vercel.app',
    github: 'https://github.com/jacobptnguyen/AutoFit',
  },
  {
    id: 'salon-menu',
    name: 'Salon Menu',
    category: 'Web Apps',
    stack: ['React', 'Vite', 'Tailwind CSS', 'JavaScript', 'Framer Motion', 'react-zoom-pan-pinch', 'Vercel Web Analytics', 'Vercel'],
    bullets: [
      "Reached **450+** unique visitors with a QR-code menu that replaced a salon's single shared swatch binder, where one customer browsing left everyone else waiting. Built the gallery as **30+** independently pinch-zoomable, pannable, and rotatable cards on one screen",
      'Resolved a scroll-vs-zoom gesture conflict by gating pan activation on zoom state, and built a swatch-color fallback for missing photos, keeping the static bundle backend-free and accessible (semantic buttons, reduced-motion support)',
    ],
    decisions: [
      'Panning only turns on once a card is zoomed in, so scrolling the page and moving a photo never fight',
      'A swatch color stands in when a photo is missing',
      'A static site with no backend',
    ],
    image: { src: '/images/salon-menu-gallery.jpg', alt: 'Salon Menu single-screen scrollable gallery', fit: 'contain' },
    demo: 'https://salon-menu-jade.vercel.app/',
    github: 'https://github.com/jacobptnguyen/salon-menu',
  },
  {
    id: 'pseudofy',
    name: 'pseudofy',
    category: 'Web Apps',
    stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Claude API', 'Zod', 'GitHub API', 'Vercel'],
    bullets: [
      "Built a Next.js/TypeScript app that fetches a public repo's tree and file contents through the GitHub API and grades a file tree rebuilt from memory against the real code",
      'Scored answers on a weighted rubric (**30%** structure, **40%** purpose, **30%** relationships) with per-file feedback marking each file matched, misplaced, or nonexistent, using Claude structured outputs validated with Zod. Users bring their own API key, kept only in their browser',
    ],
    decisions: [
      'A weighted rubric that scores structure, purpose, and relationships separately',
      'Claude structured outputs validated with Zod',
      'Users bring their own API key, and it never leaves their browser',
    ],
    image: {
      src: '/images/pseudofy.png',
      fit: 'contain',
      alt: 'pseudofy grading the salon-menu repo: a file tree rebuilt from memory on the left, an explanation of Gallery.jsx in the editor, and a score of 95 out of 100 with structure, purpose, and relationships sub-scores and written feedback on the right',
    },
    demo: 'https://pseudofy-gn4q.vercel.app',
    github: 'https://github.com/jacobptnguyen/pseudofy',
  },
  {
    id: 'rate-my-stuff',
    name: 'Rate My Stuff',
    category: 'Web Apps',
    stack: ['React', 'TypeScript', 'React Router', 'Vite', 'Node.js', 'Express', 'MongoDB', 'Mongoose', 'Render'],
    bullets: [
      'Built a full-stack MERN app with a RESTful API in Node.js/Express covering full CRUD over items, ratings, comments, and images, persisted in MongoDB through Mongoose',
      "Shipped a React/TypeScript frontend with React Router and Vite, including a validated form with live preview, a seed script that loads CC0 data from The Met's Open Access collection, and a system-aware theme that loads without a flash, deployed on Render",
    ],
    decisions: [
      'A RESTful Express API with full CRUD, stored in MongoDB through Mongoose',
      "A seed script that loads CC0 data from The Met's Open Access collection",
      'A system-aware theme that loads without a flash',
    ],
    image: {
      src: '/images/rate-my-stuff.png',
      fit: 'contain',
      alt: 'Rate My Stuff collection view showing a teapot rated 9/10 and a pocket watch rated 10/10 as cards',
    },
    demo: 'https://rate-my-stuff.onrender.com/',
    github: 'https://github.com/jacobptnguyen/rate-my-stuff',
  },
  {
    id: 'delay-classifier',
    name: 'Delay Classifier',
    category: 'AI & Machine Learning',
    stack: ['Python', 'scikit-learn', 'pandas', 'NumPy', 'Streamlit', 'Jupyter'],
    bullets: [
      'Reached **0.72** ROC-AUC and **67%** accuracy against a **55.5%** always-on-time baseline, choosing a Random Forest over Logistic Regression and HistGradientBoosting on a held-out **20%** of US flights (airline, airports, departure hour, length)',
      'Deployed a live Streamlit app with a custom HTML and CSS departures-board design and a split-flap animation',
    ],
    decisions: [
      'Measured against an always-on-time baseline, not just raw accuracy',
      'A Random Forest, chosen over Logistic Regression and HistGradientBoosting on held-out flights',
      'A custom departures-board design on top of Streamlit',
    ],
    image: {
      src: '/images/delay-classifier.png',
      fit: 'contain',
      alt: 'Delay Classifier app showing a 43% chance of delay for a 9E flight from ATL to LAX, labeled likely on time',
    },
    demo: 'https://delay-classifier.streamlit.app/',
    github: 'https://github.com/jacobptnguyen/delay-classifier',
  },
  {
    id: 'macro-chatbot',
    name: 'macro-chatbot',
    category: 'AI & Machine Learning',
    stack: ['Python', 'Flask', 'Claude API', 'Ollama', 'USDA FoodData Central'],
    bullets: [
      'Built a chatbot that builds a recipe ingredient-by-ingredient and returns exact macros via a RAG pipeline over USDA FoodData Central, with recipe generation on Claude and automatic failover to a local Ollama model',
      "Covered ingredients USDA can't match with an LLM-estimated macro breakdown, rejected inputs that aren't real ingredients, and shared one conversation engine between a Flask web UI and a CLI",
    ],
    decisions: [
      'Exact macros from USDA data, with an estimate only when USDA has no match',
      'Automatic failover from Claude to a local Ollama model',
      'One conversation engine shared by the web UI and the CLI',
    ],
    image: {
      src: '/images/macro-chatbot.png',
      alt: 'macro-chatbot showing a finished chicken and rice recipe followed by a macro summary of 525 kcal, 66 g protein, 42 g carbs, and 7.7 g fat',
    },
    github: 'https://github.com/jacobptnguyen/macro-chatbot',
  },
]

export const skills = [
  { group: 'Languages', items: ['JavaScript', 'TypeScript', 'Python', 'HTML/CSS'] },
  { group: 'Frontend', items: ['React', 'React Router', 'Next.js', 'Tailwind CSS', 'Vite'] },
  { group: 'Backend', items: ['Node.js', 'Express', 'RESTful APIs', 'Flask'] },
  { group: 'Databases', items: ['PostgreSQL', 'Supabase', 'MongoDB'] },
  { group: 'AI/ML & APIs', items: ['Claude API', 'RAG', 'Ollama', 'scikit-learn', 'pandas', 'NumPy'] },
  { group: 'Tools & Platforms', items: ['Git', 'GitHub', 'Vercel'] },
]

export const certifications = [
  {
    name: 'CompTIA Security+',
    issued: 'Issued Jul 2026',
    expires: 'Expires Jul 2029',
    href: 'https://www.credly.com/badges/738ad813-8fcb-4c3f-9ed6-e99327f2cf99/public_url',
    badge: '/images/comptia-security-plus.png',
  },
  {
    name: 'CompTIA Network+',
    issued: 'Issued May 2026',
    expires: 'Expires Jul 2029',
    href: 'https://www.credly.com/badges/c4b33121-b4b0-4238-af2e-7905396f3398/public_url',
    badge: '/images/comptia-network-plus.png',
  },
  {
    name: 'CompTIA A+',
    issued: 'Issued Mar 2026',
    expires: 'Expires Jul 2029',
    href: 'https://www.credly.com/badges/ac53f6b2-afeb-4ef8-9d0a-ec26b20d6231/public_url',
    badge: '/images/comptia-a-plus.png',
  },
]
