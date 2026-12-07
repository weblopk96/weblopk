import React, { useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Compass,
  FolderGit2,
  Globe2,
  Home,
  Layers,
  Mail,
  Network,
  Rocket,
  ShieldCheck,
  FileCode2,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  CONTACT_EMAIL,
  DisciplineId,
  PAGE_HERO_IMAGES,
  PageRoute,
  SERVICES,
} from '../data/agencyData';
import { PageHero } from '../components/PageHero';
import { LiquidButton } from '../components/LiquidButton';
import { FluidLink } from '../components/FluidLink';

interface SitemapPageProps {
  onNavigate: (route: PageRoute, discipline?: DisciplineId) => void;
}

interface BranchLeaf {
  label: string;
  route?: PageRoute;
  discipline?: DisciplineId;
  externalHref?: string;
}

interface MindMapBranch {
  id: string;
  title: string;
  route: PageRoute;
  pathLabel: string;
  summary: string;
  accentText: string;
  borderClass: string;
  stemBgClass: string;
  dotBgClass: string;
  barGradientClass: string;
  glowClass: string;
  strokeColor: string;
  icon: React.ComponentType<{ size?: number; className?: string; 'aria-hidden'?: boolean }>;
  leaves: BranchLeaf[];
}

const LEFT_BRANCHES: MindMapBranch[] = [
  {
    id: 'services',
    title: 'Services',
    route: '/services',
    pathLabel: '/services',
    summary: 'Deep-dive specifications, sprint timelines, and tooling for all five practices.',
    accentText: 'text-blue-700',
    borderClass: 'border-blue-200',
    stemBgClass: 'bg-blue-200',
    dotBgClass: 'bg-blue-600',
    barGradientClass: 'from-blue-600 to-indigo-600',
    glowClass: 'shadow-[0_20px_45px_-16px_rgba(37,99,235,0.28)] border-blue-400',
    strokeColor: '#2563EB',
    icon: Layers,
    leaves: SERVICES.map((s) => ({
      label: `${s.index}. ${s.shortTitle}`,
      route: '/services' as PageRoute,
      discipline: s.id,
    })),
  },
  {
    id: 'work',
    title: 'Work Archive',
    route: '/work',
    pathLabel: '/work',
    summary: 'Studio portfolio showcase intentionally kept clear for custom inquiries.',
    accentText: 'text-emerald-700',
    borderClass: 'border-emerald-200',
    stemBgClass: 'bg-emerald-200',
    dotBgClass: 'bg-emerald-600',
    barGradientClass: 'from-emerald-600 to-teal-600',
    glowClass: 'shadow-[0_20px_45px_-16px_rgba(5,150,105,0.28)] border-emerald-400',
    strokeColor: '#059669',
    icon: FolderGit2,
    leaves: [
      { label: 'Showcase Hero & Empty State', route: '/work' },
      { label: 'Request Custom Reference', route: '/contact' },
    ],
  },
  {
    id: 'blog',
    title: 'Engineering Journal',
    route: '/blog',
    pathLabel: '/blog',
    summary: '21 in-depth, 2,000+ word technical publications with multiple architecture diagrams.',
    accentText: 'text-sky-700',
    borderClass: 'border-sky-200',
    stemBgClass: 'bg-sky-200',
    dotBgClass: 'bg-sky-600',
    barGradientClass: 'from-sky-600 to-blue-600',
    glowClass: 'shadow-[0_20px_45px_-16px_rgba(2,132,199,0.28)] border-sky-400',
    strokeColor: '#0284C7',
    icon: BookOpen,
    leaves: [
      { label: 'Websites & Web Apps (5 Articles)', route: '/blog' },
      { label: 'Android App Dev (4 Articles)', route: '/blog' },
      { label: 'Python Automation (4 Articles)', route: '/blog' },
      { label: 'Technical SEO (4 Articles)', route: '/blog' },
      { label: 'Godot Game Dev (4 Articles)', route: '/blog' },
    ],
  },
  {
    id: 'about',
    title: 'About Studio',
    route: '/about',
    pathLabel: '/about',
    summary: 'Worldwide timezone operations and 3D brief-to-production delivery cadence.',
    accentText: 'text-violet-700',
    borderClass: 'border-violet-200',
    stemBgClass: 'bg-violet-200',
    dotBgClass: 'bg-violet-600',
    barGradientClass: 'from-violet-600 to-purple-600',
    glowClass: 'shadow-[0_20px_45px_-16px_rgba(124,58,237,0.28)] border-violet-400',
    strokeColor: '#7C3AED',
    icon: Globe2,
    leaves: [
      { label: 'Regional Timezone Desks (4 Regions)', route: '/about' },
      { label: '3D Delivery Cadence (01–04)', route: '/about' },
    ],
  },
];

