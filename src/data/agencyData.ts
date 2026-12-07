import loadingBgWebp from '../assets/images/loading_bg_colorful_1796489414313.webp';
import heroStudioWebp from '../assets/images/hero_studio_colorful_1796478226891.webp';
import heroServicesWebp from '../assets/images/hero_services_engineering_1796489415019.webp';
import heroWorkWebp from '../assets/images/hero_work_showcase_1796489415442.webp';
import heroAboutWebp from '../assets/images/hero_about_worldwide_1796489415242.webp';
import heroContactWebp from '../assets/images/hero_contact_developer_1796489416120.webp';
import heroStartProjectWebp from '../assets/images/hero_start_project_1796489416677.webp';

export type PageRoute =
  | '/'
  | '/services'
  | '/work'
  | '/blog'
  | '/chat'
  | '/about'
  | '/contact'
  | '/start-project'
  | '/policy'
  | '/sitemap'
  | '/admin';

export type DisciplineId = 'websites' | 'android' | 'python' | 'seo' | 'godot';
export type DisciplineColorKey = 'blue' | 'emerald' | 'amber' | 'violet' | 'rose' | 'cyan';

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

export const CUSTOM_COLOR_PALETTES: Record<
  DisciplineColorKey,
  DisciplinePalette & { label: string }
> = {
  blue: {
    label: 'Blue',
    ...DISCIPLINE_COLORS.websites,
  },
  emerald: {
    label: 'Emerald',
    ...DISCIPLINE_COLORS.android,
  },
  amber: {
    label: 'Amber',
    ...DISCIPLINE_COLORS.python,
  },
  violet: {
    label: 'Violet',
    ...DISCIPLINE_COLORS.seo,
  },
  rose: {
    label: 'Rose',
    ...DISCIPLINE_COLORS.godot,
  },
  cyan: {
    label: 'Cyan',
    accentHex: '#0891B2',
    secondaryHex: '#0284C7',
    textClass: 'text-cyan-700',
    bgSoftClass: 'bg-cyan-50',
    borderClass: 'border-cyan-200',
    hoverBorderClass: 'hover:border-cyan-600',
    activeBgClass: 'bg-cyan-600 text-white border-cyan-600',
    gradientBarClass: 'from-cyan-600 to-sky-600',
  },
};

export interface CustomDiscipline {
  id: string;
  label: string;
  colorKey: DisciplineColorKey;
  ownerUid: string;
  createdAt?: unknown;
}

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

export interface GlobalRegion {
  id: string;
  region: string;
  cities: string;
  utcWindow: string;
  clientsServed: string;
  focus: string;
}

export interface ProjectExtraLink {
  label: string;
  url: string;
}

export interface PublishedProject {
  id: string;
  title: string;
  description: string;
  projectUrl: string;
  imageUrl: string;
  otherLinkLabel?: string;
  otherLinkUrl?: string;
  extraLinks?: ProjectExtraLink[];
  discipline: string;
  ownerUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export function resolveProjectExtraLinks(project: PublishedProject): ProjectExtraLink[] {
  if (Array.isArray(project.extraLinks) && project.extraLinks.length > 0) {
    return project.extraLinks.filter(
      (item) =>
        item &&
        typeof item.label === 'string' &&
        typeof item.url === 'string' &&
        item.url.trim().length > 0
    );
  }
  if (project.otherLinkUrl && project.otherLinkUrl.trim().length > 0) {
    return [
      {
        label: (project.otherLinkLabel || '').trim() || 'More Info',
        url: project.otherLinkUrl.trim(),
      },
    ];
  }
  return [];
}

export function toDisciplineSlug(label: string): string {
  const clean = label
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
    .replace(/-+$/g, '');
  if (clean.length >= 2) return clean;
  return clean ? `d-${clean}` : '';
}

export const CONTACT_EMAIL = 'weblopk96@gmail.com';
export const GITHUB_SOURCE_URL = 'https://github.com/weblopk96/weblopk';
export const FORMSPREE_ENDPOINT = 'https://formspree.io/f/xoewqvro';

export const LOADING_IMAGE = {
  src: loadingBgWebp,
  alt: 'Architectural glass atrium inside the weblopk global software studio at twilight',
};

export const PAGE_HERO_IMAGES: Record<PageRoute, { src: string; alt: string }> = {
  '/': {
    src: heroStudioWebp,
    alt: 'Sunlit weblopk software engineering studio with dual monitors, walnut desks, and indoor plants',
  },
  '/services': {
    src: heroServicesWebp,
    alt: 'Multi-disciplinary engineering lab with curved code monitors and Android test devices',
  },
  '/work': {
    src: heroWorkWebp,
    alt: 'Contemporary architectural exhibition hall with diffused skylights and studio lighting',
  },
  '/blog': {
    src: heroServicesWebp,
    alt: 'Deep software engineering technical literature, architecture breakdowns, and systems design case studies',
  },
  '/chat': {
    src: heroContactWebp,
    alt: 'Direct developer consultation desk for live architecture conversations and messaging',
  },
  '/about': {
    src: heroAboutWebp,
    alt: 'Sunlit global collaboration lounge overlooking a city skyline with lush indoor plants',
  },
  '/contact': {
    src: heroContactWebp,
    alt: 'Senior software developer workstation with laptop, mechanical keyboard, and sunlit window',
  },
  '/start-project': {
    src: heroStartProjectWebp,
    alt: 'Product architecture table with wireframes, digital tablets, and colorful planning blocks',
  },
  '/policy': {
    src: heroWorkWebp,
    alt: 'Contemporary architectural hall representing transparent weblopk governance and policies',
  },
  '/sitemap': {
    src: heroStartProjectWebp,
    alt: 'Architectural table mapping out the weblopk software house site structure and routes',
  },
  '/admin': {
    src: heroContactWebp,
    alt: 'Studio administrator workstation for managing published client projects and settings',
  },
};

export const ALL_PRELOAD_IMAGES: string[] = [
  LOADING_IMAGE.src,
  PAGE_HERO_IMAGES['/'].src,
  PAGE_HERO_IMAGES['/services'].src,
  PAGE_HERO_IMAGES['/work'].src,
  PAGE_HERO_IMAGES['/about'].src,
  PAGE_HERO_IMAGES['/contact'].src,
  PAGE_HERO_IMAGES['/start-project'].src,
];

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

export function resolveDisciplineDisplay(
  disciplineId: string,
  customDisciplines: CustomDiscipline[]
): { label: string; palette: DisciplinePalette } {
  const core = SERVICES.find((s) => s.id === disciplineId);
  if (core) {
    return {
      label: core.shortTitle,
      palette: DISCIPLINE_COLORS[core.id],
    };
  }

  const custom = customDisciplines.find((d) => d.id === disciplineId);
  if (custom) {
    return {
      label: custom.label,
      palette: CUSTOM_COLOR_PALETTES[custom.colorKey] || CUSTOM_COLOR_PALETTES.blue,
    };
  }

  const fallbackLabel = disciplineId
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');

  return {
    label: fallbackLabel || 'Custom',
    palette: CUSTOM_COLOR_PALETTES.blue,
  };
}

