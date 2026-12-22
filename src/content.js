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
  sub: 'And I can explain every decision behind it. UC Davis CS grad, interning at Aprentech, Think Round, and VettyFilms.',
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
    company: 'Aprentech (Part-time)',
    logo: '/images/logos/aprentech.png',
    location: 'Greenfield, CA (Remote)',
    dates: 'Oct 2026 – Present',
    bullets: [
      'Protected revenue by checking cards before every call and booking, and blocking new ones while a bill is unpaid',
      'Prevented double bookings by blocking overlapping and duplicate requests, and only offering times **1+** hour ahead',
      'Cut verification steps **50%** between sign-up and first use of the core service with a redesigned onboarding flow',
      'Built account deletion with a **30-day** grace period, reminder emails, and recovery by signing back in',
      'Reduced site image weight **88%**, speeding up page loads for visitors',
      'Rebuilt the site for both English and Spanish speakers on **1** shared design system with accessibility features',
    ],
  },
  {
    role: 'Gen AI + Full Stack Intern',
    company: 'Think Round (Part-time)',
    logo: '/images/logos/thinkround.png',
    location: 'San Francisco, CA (Remote)',
    dates: 'Aug 2026 – Present',
    bullets: [
      'Led **4** engineers as full stack co-lead, running cross-functional meetings of up to **10** teammates',
      'Turned a **25**-finding code review into **4** parallel workstreams, grouping work by shared files to avoid conflicts',
      "Stopped broken search links and a cut-off navigation bar from reaching users by reviewing teammates' code",
      'Cut publish-to-live time from a full redeploy to **30 seconds** on a key page with Next.js ISR and Sanity CMS',
      'Grew AI guardrail tests **293%** (**14** to **55**) to catch harmful requests, prompt injection, and malformed responses',
      'Shielded **3** public form APIs from spam and abuse with IP-based rate limiting in Next.js and TypeScript',
    ],
    link: {
      label: '9 merged PRs on GitHub',
      href: 'https://github.com/search?q=org%3AThink-Round-Inc+author%3Ajacobptnguyen+is%3Apr+is%3Amerged&type=pullrequests',
    },
  },
  {
    role: 'Full Stack Engineer Intern',
    company: 'VettyFilms (Part-time)',
    logo: '/images/logos/vettyfilms.png',
    location: 'Monterey, CA (Remote)',
    dates: 'Oct 2026 – Present',
    bullets: [
      'Expanded a film hiring platform from **1** state to all **50** by adding **22,000+** cities and towns to its location search',
      'Redesigned **35+** pages to share a consistent look and feel for filmmakers and freelancers across the platform',
      'Protected user payments, hiring, and accounts by auditing **3** core workflows and resolving issues with tested fixes',
    ],
  },
  {
    role: 'Open Source Contributor',
    company: 'freeCodeCamp',
    logo: '/images/logos/freecodecamp.svg',
    location: 'Remote',
    dates: 'Aug 2026 – Oct 2026',
    bullets: [
      'Stopped **4** coding exercises from rejecting correct answers by replacing brittle regex tests with behavior and AST checks',
      'Corrected inaccurate graph, tree, and priority queue definitions in a data structures review for learners',
    ],
    link: {
      label: '6 merged PRs on GitHub',
      href: 'https://github.com/freeCodeCamp/freeCodeCamp/pulls?q=is%3Apr+author%3Ajacobptnguyen+is%3Amerged',
    },
  },
  {
    role: 'IT Intern',
    company: 'Hartnell College (Part-time)',
    logo: '/images/logos/hartnell.png',
    location: 'Salinas, CA',
    dates: 'Aug 2026 – Dec 2026',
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
    dates: 'Oct 2025 – Dec 2025',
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
    dates: 'Jun 2024 – Jul 2024',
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

// The two salon projects sit side by side above the deck, in the order they were built.
export const salon = {
  title: "Two tools for my family's nail salon",
  cards: [
    {
      id: 'salon-menu',
      title: 'Salon Menu',
      subtitle: 'A phone menu customers open from a QR code',
      stat: { value: '450+', label: 'Unique visitors' },
      stack: ['React', 'Vite', 'Tailwind CSS', 'JavaScript', 'Framer Motion', 'react-zoom-pan-pinch', 'Vercel Web Analytics', 'Vercel'],
      bullets: [
        "Reached **450+** unique visitors with a QR-code menu that replaced a salon's shared swatch binders and racks, where one customer browsing left everyone else waiting. Built the gallery as **30+** independently pinch-zoomable, pannable, and rotatable cards on one screen",
        'Resolved a scroll-vs-zoom gesture conflict by gating pan activation on zoom state, and built a swatch-color fallback for missing photos, keeping the static bundle backend-free and accessible (semantic buttons, reduced-motion support)',
      ],
      link: { label: 'How it works', href: '/salon-menu/how-it-works' },
      links: [
        { label: 'Live demo', href: 'https://salon-menu-jade.vercel.app/' },
        { label: 'GitHub', href: 'https://github.com/jacobptnguyen/salon-menu' },
      ],
      scenes: [
        { src: '/images/salon-menu-station.jpg', alt: 'My mom at her nail station beside the printed QR code that opens the menu', position: '50% 30%' },
        { src: '/images/salon-menu-gallery.jpg', alt: 'Salon Menu single-screen scrollable gallery of polish collections', position: '50% 0' },
      ],
    },
    {
      id: 'salon-calendar',
      title: 'Salon Calendar',
      subtitle: 'A shared booking calendar for the front desk',
      stat: { value: '300+', label: 'Real appointments' },
      stack: ['React', 'Vite', 'Tailwind CSS', 'Framer Motion', 'Supabase', 'PostgreSQL', 'Vercel'],
      bullets: [
        "Captured **300+** real appointments on one shared calendar that replaced a salon's stack of per-employee paper books, which gave no single view of the day and sat one coffee spill away from lost bookings. Syncs across every device instantly via Supabase Realtime",
        "Engineered a time parser across **36** asserted cases, so staff type appointments exactly as they write them on paper ('230 Full set', '2;30', '2:30p', 24-hour). Stored plain date and time columns instead of timestamps, since UTC conversion silently shifts a booking to the wrong day",
      ],
      link: { label: 'How it works', href: '/salon-calendar/how-it-works' },
      links: [
        { label: 'Live demo', href: 'https://saloncalendar.vercel.app/' },
        { label: 'GitHub', href: 'https://github.com/jacobptnguyen/salon_calendar' },
      ],
      scenes: [
        { src: '/images/salon-front-desk.jpg', alt: "My uncle at the salon's front desk, with the calendar open on the computer beside him", position: '50% 40%' },
        { src: '/images/salon-calendar.png', alt: 'Salon Calendar month view showing a full month of appointments', position: '0 0' },
      ],
    },
  ],
}

// The deck below the salon pair, under its own heading.
export const deckTitle = 'AI, ML, and full stack'

// Ordered like the resume. `decisions` restate choices already named in the bullets.
export const projects = [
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
]

export const agentsTitle = 'AI agents and hardware'

export const rootCause = {
  name: 'Root Cause',
  status: 'In progress',
  stack: ['C++', 'JavaScript', 'ESP32', 'Arduino', 'Google Apps Script', 'Claude API'],
  bullets: [
    'Built **3** AI agents that weigh soil, temperature, and forecast data to email care advice for a live radish crop',
    'Captured **2,500+** soil, light, and temperature readings from an outdoor sensor rig built and wired by hand',
    'Cut AI calls **80%** by checking readings in code first and waking the agents only when one is out of range',
    'Guarded against hallucinated advice by checking every number the agents cite against live readings before acting',
  ],
  image: {
    src: '/images/root-cause.jpg',
    alt: 'Two planters from above with small radish sprouts, and the clear sensor box wired into the planter on the right',
  },
  demo: 'https://script.google.com/macros/s/AKfycbx87wgBGKjBVAz4Uc2H4hLzqI2A1MCnMBKmojhJhEQtthP3l5ge9Ou7GQwwO7SQyPo8/exec',
  demoLabel: 'Live dashboard',
  github: 'https://github.com/jacobptnguyen/root-cause',
}

export const skills = [
  { group: 'Languages', items: ['JavaScript', 'TypeScript', 'Python', 'SQL', 'C++', 'HTML/CSS'] },
  { group: 'Frontend', items: ['React', 'React Router', 'Next.js', 'Tailwind CSS', 'Vite'] },
  { group: 'Backend', items: ['Node.js', 'Express', 'RESTful APIs', 'Flask'] },
  { group: 'Databases', items: ['PostgreSQL', 'Supabase', 'MongoDB'] },
  { group: 'AI/ML & APIs', items: ['Claude API', 'RAG', 'Ollama', 'scikit-learn', 'pandas', 'NumPy'] },
  { group: 'Tools & Platforms', items: ['Git', 'GitHub', 'Vercel', 'Google Apps Script', 'Arduino', 'ESP32'] },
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
