import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import {
  CaseStudy,
  DISCIPLINE_COLORS,
  DisciplineId,
  HERO_IMAGE,
  PageRoute,
  SERVICES,
} from '../data/agencyData';
import { LiquidButton } from '../components/LiquidButton';
import { FluidLink } from '../components/FluidLink';
import { ResilientImage } from '../components/ResilientImage';

interface HomePageProps {
  onNavigate: (route: PageRoute, discipline?: DisciplineId) => void;
  onSelectStudy: (study: CaseStudy) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {

  return (
    <div>
      {/* Hero Section with subtle colorful atmospheric backdrop */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 right-0 h-[480px] w-[620px] rounded-full bg-gradient-to-br from-blue-100/70 via-violet-100/60 to-rose-100/60 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-40 -left-24 h-[360px] w-[420px] rounded-full bg-gradient-to-tr from-emerald-100/60 via-sky-100/50 to-amber-100/50 blur-3xl"
        />

        <div className="relative mx-auto max-w-[1360px] px-6 pt-12 pb-16 md:px-10 md:pt-16 md:pb-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12 items-stretch">
            {/* Left Column: Value Proposition */}
            <div className="lg:col-span-6 flex flex-col justify-between py-2">
              <div>
                <p className="text-xs font-semibold tracking-wide text-blue-700">
                  Global Software House · Distributed Engineering Worldwide
                </p>
                <h1 className="mt-5 font-display text-[clamp(2.35rem,4.2vw,3.9rem)] font-bold leading-[1.06] tracking-tight text-[#0F172A]">
                  We build{' '}
                  <span className="bg-gradient-to-r from-blue-600 via-violet-600 to-rose-600 bg-clip-text text-transparent">
                    websites, Android apps, Python automation, SEO,
                  </span>{' '}
                  and Godot games.
                </h1>
                <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-600 md:text-lg">
                  weblopk partners with startups, mid-market operators, and enterprise teams across 32
                  countries to ship durable software—from high-speed web platforms to automated
                  pipelines and cross-platform games.
                </p>
              </div>

              <div className="mt-10 flex flex-wrap items-center gap-6">
                <LiquidButton variant="solid" onClick={() => onNavigate('/contact')}>
                  Start a Project
                </LiquidButton>
                <FluidLink
                  href="/work"
                  onClick={() => onNavigate('/work')}
                  className="text-sm font-medium"
                >
                  Explore Selected Work
                </FluidLink>
              </div>
            </div>

            {/* Right Column: Colorful Studio Photography */}
            <div className="lg:col-span-6">
              <div className="group relative h-full min-h-[300px] lg:min-h-[460px] w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-900 shadow-sm">
                <ResilientImage
                  src={HERO_IMAGE.src}
                  alt={HERO_IMAGE.alt}
                  fallbackLabel="weblopk Global Studio"
                  className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent"
                />
                <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                  <p className="text-xs font-medium text-sky-300">
                    Engineering Desk · Americas, Europe, MENA &amp; Asia-Pacific
                  </p>
                  <p className="mt-1 font-display text-lg font-semibold tracking-tight">
                    Five specialized practices under one roof.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Full-Width 4-Column Quantitative Proof Strip */}
          <div className="mt-14 grid grid-cols-2 gap-6 border-y border-slate-200 py-8 lg:grid-cols-4">
            <div>
              <p className="font-display text-3xl font-bold tracking-tight text-blue-700 tabular-nums md:text-4xl">
                143+
              </p>
              <p className="mt-1 text-xs text-slate-600">Production launches shipped globally</p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold tracking-tight text-emerald-700 tabular-nums md:text-4xl">
                32
              </p>
              <p className="mt-1 text-xs text-slate-600">Countries served across 4 continents</p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold tracking-tight text-amber-700 tabular-nums md:text-4xl">
                5
              </p>
              <p className="mt-1 text-xs text-slate-600">Core engineering disciplines in-house</p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold tracking-tight text-rose-700 tabular-nums md:text-4xl">
                98.4%
              </p>
              <p className="mt-1 text-xs text-slate-600">Sprint milestone delivery rate</p>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities Asymmetric Grid */}
      <section className="mx-auto max-w-[1360px] px-6 py-16 md:px-10 md:py-20">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-semibold text-violet-700">Core Engineering Practices</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F172A] md:text-4xl">
              Built end-to-end without outsourcing handoffs.
            </h2>
          </div>
          <FluidLink
            href="/services"
            onClick={() => onNavigate('/services')}
            className="text-sm font-medium"
          >
            Compare All Capabilities
          </FluidLink>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-6">
          {SERVICES.map((service, idx) => {
            const spanClass = idx < 2 ? 'md:col-span-3' : 'md:col-span-2';
            const palette = DISCIPLINE_COLORS[service.id];
            return (
              <button
                key={service.id}
                type="button"
                onClick={() => onNavigate('/services', service.id)}
                className={`group relative overflow-hidden flex flex-col justify-between text-left rounded-xl border border-slate-200 bg-white p-7 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 ${palette.hoverBorderClass} cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${spanClass}`}
              >
                <div
                  aria-hidden="true"
                  className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${palette.gradientBarClass} opacity-80 transition-opacity group-hover:opacity-100`}
                />
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className={`font-mono font-medium tabular-nums ${palette.textClass}`}>
                      {service.index}.
                    </span>
                    <ArrowUpRight
                      size={16}
                      className="text-slate-400 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#0F172A]"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-5 font-display text-xl font-bold tracking-tight text-[#0F172A]">
                    {service.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">{service.summary}</p>
                </div>

                <div className="mt-8 border-t border-slate-100 pt-4 flex items-center justify-between gap-4 text-xs text-slate-500">
                  <span className="truncate">{service.stack.slice(0, 3).join(' · ')}</span>
                  <span className={`shrink-0 font-semibold tabular-nums ${palette.textClass}`}>
                    {service.timeline}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Work Showcase (Empty State) */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-[1360px] px-6 py-16 md:px-10 md:py-20">
          <div className="flex flex-col gap-6 rounded-xl border border-dashed border-slate-300 bg-[#F8FAFC] p-8 md:flex-row md:items-center md:justify-between md:p-10">
            <div className="max-w-xl">
              <p className="text-xs font-semibold text-emerald-700">Work Showcase</p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0F172A] md:text-3xl">
                No projects published yet.
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Our work gallery is intentionally kept empty. Contact us directly to discuss
                custom builds across web, Android, Python, SEO, or Godot.
              </p>
            </div>
            <div className="shrink-0">
              <FluidLink
                href="/work"
                onClick={() => onNavigate('/work')}
                className="text-sm font-medium"
              >
                Open Work Page
              </FluidLink>
            </div>
          </div>
        </div>
      </section>

      {/* Rich Deep Indigo-Midnight Global CTA Band */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0F172A] via-[#1E1B4B] to-[#311042] text-white">
        <div className="mx-auto max-w-[1360px] px-6 py-20 md:px-10 md:py-24">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-8">
              <p className="text-xs font-semibold text-sky-300">Worldwide Client Coverage</p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white md:text-5xl">
                Ready to ship your next website, Android app, automation, or game?
              </h2>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300">
                Tell us which timezone you operate in and what you need built. A senior technical
                lead responds within one business day with architecture notes and a sprint timeline.
              </p>
            </div>
            <div className="lg:col-span-4 flex lg:justify-end">
              <LiquidButton variant="light" onClick={() => onNavigate('/contact')}>
                Schedule Discovery Call
              </LiquidButton>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
