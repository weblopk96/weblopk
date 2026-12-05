import React, { useState } from 'react';
import { ShieldCheck, Lock, FileText, HardDrive, Mail } from 'lucide-react';
import { CONTACT_EMAIL, PAGE_HERO_IMAGES, PageRoute } from '../data/agencyData';
import { PageHero } from '../components/PageHero';
import { LiquidButton } from '../components/LiquidButton';
import { FluidLink } from '../components/FluidLink';

interface PolicyPageProps {
  onNavigate: (route: PageRoute) => void;
}

type PolicySectionId = 'privacy' | 'terms' | 'caching' | 'security';

interface PolicySection {
  id: PolicySectionId;
  index: string;
  title: string;
  badge: string;
  accentClass: string;
  barClass: string;
  borderClass: string;
  icon: React.ComponentType<{ size?: number; className?: string; 'aria-hidden'?: boolean }>;
  summary: string;
  points: { heading: string; detail: string }[];
}

const POLICY_SECTIONS: PolicySection[] = [
  {
    id: 'privacy',
    index: '01',
    title: 'Privacy Policy & Data Protection',
    badge: 'Last Updated · December 2026',
    accentClass: 'text-blue-700',
    barClass: 'from-blue-600 to-indigo-600',
    borderClass: 'border-blue-200',
    icon: Lock,
    summary:
      'weblopk collects only the information you explicitly submit when contacting a developer or scoping a project. We never sell, rent, or broker personal data to third-party advertisers.',
    points: [
      {
        heading: 'Information Collected',
        detail:
          'When you submit the Contact a Developer or Start a Project forms, we collect your name, email address, optional phone/WhatsApp number, company timezone, and technical brief solely to evaluate and respond to your inquiry.',
      },
      {
        heading: 'Form Processing & Delivery',
        detail:
          'Submitted messages are transmitted over encrypted HTTPS via our form processing gateway directly to our engineering desk so a senior developer can reply promptly.',
      },
      {
        heading: 'Data Retention & Deletion Rights',
        detail:
          `You may request access to, correction of, or complete deletion of any correspondence or project brief at any time by writing to ${CONTACT_EMAIL}.`,
      },
    ],
  },
  {
    id: 'terms',
    index: '02',
    title: 'Terms of Service & Client Ownership',
    badge: 'Engagement Terms',
    accentClass: 'text-emerald-700',
    barClass: 'from-emerald-600 to-teal-600',
    borderClass: 'border-emerald-200',
    icon: FileText,
    summary:
      'Submitting an inquiry or project brief initiates a technical review and does not create a binding contract until a formal Statement of Work or Master Services Agreement is signed.',
    points: [
      {
        heading: 'Intellectual Property Ownership',
        detail:
          'Upon final milestone settlement under an executed client agreement, custom source code, Godot assets, Android APKs, and automation scripts produced specifically for your project belong 100% to your organization.',
      },
      {
        heading: 'Confidentiality & NDAs',
        detail:
          'All architectural briefs, search telemetry, product ideas, and business metrics shared with weblopk are treated as strictly confidential. Mutual non-disclosure agreements are executed prior to codebase audits upon request.',
      },
      {
        heading: 'Acceptable Use',
        detail:
          'Visitors agree not to misuse site forms for automated spam, unauthorized scraping, denial-of-service probes, or malicious payload testing.',
      },
    ],
  },
  {
    id: 'caching',
    index: '03',
    title: 'Cookies & Browser Caching Policy',
    badge: 'Zero Ad Trackers',
    accentClass: 'text-amber-700',
    barClass: 'from-amber-500 to-orange-600',
    borderClass: 'border-amber-200',
    icon: HardDrive,
    summary:
      'weblopk prioritizes speed without invasive surveillance. We do not load behavioral advertising cookies or cross-site tracking pixels.',
    points: [
      {
        heading: 'Local Browser Resource Caching',
        detail:
          'Our website uses standard browser Cache Storage (weblopk-site-v3) and an offline-resilient Service Worker strictly to preload typography, hero imagery, and page bundles so transitions across sections remain instant.',
      },
      {
        heading: 'No Behavioral Advertising Cookies',
        detail:
          'We do not place third-party retargeting cookies, social tracking beacons, or fingerprinting scripts on visitor browsers.',
      },
      {
        heading: 'Managing Browser Storage',
        detail:
          'You can clear cached website resources at any time through your browser site-settings panel without affecting your ability to browse or contact our team.',
      },
    ],
  },
  {
    id: 'security',
    index: '04',
    title: 'Security & Responsible Disclosure',
    badge: 'security.txt Compliant',
    accentClass: 'text-rose-700',
    barClass: 'from-rose-600 to-pink-600',
    borderClass: 'border-rose-200',
    icon: ShieldCheck,
    summary:
      'Engineering security starts at the edge. We safeguard submissions with transport-layer encryption, strict input validation, and clear disclosure channels.',
    points: [
      {
        heading: 'Transport & Application Hardening',
        detail:
          'All pages and form endpoints communicate over TLS/HTTPS. Client-side code contains no privileged private keys or database credentials.',
      },
      {
        heading: 'Reporting a Vulnerability',
        detail:
          `If you identify a potential security issue on weblopk.com, please report it responsibly via ${CONTACT_EMAIL} or inspect our public /.well-known/security.txt policy file.`,
      },
      {
        heading: 'Response Commitment',
        detail:
          'Verified security reports are acknowledged promptly by our engineering leads and patched with priority release turnaround.',
      },
    ],
  },
];

