// Single source of truth for the portfolio and for the assistant's knowledge.
// Edit this file to update the site: every section and the chat bot read from it.

export const profile = {
  name: "Ayesha Ramzan",
  firstName: "Ayesha",
  role: "AI Engineer & Full-Stack Developer",
  location: "Lahore, Pakistan",
  timezone: "Asia/Karachi",
  email: "ayeshazubram@gmail.com",
  /** Optional contact channels: leave empty to hide them. Phone in international form, e.g. "+92 300 1234567". */
  phone: "" as string,
  whatsapp: "" as string, // number in international digits only, e.g. "923001234567"
  bookingUrl: "" as string, // Calendly / Google Calendar booking link for a free call
  tagline: "Smart agents. Clean apps. Real users.",
  intro:
    "I build AI agents, WhatsApp automations and web apps that are fast, tested and genuinely useful.",
  rotating: ["AI Engineer", "Agent Builder", "Full-Stack Developer", "Python Backend Dev"],
  available: true,
  education: "Bachelor of Computer Science student at the University of the Punjab",
  learning: ["Multi-agent systems", "LLM evaluation", "CI/CD"],
  socials: {
    github: "https://github.com/Ayesha-Ramzan",
    linkedin: "https://www.linkedin.com/in/ayshramzan/",
    x: "https://x.com/ayeshramzan",
    instagram: "https://www.instagram.com/ayshramzan/",
    facebook: "https://www.facebook.com/ayshramzan",
    reddit: "https://www.reddit.com/user/ExpertAcrobatic1582/",
    discord: "https://discord.com/channels/1571927459807502346/1571929143208185916",
    bluesky: "https://bsky.app/profile/ayshramzan.bsky.social",
    behance: "https://www.behance.net/ayshramzan",
    pinterest: "https://www.pinterest.com/ayshramzan/",
    peerlist: "https://peerlist.io/ayshramzan",
    leetcode: "https://leetcode.com/u/ayshramzan/",
    hackerrank: "https://www.hackerrank.com/profile/ayshramzan",
    kaggle: "https://www.kaggle.com/ayeshramzan",
    credly: "https://www.credly.com/users/ayshramzan",
    aboutme: "https://about.me/ayesharamzan",
    linktree: "https://linktr.ee/ayshramzan",
  },
  story: [
    "I'm Ayesha, an AI engineer and full-stack developer from Lahore. I don't just write code: I build products people actually use.",
    "Most of my energy goes into agentic AI: assistants that understand a request, decide the next step, call tools and finish the job on their own. Around them I build clean web apps with React, Next.js and TypeScript, and Python backends with FastAPI, PostgreSQL and real tests.",
    "Day to day I'm a developer at Gobind Trades, shipping features into GTOS, the company's workforce platform. In my own time I build developer tools, WhatsApp bots and voice assistants, usually because a problem wouldn't leave me alone.",
  ],
};

export type Experience = {
  role: string;
  company: string;
  period: string;
  type: string;
  current?: boolean;
  summary: string;
  points: string[];
  stack: string[];
  link?: string;
};

export const experience: Experience[] = [
  {
    role: "Developer",
    company: "Gobind Trades",
    period: "2026 — Present",
    type: "Remote · Company",
    current: true,
    summary:
      "Building GTOS, the workforce platform that a construction company's site crews use every day.",
    points: [
      "Built GPS-geofenced clock-in, building/floor/task selection, a tasks workspace and the Review & Clock Out flow.",
      "Shipped the employee app in English and Punjabi, so crews use it in their own language.",
      "Work on Motion Calendar, the company's scheduling app that fits tasks into the free time around meetings and re-plans when the day changes.",
      "Work inside a shared Next.js + Fastify codebase, covered by integration and end-to-end tests.",
    ],
    stack: ["Next.js", "TypeScript", "Fastify", "PostgreSQL", "Playwright"],
    link: "https://gtos-employee.srv1763060.hstgr.cloud/welcome",
  },
  {
    role: "Freelance AI & Full-Stack Developer",
    company: "Independent",
    period: "Ongoing",
    type: "Remote · Clients",
    summary:
      "AI agents, WhatsApp automation and websites for small businesses and individuals.",
    points: [
      "Built a WhatsApp ordering bot for restaurants with COD and JazzCash payments and order tracking.",
      "Designed and built marketing and restaurant websites, including a Next.js agency site with a voice assistant.",
      "Delivered a full portfolio site for a physics researcher, with publications and a certificate gallery.",
    ],
    stack: ["Python", "FastAPI", "Baileys", "Next.js", "GSAP"],
  },
];