const RIGHT_BRANCHES: MindMapBranch[] = [
  {
    id: 'start-project',
    title: 'Start a Project',
    route: '/start-project',
    pathLabel: '/start-project',
    summary: 'Full scope intake builder with multi-discipline selection, budget, and schedule.',
    accentText: 'text-amber-700',
    borderClass: 'border-amber-200',
    stemBgClass: 'bg-amber-200',
    dotBgClass: 'bg-amber-600',
    barGradientClass: 'from-amber-500 to-orange-600',
    glowClass: 'shadow-[0_20px_45px_-16px_rgba(217,119,6,0.28)] border-amber-400',
    strokeColor: '#D97706',
    icon: Rocket,
    leaves: [
      { label: 'Discipline Multi-Select & Budget', route: '/start-project' },
      { label: 'Mandatory Phone / WhatsApp Intake', route: '/start-project' },
      { label: 'Formspree Brief & Status Modal', route: '/start-project' },
    ],
  },
  {
    id: 'contact',
    title: 'Contact Developer',
    route: '/contact',
    pathLabel: '/contact',
    summary: 'Direct technical messaging desk connecting visitors straight to builders.',
    accentText: 'text-cyan-700',
    borderClass: 'border-cyan-200',
    stemBgClass: 'bg-cyan-200',
    dotBgClass: 'bg-cyan-600',
    barGradientClass: 'from-cyan-600 to-sky-600',
    glowClass: 'shadow-[0_20px_45px_-16px_rgba(8,145,178,0.28)] border-cyan-400',
    strokeColor: '#0891B2',
    icon: Mail,
    leaves: [
      { label: `Direct Email: ${CONTACT_EMAIL}`, externalHref: `mailto:${CONTACT_EMAIL}` },
      { label: 'Developer Message Form & Modal', route: '/contact' },
    ],
  },
  {
    id: 'policy',
    title: 'Website Policies & SEO',
    route: '/policy',
    pathLabel: '/policy',
    summary: 'Privacy, IP ownership, browser caching, security disclosure, and crawler files.',
    accentText: 'text-rose-700',
    borderClass: 'border-rose-200',
    stemBgClass: 'bg-rose-200',
    dotBgClass: 'bg-rose-600',
    barGradientClass: 'from-rose-600 to-pink-600',
    glowClass: 'shadow-[0_20px_45px_-16px_rgba(225,29,72,0.28)] border-rose-400',
    strokeColor: '#E11D48',
    icon: ShieldCheck,
    leaves: [
      { label: 'Privacy, Terms & Browser Caching', route: '/policy' },
      { label: 'XML Sitemap (/sitemap.xml)', externalHref: '/sitemap.xml' },
      { label: 'Robots (/robots.txt)', externalHref: '/robots.txt' },
      { label: 'Security Policy (security.txt)', externalHref: '/.well-known/security.txt' },
    ],
  },
];

const HOME_LEAVES: BranchLeaf[] = [
  { label: 'Full-Bleed Studio Hero', route: '/' },
  { label: 'Global Client Trust Strip', route: '/' },
  { label: '3D Capabilities Orbit', route: '/' },
  { label: 'Empty Work Showcase Notice', route: '/work' },
];