export const PolicyPage: React.FC<PolicyPageProps> = ({ onNavigate }) => {
  const [activeId, setActiveId] = useState<PolicySectionId>('privacy');
  const hero = PAGE_HERO_IMAGES['/policy'];

  const scrollToPolicy = (id: PolicySectionId) => {
    setActiveId(id);
    const el = document.getElementById(`policy-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div>
      {/* Hero Section with Background Image */}
      <PageHero
        imageSrc={hero.src}
        imageAlt={hero.alt}
        kicker="Governance · Transparency & Compliance"
        kickerClassName="text-sky-300"
        title="Website Policies & Engineering Commitments."
        subtitle="Clear, human-readable policies covering how weblopk protects your project data, handles browser caching, transfers custom software ownership, and responds to security disclosures."
      >
        <LiquidButton variant="light" onClick={() => onNavigate('/contact')}>
          Contact Our Team
        </LiquidButton>
        <FluidLink
          darkSurface
          href="/start-project"
          onClick={() => onNavigate('/start-project')}
          className="text-sm font-medium"
        >
          Start a Project
        </FluidLink>
      </PageHero>

      <div className="mx-auto max-w-[1360px] px-6 py-14 md:px-10 md:py-20">
        {/* Quick Policy Jump Navigation */}
        <div
          role="navigation"
          aria-label="Website policy sections"
          className="flex flex-wrap gap-2.5 border-b border-slate-200 pb-6"
        >
          {POLICY_SECTIONS.map((sec) => {
            const isSelected = activeId === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => scrollToPolicy(sec.id)}
                className={`px-4 py-2.5 rounded-full border text-xs font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? 'border-slate-900 bg-[#0F172A] text-white shadow-sm'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-blue-600 hover:text-[#0F172A]'
                }`}
              >
                <span className="font-mono mr-1.5 opacity-80">{sec.index}.</span>
                {sec.title.split('&')[0].trim()}
              </button>
            );
          })}
        </div>

        {/* Policy Sections Grid */}
        <div className="mt-12 space-y-10">
          {POLICY_SECTIONS.map((section) => {
            const Icon = section.icon;
            return (
              <article
                id={`policy-${section.id}`}
                key={section.id}
                className={`relative overflow-hidden rounded-2xl border ${section.borderClass} bg-white p-7 md:p-10 shadow-[0_12px_36px_-18px_rgba(15,23,42,0.12)] scroll-mt-24`}
              >
                <div
                  aria-hidden="true"
                  className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${section.barClass}`}
                />

                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="flex items-start gap-4">
                    <span
                      className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-50 border ${section.borderClass} ${section.accentClass}`}
                    >
                      <Icon size={20} aria-hidden={true} />
                    </span>
                    <div>
                      <span className={`font-mono text-xs font-semibold ${section.accentClass}`}>
                        Section {section.index} · {section.badge}
                      </span>
                      <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0F172A] md:text-3xl">
                        {section.title}
                      </h2>
                    </div>
                  </div>
                </div>

                <p className="mt-5 max-w-3xl text-base leading-relaxed text-slate-700">
                  {section.summary}
                </p>

                <div className="mt-8 grid grid-cols-1 gap-6 border-t border-slate-100 pt-7 md:grid-cols-3">
                  {section.points.map((point) => (
                    <div key={point.heading} className="rounded-xl bg-[#F8FAFC] p-5 border border-slate-100">
                      <h3 className="font-display text-sm font-bold text-[#0F172A]">
                        {point.heading}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-slate-600">
                        {point.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </article>
            );
          })}
        </div>

        {/* Policy Inquiry Band */}
        <section className="mt-14 overflow-hidden rounded-2xl bg-gradient-to-br from-[#0F172A] via-[#1E1B4B] to-[#311042] p-8 md:p-12 text-white">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-sky-300">Policy &amp; Compliance Desk</p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-white md:text-3xl">
                Questions about privacy, NDAs, or project terms?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Reach our team directly at{' '}
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="font-semibold text-sky-300 underline underline-offset-4 hover:text-white"
                >
                  {CONTACT_EMAIL}
                </a>{' '}
                or send a message through our developer contact page.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 shrink-0">
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
              >
                <Mail size={14} aria-hidden="true" />
                <span>{CONTACT_EMAIL}</span>
              </a>
              <LiquidButton variant="light" onClick={() => onNavigate('/contact')}>
                Contact Developer
              </LiquidButton>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