export type ProjectCategory = "AI & Agents" | "Web Apps" | "Developer Tools" | "Client Work";

export type Project = {
  slug: string;
  name: string;
  kind: string;
  category: ProjectCategory;
  year: string;
  blurb: string;
  stack: string[];
  image?: string;
  /** Short screen recording in /public/projects, shown on the project page. */
  video?: string;
  live?: string;
  code?: string;
  status?: "Live" | "In development" | "Company";
  featured?: boolean;
  highlights?: string[];
};

const gh = (repo: string) => `https://github.com/Ayesha-Ramzan/${repo}`;

export const projects: Project[] = [
  {
    slug: "agent-theatre",
    name: "Agent Theatre",
    kind: "Developer tool · Visualiser",
    category: "Developer Tools",
    year: "2026",
    blurb:
      "See what your AI coding agent does behind the terminal, live, acted out by a pixel character in an isometric office.",
    stack: ["React", "TypeScript", "Node.js", "WebSockets"],
    image: "/projects/theatre.webp",
    featured: true,
    highlights: [
      "Follows live sessions of terminal coding agents such as Codex CLI and Gemini CLI",
      "Architecture view of the full agent loop in seven stages",
      "Replay any session at 1–8× and inspect every request",
    ],
  },
  {
    slug: "codestead",
    name: "Codestead",
    kind: "Developer tool · 3D",
    category: "Developer Tools",
    year: "2026",
    blurb:
      "Paste any GitHub repo: preview it, read it in your language, and watch it build itself as a 3D city.",
    stack: ["TypeScript", "Three.js", "Node.js", "LLM"],
    image: "/projects/codestead.webp",
    highlights: [
      "City rises by layers or from the real commit history",
      "Ask the city questions; answers jump to the right building",
      "Works with Gemini, OpenAI, Groq and more",
    ],
  },
  {
    slug: "whatsapp-order-bot",
    name: "Restaurant WhatsApp Order Bot",
    kind: "AI agent · WhatsApp",
    category: "AI & Agents",
    year: "2026",
    blurb:
      "Customers browse the menu, order and pay with Cash on Delivery or JazzCash, entirely inside WhatsApp, in English or Roman Urdu.",
    stack: ["FastAPI", "Node.js", "Baileys", "PostgreSQL", "Docker"],
    image: "/projects/wa-order.webp",
    code: gh("Restaurant-WA-Order-Bot"),
    featured: true,
    highlights: [
      "Menu, cart, checkout and order tracking in chat",
      "COD and JazzCash payment flows",
      "Replies in English or Roman Urdu, typo-tolerant",
    ],
  },
  {
    slug: "gtos",
    name: "GTOS Employee App",
    kind: "Workforce platform",
    category: "Client Work",
    year: "2026",
    blurb:
      "GPS-geofenced clock-in, task selection and review flow for construction site crews, in English and Punjabi.",
    stack: ["Next.js", "Fastify", "TypeScript", "Playwright"],
    image: "/projects/gtos.webp",
    live: "https://gtos-employee.srv1763060.hstgr.cloud/welcome",
    status: "Company",
  },
  {
    slug: "jarvis-ai-coo",
    name: "JARVIS AI COO",
    kind: "Backend API",
    category: "AI & Agents",
    year: "2026",
    blurb:
      "Privacy-first, multi-tenant FastAPI backend where organisations create, version and activate AI skills, with tenant isolation at the database layer.",
    stack: ["FastAPI", "PostgreSQL", "Docker", "pytest"],
    image: "/projects/jarvis-ai-coo.webp",
    code: gh("Jarvis-AI-COO"),
    highlights: ["66 passing tests", "Strict tenant isolation", "Dockerised"],
  },
  {
    slug: "kraveil",
    name: "Kraveil",
    kind: "Desktop AI assistant",
    category: "AI & Agents",
    year: "2026",
    blurb:
      "A Linux desktop assistant that controls windows, apps, files, media and routines through text, live voice, a web UI and an Android companion app.",
    stack: ["Python", "Next.js", "Kotlin", "Voice"],
    image: "/projects/kraveil.webp",
    code: gh("Kraveil"),
    featured: true,
  },
  {
    slug: "jarvis-voice",
    name: "J.A.R.V.I.S. Voice Assistant",
    kind: "Voice assistant",
    category: "AI & Agents",
    year: "2026",
    blurb:
      "Privacy-first wake-word assistant that controls apps, media, files, mail and WhatsApp by voice.",
    stack: ["Python", "Speech", "TTS"],
    image: "/projects/jarvis-voice.webp",
    live: "https://j-a-r-v-i-s-ai-voice-assistant.vercel.app",
    code: gh("J.A.R.V.I.S.-AI-Voice-Assistant"),
  },
  {
    slug: "replies-like-me",
    name: "Replies Like Me",
    kind: "AI agent · WhatsApp",
    category: "AI & Agents",
    year: "2026",
    blurb:
      "A WhatsApp auto-reply bot that answers in my own voice, with per-chat memory and human-like typing delays. Works with any LLM.",
    stack: ["Node.js", "Baileys", "SQLite", "LLM"],
    image: "/projects/replies-like-me.webp",
    code: gh("wa-auto-reply-bot"),
  },
  {
    slug: "vozlens",
    name: "Vozlens",
    kind: "Voice & vision studio",
    category: "AI & Agents",
    year: "2026",
    blurb:
      "Text to speech with 16 moods, speech to text in Urdu and English, OCR, a prescription reader, sound identification and a multi-track recording studio.",
    stack: ["React", "Express", "Gemini", "Web Audio"],
    image: "/projects/vozlens.webp",
    live: "https://vozlens.vercel.app",
    code: gh("Vozlens"),
    featured: true,
    highlights: [
      "Text to speech with 16 moods and a choice of voices",
      "Speech to text in Urdu and English, plus a voice assistant",
      "OCR, a prescription reader and sound / picture identification",
    ],
  },
  {
    slug: "axon",
    name: "Axon",
    kind: "AI tutor",
    category: "AI & Agents",
    year: "2026",
    blurb:
      "A friendly AI coding assistant for beginner Python and web students, with a Flask backend and a clean chat UI.",
    stack: ["Flask", "LLM", "JavaScript"],
    image: "/projects/axon.webp",
    live: "https://axon-by-jarvis-bot.vercel.app",
    code: gh("Axon.Bot"),
  },
  {
    slug: "prompt-pilot",
    name: "PromptPilot",
    kind: "Prompt & research assistant",
    category: "AI & Agents",
    year: "2026",
    blurb:
      "Local-first assistant that turns a rough idea into a clear prompt, researches the web with sources and compares models side by side using free models.",
    stack: ["Python", "JavaScript", "OpenRouter"],
    image: "/projects/prompt-pilot.webp",
    code: gh("Prompt-Pilot"),
  },
  {
    slug: "kaghaz-ai",
    name: "Kaghaz AI",
    kind: "Document AI",
    category: "AI & Agents",
    year: "2026",
    blurb:
      "Upload a bill, rent agreement or bank statement and get it explained in simple Urdu, with charge checks and due-date reminders.",
    stack: ["Python", "Vision LLM", "OCR", "Paperless-ngx"],
    image: "/projects/kaghaz-ai.webp",
    status: "In development",
  },
  {
    slug: "shipwise",
    name: "Shipwise",
    kind: "CLI + MCP server",
    category: "Developer Tools",
    year: "2026",
    blurb:
      "Ship with proof, not hope: a single-binary toolkit that finds and fixes bugs and security problems and proves every fix with tests.",
    stack: ["Go", "MCP", "CLI"],
    image: "/projects/shipwise.webp",
    status: "In development",
  },
  {
    slug: "recolora",
    name: "Recolora",
    kind: "Colour studio",
    category: "Web Apps",
    year: "2026",
    blurb:
      "A palette studio: try colours on websites, apps, images and your own code, with 1,100+ named colours and exports to CSS, Tailwind and JSON.",
    stack: ["JavaScript", "HTML", "CSS"],
    image: "/projects/recolora.webp",
    live: "https://recolora.vercel.app",
    code: gh("recolora"),
  },
  {
    slug: "motion-calendar",
    name: "Motion Calendar",
    status: "Company",
    kind: "Smart scheduling app",
    category: "Web Apps",
    year: "2026",
    blurb:
      "A calendar that plans your day for you: it fits tasks into the free time around your meetings and re-plans automatically when things change.",
    stack: ["Web app", "Scheduling", "Auth"],
    image: "/projects/motion-calendar.webp",
    live: "https://generous-lightsalmon-frog-20.hostingersite.com/calendar",
    highlights: [
      "Fits tasks into the free time around your meetings",
      "Re-plans on its own when your day shifts",
      "Day, week and month views",
    ],
  },
  {
    slug: "alvis",
    name: "Alvis Marketing",
    kind: "Agency website",
    category: "Client Work",
    year: "2026",
    blurb:
      "Full-stack marketing agency site with cinematic GSAP motion, a Retell AI voice assistant and a working contact pipeline.",
    stack: ["Next.js 14", "GSAP", "Retell AI", "Tailwind"],
    image: "/projects/alvis.webp",
    live: "https://alvismarketing.com",
    code: gh("alvis"),
  },
  {
    slug: "mehfil",
    name: "Mehfil, Lahore",
    kind: "Restaurant website",
    category: "Client Work",
    year: "2026",
    blurb:
      "An editorial site for slow-fired Lahori cooking: signature dishes, chef story and reservations.",
    stack: ["React", "TypeScript", "TanStack Start"],
    image: "/projects/mehfil.webp",
    live: "https://mehfil-restaurant-lahore.vercel.app",
    code: gh("Mehfil-Restaurant-Lahore"),
    featured: true,
  },
  {
    slug: "mealio",
    name: "Mealio, Bite & Bliss",
    kind: "Landing page",
    category: "Client Work",
    year: "2026",
    blurb:
      "Halal Pakistani food and seafood delivery landing page with restaurants, a full menu and WhatsApp ordering.",
    stack: ["React", "TypeScript"],
    image: "/projects/mealio.webp",
    live: "https://mealio-bite-bliss.vercel.app",
    code: gh("Mealio_Bite-_Bliss"),
    video: "/projects/mealio.mp4",
  },
  {
    slug: "bgtube",
    name: "BGTube",
    kind: "Android app",
    category: "Web Apps",
    year: "2026",
    blurb: "A background player for Android: YouTube links and your own media keep playing with the screen off, in video or audio-only mode.",
    stack: ["Kotlin", "Android"],
    image: "/projects/bgtube.webp",
    live: "https://bgtube.vercel.app",
    code: gh("bgtube"),
    featured: true,
  },
  {
    slug: "habit-tracker",
    name: "Habit Tracker",
    kind: "Web app",
    category: "Web Apps",
    year: "2026",
    blurb:
      "Monthly check-off grid, streaks, time ranges and Chart.js analytics. No sign-up; data stays in the browser.",
    stack: ["JavaScript", "Chart.js"],
    image: "/projects/habit-summary.webp",
    live: "https://myproject-habit-tracker.vercel.app",
    code: gh("Habit-Tracker"),
  },
  {
    slug: "mediamate",
    name: "MediaMate Downloader",
    kind: "Full-stack app",
    category: "Web Apps",
    year: "2025",
    blurb: "Media downloader for YouTube, TikTok and Instagram with video-to-audio conversion.",
    stack: ["Python", "JavaScript"],
    image: "/projects/mediamate.webp",
    live: "https://media-mate-downloader.vercel.app",
    code: gh("MediaMate_Downloader"),
  },
  {
    slug: "dar-ul-falah",
    name: "Dar-ul-Falah",
    kind: "PWA",
    category: "Web Apps",
    year: "2025",
    blurb: "An installable companion to track daily prayers, Quran recitation and Adhkar.",
    stack: ["JavaScript", "PWA"],
    image: "/projects/darulfalah.webp",
    live: "https://dar-ul-falah-app.vercel.app",
    code: gh("Dar-ul-Falah-App"),
    featured: true,
  },
  {
    slug: "water-reminder",
    name: "Water Reminder",
    kind: "Desktop app",
    category: "Developer Tools",
    year: "2026",
    blurb: "A cute Electron tray companion that walks onto your screen and reminds you to drink water.",
    stack: ["Electron", "JavaScript"],
    image: "/projects/water-reminder.webp",
    code: gh("water-reminder"),
  },
  {
    slug: "terminal-beats",
    name: "Terminal Beats",
    kind: "Python CLI",
    category: "Developer Tools",
    year: "2025",
    blurb: "Plays music and types the lyrics live in your terminal, line by line.",
    stack: ["Python", "CLI"],
    image: "/projects/terminal-beats.webp",
    code: gh("Terminal_Beats"),
    video: "/projects/terminal-beats.mp4",
  },
  {
    slug: "turtle-art",
    name: "Turtle Python Art",
    kind: "Generative art",
    category: "Developer Tools",
    year: "2025",
    blurb: "Generative flowers and drawings with Python's Turtle library.",
    stack: ["Python", "Turtle"],
    image: "/projects/turtle.webp",
    code: gh("Turtle_Python"),
    video: "/projects/turtle.mp4",
  },
];