export const SitemapPage: React.FC<SitemapPageProps> = ({ onNavigate }) => {
  const [expanded, setExpanded] = useState(true);
  const [hoveredBranch, setHoveredBranch] = useState<string | null>(null);
  const hero = PAGE_HERO_IMAGES['/sitemap'];

  const renderBranchNode = (branch: MindMapBranch, side: 'left' | 'right') => {
    const Icon = branch.icon;
    const isHovered = hoveredBranch === branch.id;

    return (
      <motion.div
        key={branch.id}
        onMouseEnter={() => setHoveredBranch(branch.id)}
        onMouseLeave={() => setHoveredBranch(null)}
        whileHover={{ y: -3 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className={`relative overflow-hidden rounded-2xl border bg-white p-5 transition-all duration-200 ${
          isHovered
            ? branch.glowClass
            : `${branch.borderClass} shadow-[0_10px_28px_-14px_rgba(15,23,42,0.10)]`
        }`}
      >
        <div
          aria-hidden="true"
          className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${branch.barGradientClass}`}
        />

        {/* Branch Header Button */}
        <button
          type="button"
          onClick={() => onNavigate(branch.route)}
          className="group w-full text-left flex items-start justify-between gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <div className="flex items-start gap-3">
            <span
              className={`mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-50 border ${branch.borderClass} ${branch.accentText}`}
            >
              <Icon size={17} aria-hidden={true} />
            </span>
            <div>
              <span className={`font-mono text-[11px] font-semibold ${branch.accentText}`}>
                {branch.pathLabel}
              </span>
              <h3 className="font-display text-lg font-bold text-[#0F172A] group-hover:text-blue-700 transition-colors">
                {branch.title}
              </h3>
            </div>
          </div>

          <ArrowUpRight
            size={16}
            className={`mt-1 shrink-0 ${branch.accentText} transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5`}
            aria-hidden="true"
          />
        </button>

        <p className="mt-2.5 text-xs leading-relaxed text-slate-600">{branch.summary}</p>

        {/* Sub-branch Mind Map Tree Leaves */}
        {expanded && (
          <div
            className={`mt-4 pt-3 border-t border-slate-100 relative ${
              side === 'left' ? 'pl-4' : 'pl-4'
            }`}
          >
            {/* Vertical Mind Map Trunk Line */}
            <div
              aria-hidden="true"
              className={`absolute left-1.5 top-4 bottom-3 w-0.5 rounded-full ${branch.stemBgClass}`}
            />

            <ul className="space-y-2">
              {branch.leaves.map((leaf) => {
                const disciplineDotMap: Record<DisciplineId, string> = {
                  websites: 'bg-blue-600',
                  android: 'bg-emerald-600',
                  python: 'bg-amber-600',
                  seo: 'bg-violet-600',
                  godot: 'bg-rose-600',
                };

                return (
                  <li key={leaf.label} className="relative flex items-center gap-2.5">
                    {/* Horizontal Mind Map Twig Connector */}
                    <span
                      aria-hidden="true"
                      className={`absolute -left-2.5 h-0.5 w-2.5 ${branch.stemBgClass}`}
                    />
                    <span
                      aria-hidden="true"
                      className={`h-2 w-2 shrink-0 rounded-full ${
                        leaf.discipline ? disciplineDotMap[leaf.discipline] : branch.dotBgClass
                      }`}
                    />
                    {leaf.externalHref ? (
                      <a
                        href={leaf.externalHref}
                        className="text-xs font-medium text-slate-700 hover:text-blue-700 hover:underline underline-offset-4 transition-colors"
                      >
                        {leaf.label}
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          leaf.route && onNavigate(leaf.route, leaf.discipline)
                        }
                        className="text-left text-xs font-medium text-slate-700 hover:text-blue-700 hover:underline underline-offset-4 transition-colors cursor-pointer"
                      >
                        {leaf.label}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </motion.div>
    );
  };

  return (
    <div>
      {/* Hero Section with Background Image */}
      <PageHero
        imageSrc={hero.src}
        imageAlt={hero.alt}
        kicker="Site Architecture · Interactive Mind Map"
        kickerClassName="text-sky-300"
        title="Explore the entire weblopk sitemap as a mind map."
        subtitle="Navigate every route, engineering discipline, contact workflow, website policy, and search crawler endpoint from one interactive visual tree."
      >
        <LiquidButton variant="light" onClick={() => onNavigate('/start-project')}>
          Start a Project
        </LiquidButton>
        <FluidLink
          darkSurface
          href="/contact"
          onClick={() => onNavigate('/contact')}
          className="text-sm font-medium"
        >
          Contact a Developer
        </FluidLink>
      </PageHero>

      <section className="mx-auto max-w-[1360px] px-6 py-14 md:px-10 md:py-20">
        {/* Top Controls Bar */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-slate-200 pb-6">
          <div>
            <p className="text-xs font-semibold text-blue-700">Visual Architecture Tree</p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0F172A] md:text-3xl">
              Complete Website Mind Map
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:border-blue-600 hover:text-[#0F172A] transition-colors cursor-pointer"
            >
              <Network size={14} aria-hidden="true" />
              <span>{expanded ? 'Collapse Sub-Branches' : 'Expand All Branches'}</span>
            </button>
            <a
              href="/sitemap.xml"
              className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-[#F8FAFC] px-4 py-2 text-xs font-semibold text-slate-700 hover:border-blue-600 hover:text-blue-700 transition-colors"
            >
              <FileCode2 size={14} aria-hidden="true" />
              <span>XML Sitemap</span>
            </a>
          </div>
        </div>

        {/* Mind Map Canvas with Radial Split SVG Branches */}
        <div
          className="relative mt-10 rounded-3xl border border-slate-200 bg-[#F8FAFC] p-5 sm:p-8 md:p-10 overflow-hidden"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, rgba(148, 163, 184, 0.28) 1px, transparent 0)',
            backgroundSize: '24px 24px',
          }}
        >
          {/* Desktop Curved Mind Map Connector Splines (Center Root -> Left & Right Wings) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1200 760"
            preserveAspectRatio="none"
            className="pointer-events-none hidden lg:block absolute inset-0 h-full w-full"
          >
            {/* Left Wing Connections */}
            <path
              d="M 520 350 C 440 350, 440 130, 360 130"
              fill="none"
              stroke="#2563EB"
              strokeWidth={hoveredBranch === 'services' ? 3.5 : 2}
              strokeOpacity={hoveredBranch && hoveredBranch !== 'services' ? 0.25 : 0.75}
              strokeDasharray="6 4"
            />
            <path
              d="M 520 380 C 450 380, 440 380, 360 380"
              fill="none"
              stroke="#059669"
              strokeWidth={hoveredBranch === 'work' ? 3.5 : 2}
              strokeOpacity={hoveredBranch && hoveredBranch !== 'work' ? 0.25 : 0.75}
              strokeDasharray="6 4"
            />
            <path
              d="M 520 410 C 440 410, 440 620, 360 620"
              fill="none"
              stroke="#7C3AED"
              strokeWidth={hoveredBranch === 'about' ? 3.5 : 2}
              strokeOpacity={hoveredBranch && hoveredBranch !== 'about' ? 0.25 : 0.75}
              strokeDasharray="6 4"
            />

            {/* Right Wing Connections */}
            <path
              d="M 680 350 C 760 350, 760 130, 840 130"
              fill="none"
              stroke="#D97706"
              strokeWidth={hoveredBranch === 'start-project' ? 3.5 : 2}
              strokeOpacity={hoveredBranch && hoveredBranch !== 'start-project' ? 0.25 : 0.75}
              strokeDasharray="6 4"
            />
            <path
              d="M 680 380 C 750 380, 760 380, 840 380"
              fill="none"
              stroke="#0891B2"
              strokeWidth={hoveredBranch === 'contact' ? 3.5 : 2}
              strokeOpacity={hoveredBranch && hoveredBranch !== 'contact' ? 0.25 : 0.75}
              strokeDasharray="6 4"
            />
            <path
              d="M 680 410 C 760 410, 760 620, 840 620"
              fill="none"
              stroke="#E11D48"
              strokeWidth={hoveredBranch === 'policy' ? 3.5 : 2}
              strokeOpacity={hoveredBranch && hoveredBranch !== 'policy' ? 0.25 : 0.75}
              strokeDasharray="6 4"
            />
          </svg>

          <div className="relative z-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            {/* Left Wing (Discovery & Capabilities) */}
            <div className="lg:col-span-4 space-y-6 order-2 lg:order-1">
              {LEFT_BRANCHES.map((branch) => renderBranchNode(branch, 'left'))}
            </div>

            {/* Central Mind Map Root Node */}
            <div className="lg:col-span-4 flex flex-col items-center order-1 lg:order-2">
              <div className="w-full max-w-sm overflow-hidden rounded-3xl bg-gradient-to-br from-[#0F172A] via-[#1E1B4B] to-[#311042] p-7 text-white shadow-[0_28px_70px_-18px_rgba(15,23,42,0.45)] border border-indigo-500/30">
                <div className="h-1.5 -mx-7 -mt-7 mb-6 bg-gradient-to-r from-blue-500 via-emerald-400 via-amber-400 to-rose-500" />

                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-mono font-semibold text-sky-300">
                    <Compass size={13} aria-hidden="true" />
                    <span>ROOT HUB · /</span>
                  </span>
                  <span className="font-mono text-[11px] text-slate-300">8 Pages</span>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate('/')}
                  className="group mt-5 w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-3xl font-bold tracking-tight bg-gradient-to-r from-sky-300 via-emerald-300 to-amber-300 bg-clip-text text-transparent">
                      weblopk
                    </span>
                    <Home
                      size={18}
                      className="text-sky-300 transition-transform group-hover:scale-110"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">
                    Main landing page &amp; preloader hub connecting every service practice, regional
                    delivery desk, contact line, and policy route.
                  </p>
                </button>

                {expanded && (
                  <div className="mt-5 border-t border-white/15 pt-4 pl-3 relative">
                    <div
                      aria-hidden="true"
                      className="absolute left-1 top-5 bottom-2 w-0.5 rounded-full bg-sky-400/40"
                    />
                    <ul className="space-y-2">
                      {HOME_LEAVES.map((leaf) => (
                        <li key={leaf.label} className="relative flex items-center gap-2.5">
                          <span
                            aria-hidden="true"
                            className="absolute -left-2 h-0.5 w-2 bg-sky-400/40"
                          />
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400"
                          />
                          <button
                            type="button"
                            onClick={() => leaf.route && onNavigate(leaf.route)}
                            className="text-left text-xs text-slate-200 hover:text-sky-300 hover:underline underline-offset-4 transition-colors cursor-pointer"
                          >
                            {leaf.label}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            {/* Right Wing (Intake, Contact & Governance) */}
            <div className="lg:col-span-4 space-y-6 order-3">
              {RIGHT_BRANCHES.map((branch) => renderBranchNode(branch, 'right'))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
