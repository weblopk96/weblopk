export type PageRoute = '/' | '/services' | '/work' | '/about' | '/contact';

export type DisciplineId = 'websites' | 'android' | 'python' | 'seo' | 'godot';

export interface DisciplinePalette {
  accentHex: string;
  secondaryHex: string;
  textClass: string;
  bgSoftClass: string;
  borderClass: string;
  hoverBorderClass: string;
  activeBgClass: string;
  gradientBarClass: string;
}

export const DISCIPLINE_COLORS: Record<DisciplineId, DisciplinePalette> = {
  websites: {
    accentHex: '#2563EB',
    secondaryHex: '#4F46E5',
    textClass: 'text-blue-700',
    bgSoftClass: 'bg-blue-50',
    borderClass: 'border-blue-200',
    hoverBorderClass: 'hover:border-blue-600',
    activeBgClass: 'bg-blue-600 text-white border-blue-600',
    gradientBarClass: 'from-blue-600 to-indigo-600',
  },
  android: {
    accentHex: '#059669',
    secondaryHex: '#0D9488',
    textClass: 'text-emerald-700',
    bgSoftClass: 'bg-emerald-50',
    borderClass: 'border-emerald-200',
    hoverBorderClass: 'hover:border-emerald-600',
    activeBgClass: 'bg-emerald-600 text-white border-emerald-600',
    gradientBarClass: 'from-emerald-600 to-teal-600',
  },
  python: {
    accentHex: '#D97706',
    secondaryHex: '#EA580C',
    textClass: 'text-amber-700',
    bgSoftClass: 'bg-amber-50',
    borderClass: 'border-amber-200',
    hoverBorderClass: 'hover:border-amber-600',
    activeBgClass: 'bg-amber-600 text-white border-amber-600',
    gradientBarClass: 'from-amber-500 to-orange-600',
  },
  seo: {
    accentHex: '#7C3AED',
    secondaryHex: '#DB2777',
    textClass: 'text-violet-700',
    bgSoftClass: 'bg-violet-50',
    borderClass: 'border-violet-200',
    hoverBorderClass: 'hover:border-violet-600',
    activeBgClass: 'bg-violet-600 text-white border-violet-600',
    gradientBarClass: 'from-violet-600 to-pink-600',
  },
  godot: {
    accentHex: '#E11D48',
    secondaryHex: '#F97316',
    textClass: 'text-rose-700',
    bgSoftClass: 'bg-rose-50',
    borderClass: 'border-rose-200',
    hoverBorderClass: 'hover:border-rose-600',
    activeBgClass: 'bg-rose-600 text-white border-rose-600',
    gradientBarClass: 'from-rose-600 to-orange-500',
  },
};

export interface ServiceDiscipline {
  id: DisciplineId;
  index: string;
  title: string;
  shortTitle: string;
  tagline: string;
  summary: string;
  deliverables: string[];
  stack: string[];
  timeline: string;
  startingOutcome: string;
}

export interface CaseStudy {
  id: string;
  title: string;
  client: string;
  region: string;
  year: string;
  discipline: DisciplineId;
  disciplineLabel: string;
  metric: string;
  metricContext: string;
  summary: string;
  challenge: string;
  solution: string;
  stack: string[];
  image?: string;
  imageAlt?: string;
  diagramType?: 'seo' | 'godot';
}

export interface GlobalRegion {
  id: string;
  region: string;
  cities: string;
  utcWindow: string;
  clientsServed: string;
  focus: string;
}

export interface Testimonial {
  quote: string;
  author: string;
  role: string;
  organization: string;
  region: string;
  outcome: string;
}

export const HERO_IMAGE = {
  src: '/src/assets/images/hero_studio_colorful_1796478226891.jpg',
  alt: 'Vibrant sunlit weblopk software engineering studio with dual monitors, walnut desks, and indoor plants',
};