/** Order of the projects on the home page and at the top of /projects: her favourites first. */
export const showcase = ["vozlens", "agent-theatre", "kraveil", "bgtube", "dar-ul-falah", "mehfil", "whatsapp-order-bot", "motion-calendar", "recolora", "alvis", "codestead", "mediamate", "axon", "gtos"];

export const projectsInOrder = [
  ...showcase.map((slug) => projects.find((p) => p.slug === slug)!).filter(Boolean),
  ...projects.filter((p) => !showcase.includes(p.slug)),
];

export type SkillGroup = { name: string; skills: { name: string; note: string }[] };

export const skillGroups: SkillGroup[] = [
  {
    name: "AI & Agents",
    skills: [
      { name: "Agentic AI", note: "Tools, memory, planning" },
      { name: "Gemini", note: "Text, voice and vision" },
      { name: "OpenAI", note: "LLM integration" },
      { name: "MCP", note: "Tool servers for agents" },
      { name: "Voice & Speech", note: "Wake word, STT, TTS" },
    ],
  },
  {
    name: "Backend",
    skills: [
      { name: "Python", note: "Main language" },
      { name: "FastAPI", note: "Async APIs" },
      { name: "Flask", note: "Small services" },
      { name: "Node.js", note: "Bots and servers" },
      { name: "Fastify", note: "Company APIs" },
      { name: "SQLAlchemy", note: "Async ORM + Alembic" },
    ],
  },
  {
    name: "Frontend",
    skills: [
      { name: "React", note: "UI everywhere" },
      { name: "Next.js", note: "Full-stack apps" },
      { name: "TypeScript", note: "Typed by default" },
      { name: "Tailwind CSS", note: "Design systems" },
      { name: "GSAP", note: "Motion & scroll" },
      { name: "Three.js", note: "3D on the web" },
    ],
  },
  {
    name: "Data & Infra",
    skills: [
      { name: "PostgreSQL", note: "Primary database" },
      { name: "SQLite", note: "Local-first apps" },
      { name: "Redis", note: "Caching & queues" },
      { name: "Docker", note: "Reproducible builds" },
      { name: "Vercel", note: "Deploys" },
      { name: "Linux", note: "Daily driver" },
    ],
  },
  {
    name: "Quality",
    skills: [
      { name: "pytest", note: "Backend tests" },
      { name: "Playwright", note: "End-to-end tests" },
      { name: "Git & GitHub", note: "PR workflows, CI" },
      { name: "Security basics", note: "CSP, auth, isolation" },
    ],
  },
];

export type Certificate = {
  title: string;
  issuer: string;
  /** Learning platform / provider family, used for the filter chips. */
  platform: string;
  /** Issue date as printed on the certificate, e.g. "15 Jul 2026". */
  date?: string;
  credentialId?: string;
  url?: string;
  skills?: string[];
  /** Short label shown above the title, e.g. "AI" or "Data". */
  kind: string;
  /** Scan of the real certificate in /public/certificates. */
  image: string;
  /** Portrait sheets (taller than wide) get a narrower frame. */
  portrait?: boolean;
};

// From Ayesha's certificates (titles, dates and IDs as printed on them), newest first.
export const certificates: Certificate[] = [
  {
    title: "OpenClaw with General Agents",
    issuer: "Panaversity",
    platform: "Panaversity",
    kind: "Agentic AI",
    date: "15 Jul 2026",
    skills: ["Agentic AI", "AI agents"],
    image: "/certificates/panaversity-openclaw.webp",
  },
  {
    title: "Data Analytics and Business Intelligence",
    issuer: "DigiSkills.pk · Virtual University · Ignite",
    platform: "DigiSkills",
    kind: "Data",
    date: "17 Dec 2025",
    credentialId: "GPJ785RMK",
    url: "https://digiskills.pk/verify",
    skills: ["Data analytics", "Business intelligence"],
    image: "/certificates/digiskills-data-analytics.webp",
  },
  {
    title: "Machine Learning Course",
    issuer: "Innovista Learn Easy",
    platform: "Innovista",
    kind: "Machine learning",
    date: "23 Sep 2025",
    credentialId: "589-5943-96684",
    skills: ["Machine learning"],
    image: "/certificates/innovista-ml.webp",
  },
  {
    title: "Python Course",
    issuer: "Innovista Learn Easy",
    platform: "Innovista",
    kind: "Programming",
    date: "23 Sep 2025",
    credentialId: "589-2222-96684",
    skills: ["Python", "Python Backend Development"],
    image: "/certificates/innovista-python.webp",
  },
  {
    title: "Essential SQL Skills for Data Beginners",
    issuer: "Analytics Vidhya",
    platform: "Analytics Vidhya",
    kind: "Data",
    date: "23 Sep 2025",
    credentialId: "zuivrh1qz1",
    skills: ["SQL", "PostgreSQL"],
    image: "/certificates/av-sql.webp",
  },
  {
    title: "Excel: From Beginner to Expert",
    issuer: "Analytics Vidhya",
    platform: "Analytics Vidhya",
    kind: "Data",
    date: "23 Sep 2025",
    credentialId: "gdcvjuvb7z",
    skills: ["Excel"],
    image: "/certificates/av-excel.webp",
  },
  {
    title: "Tableau for Data Analytics",
    issuer: "Codanics",
    platform: "Codanics",
    kind: "Data",
    date: "12 Sep 2025",
    skills: ["Tableau", "Data visualisation"],
    image: "/certificates/codanics-tableau.webp",
    portrait: true,
  },
  {
    title: "Artificial Intelligence (AI) for Social Impact",
    issuer: "Asian Development Bank Institute",
    platform: "ADBI e-Learning",
    kind: "AI",
    date: "6 Jan 2025",
    credentialId: "116628-173-614-6529",
    url: "https://elearning-adbi.org/certificate-verifier/?&code=116628-173-614-6529",
    skills: ["Artificial intelligence"],
    image: "/certificates/adbi-ai-social-impact.webp",
  },
  {
    title: "An Introduction to Software Development",
    issuer: "The Open University · OpenLearn",
    platform: "OpenLearn",
    kind: "Software engineering",
    date: "6 Jan 2025",
    credentialId: "M813_1",
    url: "https://www.open.edu/openlearn/science-maths-technology/an-introduction-software-development/content-section-0",
    skills: ["Software development"],
    image: "/certificates/openlearn-software-dev.webp",
    portrait: true,
  },
];