export const SERVICES: ServiceDiscipline[] = [
  {
    id: 'websites',
    index: '01',
    title: 'Websites & Web Applications',
    shortTitle: 'Websites',
    tagline: 'Custom web architectures engineered for speed, clarity, and global scale.',
    summary:
      'From multi-region corporate flagships to real-time SaaS dashboards and headless commerce platforms, we build accessible, edge-cached web software with zero template bloat.',
    deliverables: [
      'Responsive React, Next.js, and TypeScript frontends',
      'Custom REST & GraphQL backend services',
      'Design systems with strict WCAG AA contrast',
      'Global CDN caching and sub-second page transitions',
    ],
    stack: ['React 19', 'TypeScript', 'Node.js', 'PostgreSQL', 'Tailwind CSS'],
    timeline: '4 – 10 weeks',
    startingOutcome: 'Sub-1.2s Largest Contentful Paint across global edge nodes',
  },
  {
    id: 'android',
    index: '02',
    title: 'Android App Development',
    shortTitle: 'Android Apps',
    tagline: 'Native Kotlin applications built for hardware reliability and offline resilience.',
    summary:
      'We engineer consumer and enterprise Android software using Jetpack Compose, strict background task scheduling, and local-first storage so apps stay responsive on any device tier.',
    deliverables: [
      'Native Kotlin & Jetpack Compose UI architecture',
      'Offline-first Room database synchronization',
      'Biometric auth, BLE hardware pairing, and payments',
      'Google Play Console release automation and crash monitoring',
    ],
    stack: ['Kotlin', 'Jetpack Compose', 'Coroutines', 'Room SQLite', 'Retrofit'],
    timeline: '6 – 14 weeks',
    startingOutcome: '99.94% crash-free sessions across Android 10–15 devices',
  },
  {
    id: 'python',
    index: '03',
    title: 'Python Automation Tools',
    shortTitle: 'Python Automation',
    tagline: 'Deterministic scripts, scrapers, and data pipelines that remove manual bottlenecks.',
    summary:
      'We replace repetitive spreadsheet work and brittle manual checks with resilient Python services: distributed browser automation, structured data extraction, and scheduled API orchestrators.',
    deliverables: [
      'Playwright & headless browser extraction pipelines',
      'High-throughput ETL parsers and CSV/SQL sync jobs',
      'FastAPI microservices with webhook scheduling',
      'Automated invoice, inventory, and CRM reconciliation bots',
    ],
    stack: ['Python 3.12', 'Playwright', 'FastAPI', 'Celery', 'Pandas'],
    timeline: '2 – 6 weeks',
    startingOutcome: '30+ engineering and operations hours reclaimed weekly per team',
  },
  {
    id: 'seo',
    index: '04',
    title: 'Technical SEO & Organic Growth',
    shortTitle: 'Technical SEO',
    tagline: 'Search architecture rooted in crawl diagnostics, structured data, and Core Web Vitals.',
    summary:
      'Rather than chasing fleeting tricks, we repair the engineering foundations search engines measure: clean URL taxonomy, server-side rendering, JSON-LD graphs, and international hreflang routing.',
    deliverables: [
      'Full log-file and crawl budget diagnostics',
      'Programmatic Schema.org JSON-LD implementation',
      'Multi-language hreflang & canonical URL architecture',
      'Core Web Vitals optimization and semantic internal linking',
    ],
    stack: ['JSON-LD', 'SSR / SSG', 'Search Console API', 'Screaming Frog', 'Edge Redirects'],
    timeline: '4 – 12 weeks',
    startingOutcome: 'Measurable non-branded organic impression and pipeline lift',
  },
  {
    id: 'godot',
    index: '05',
    title: 'Godot Game Development',
    shortTitle: 'Godot Games',
    tagline: 'Lightweight 2D and 3D interactive worlds built in Godot 4 for desktop, mobile, and web.',
    summary:
      'Our game engineering team builds responsive 2D platformers, tactical strategy titles, and stylized 3D experiences in Godot 4—complete with custom GLSL shaders, deterministic physics, and cross-platform exports.',
    deliverables: [
      'Godot 4.x gameplay systems in GDScript and C#',
      'Custom 2D/3D stylized shaders and lighting pipelines',
      'Deterministic save state, procedural levels, and audio mixing',
      'Packaged builds for Steam, Android APK/AAB, and HTML5 WebGL',
    ],
    stack: ['Godot 4.3', 'GDScript', 'C#', 'GLSL Shaders', 'Blender'],
    timeline: '8 – 20 weeks',
    startingOutcome: 'Locked 60 FPS frame pacing on desktop and mid-range Android',
  },
];

export const CASE_STUDIES: CaseStudy[] = [];

export const GLOBAL_REGIONS: GlobalRegion[] = [
  {
    id: 'americas',
    region: 'North & South America',
    cities: 'New York · Toronto · Austin · São Paulo',
    utcWindow: 'UTC-5 to UTC-3',
    clientsServed: '48 active deployments',
    focus: 'SaaS web platforms, Android logistics apps, Python ETL automation',
  },
  {
    id: 'europe',
    region: 'Europe & United Kingdom',
    cities: 'London · Berlin · Munich · Rotterdam',
    utcWindow: 'UTC+0 to UTC+2',
    clientsServed: '52 active deployments',
    focus: 'FinTech portals, multilingual Technical SEO, industrial automation',
  },
  {
    id: 'mena',
    region: 'Middle East & Africa',
    cities: 'Dubai · Riyadh · Cairo · Nairobi',
    utcWindow: 'UTC+2 to UTC+4',
    clientsServed: '24 active deployments',
    focus: 'High-traffic bilingual websites, native Android commerce apps',
  },
  {
    id: 'apac',
    region: 'Asia-Pacific',
    cities: 'Tokyo · Singapore · Sydney · Seoul',
    utcWindow: 'UTC+8 to UTC+10',
    clientsServed: '19 active deployments',
    focus: 'Godot 2D/3D titles, low-latency web tools, data scraping pipelines',
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      'Before working with weblopk, our treasury dashboard stalled on large quarterly exports. Their engineers re-architected the frontend and API layer in nine weeks, cutting ledger load times under one second.',
    author: 'Hannah Lindqvist',
    role: 'VP of Product Engineering',
    organization: 'NordVault Financial',
    region: 'London, UK',
    outcome: '6.2s to 0.78s median render',
  },
  {
    quote:
      'Our fleet drivers in northern Ontario used to lose delivery manifests inside concrete depots. The native Kotlin app weblopk shipped syncs reliably offline and reduced support tickets by 74%.',
    author: 'Marcus Vance',
    role: 'Director of Operations',
    organization: 'Kestrel Logistics Group',
    region: 'Toronto, Canada',
    outcome: '74% drop in field support tickets',
  },
  {
    quote:
      'Instead of hiring three additional data clerks for customs reconciliation, weblopk delivered a documented Python pipeline that processes 4,500 carrier invoices automatically every week.',
    author: 'Bram Van Der Berg',
    role: 'Head of Supply Chain Systems',
    organization: 'Meridian Maritime',
    region: 'Rotterdam, Netherlands',
    outcome: '42 hours saved every week',
  },
];