export type Education = {
  school: string;
  short: string;
  program: string;
  period?: string;
  year: string;
  status: "In progress" | "Completed";
  note: string;
};

// From Ayesha's LinkedIn "Education".
export const education: Education[] = [
  {
    school: "University of the Punjab, Lahore",
    short: "PU",
    program: "Bachelor of Computer Science",
    period: "2026 — Present",
    year: "2026",
    status: "In progress",
    note: "Undergraduate computer science, studied alongside her developer role at Gobind Trades.",
  },
  {
    school: "University of Management and Technology — UMT",
    short: "UMT",
    program: "Agentic AI",
    year: "Now",
    status: "In progress",
    note: "Agentic AI studies, the same field most of her own projects live in.",
  },
];

export type Testimonial = { quote: string; name: string; role: string; source?: string; url?: string; date?: string };
// None collected yet. The section stays hidden while this is empty.
export const testimonials: Testimonial[] = [];

export const services = [
  {
    title: "Agentic AI & Workflows",
    tag: "Tools, memory, planning",
    text: "Agents that understand a request, decide the next step, call tools and finish the job on their own.",
    chips: ["Agents", "Tool calling", "Multi-step"],
  },
  {
    title: "Chatbots & LLM Integration",
    tag: "Conversations that help",
    text: "Assistants and LLM features powered by OpenAI or Gemini, wired into the tools you already use.",
    chips: ["OpenAI", "Gemini"],
  },
  {
    title: "WhatsApp Automation",
    tag: "Orders while you sleep",
    text: "Bots that take orders and payments, answer customers and reply in your own voice, on a real WhatsApp number.",
    chips: ["Baileys", "Cloud API", "JazzCash"],
  },
  {
    title: "Full-Stack Web Apps",
    tag: "Idea to production",
    text: "Production web apps with Next.js, React and TypeScript on the front and a tested API behind them.",
    chips: ["Next.js", "React", "TypeScript"],
  },
  {
    title: "Python Backends & APIs",
    tag: "Foundations that scale",
    text: "FastAPI and Flask services with PostgreSQL, async SQLAlchemy, migrations, auth and real tests.",
    chips: ["FastAPI", "PostgreSQL", "pytest"],
  },
  {
    title: "Voice Assistants",
    tag: "Hands-free control",
    text: "Wake-word assistants that listen, act on your system and talk back, with your data kept local.",
    chips: ["Wake word", "TTS", "Speech"],
  },
];

/** Three promises on every project (from her original portfolio). */
export const promises = [
  { title: "Progress you can see", text: "Every week you get a short update and a preview link you can actually use. If something turns out harder than planned, you hear it early, with options." },
  { title: "Right-sized solutions", text: "Technology is chosen to fit your goal, timeline and budget. When a lighter approach gets you there sooner, that's the one I suggest." },
  { title: "Yours to keep", text: "Readable, tested code with a simple handover guide. Accounts, code and deployment stay in your name, so you're free to grow." },
];

export const process = [
  { title: "Discover", text: "A short call about your goal, users, timeline and budget. You get the scope in writing." },
  { title: "Design & Plan", text: "Flow, data and architecture are mapped out first, so there are no surprises later." },
  { title: "Build & Preview", text: "Weekly progress with a live preview link you can click through and comment on." },
  { title: "Launch & Hand over", text: "Tested, deployed and documented. You own the code and I stay around for fixes." },
];

export const faqs = [
  {
    q: "What kind of projects do you take on?",
    a: "AI agents and chatbots, WhatsApp automation, voice assistants, full-stack web apps, landing pages and Python APIs. If it talks to an LLM, runs in a browser or lives on a server, I can probably help.",
  },
  {
    q: "Can you connect an AI agent to my existing tools?",
    a: "Yes. Agents can call your APIs, read and write your database, send email or WhatsApp messages, and hand off to a person when they should.",
  },
  {
    q: "Do you work with existing codebases and teams?",
    a: "Yes. At Gobind Trades I ship features into a shared Next.js and Fastify codebase with integration and end-to-end tests, so I'm used to fitting into how a team already works.",
  },
  {
    q: "How do you handle handover?",
    a: "You get the code in your own repository, a short guide for running and deploying it, and the accounts in your name. I stay available for fixes after launch.",
  },
  {
    q: "Do you work with clients outside Pakistan?",
    a: "Yes. I work remotely, write in English and keep updates asynchronous, so time zones are rarely a problem.",
  },
];

export const assistant = {
  name: "Aira",
  greeting:
    "Hi! I'm Aira, Ayesha's AI assistant. Ask me about her projects, skills, experience or how to work with her.",
  suggestions: [
    "What does Ayesha build?",
    "Show me her AI projects",
    "Is she available for work?",
    "What's her tech stack?",
  ],
};
