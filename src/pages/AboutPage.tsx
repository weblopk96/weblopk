import React, { useState } from 'react';
import {
  GLOBAL_REGIONS,
  HERO_IMAGE,
  PageRoute,
} from '../data/agencyData';
import { ResilientImage } from '../components/ResilientImage';
import { LiquidButton } from '../components/LiquidButton';
import { FluidLink } from '../components/FluidLink';

interface AboutPageProps {
  onNavigate: (route: PageRoute) => void;
}

const PROCESS_STEPS = [
  {
    index: '01',
    accentClass: 'text-blue-700',
    barClass: 'from-blue-600 to-indigo-600',
    title: 'Technical Discovery',
    description:
      'We audit existing codebases, search crawl logs, or gameplay prototypes to produce a clear architecture specification before writing production code.',
  },
  {
    index: '02',
    accentClass: 'text-emerald-700',
    barClass: 'from-emerald-600 to-teal-600',
    title: 'Weekly Sprint Builds',
    description:
      'Every Friday delivers a testable staging build—whether a live web preview, signed Android APK, Python CLI package, or playable Godot export.',
  },
  {
    index: '03',
    accentClass: 'text-amber-700',
    barClass: 'from-amber-500 to-orange-600',
    title: 'Automated Verification',
    description:
      'Continuous integration enforces TypeScript strictness, Kotlin unit suites, Playwright regression checks, and locked 60 FPS profiling.',
  },
  {
    index: '04',
    accentClass: 'text-rose-700',
    barClass: 'from-rose-600 to-pink-600',
    title: 'Global Deployment',
    description:
      'Clean production handoff with runbooks, edge CDN rules, Play Console submissions, and optional ongoing retainer engineering.',
  },
];

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  const [selectedRegionId, setSelectedRegionId] = useState(GLOBAL_REGIONS[0].id);
  const activeRegion =
    GLOBAL_REGIONS.find((r) => r.id === selectedRegionId) || GLOBAL_REGIONS[0];

  return (
    <div>
      {/* Hero Intro Split */}
      <section className="mx-auto max-w-[1360px] px-6 py-14 md:px-10 md:py-20">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold text-emerald-700">About weblopk · Global Studio</p>
              <h1 className="mt-3 font-display text-[clamp(2.25rem,4vw,3.6rem)] font-bold leading-[1.08] tracking-tight text-[#0F172A]">
                One multidisciplinary software house built for borderless delivery.
              </h1>
              <p className="mt-6 text-base leading-relaxed text-slate-600 md:text-lg">
                Founded as an engineering-first studio, weblopk brings web architects, Android
                engineers, Python automation specialists, Technical SEO analysts, and Godot game
                developers onto unified project teams.
              </p>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                Clients work directly with the engineers writing their code—never routed through
                layers of account managers or third-party subcontractors.
              </p>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-6">
              <LiquidButton variant="solid" onClick={() => onNavigate('/contact')}>
                Work With Our Team
              </LiquidButton>
              <FluidLink
                href="/services"
                onClick={() => onNavigate('/services')}
                className="text-sm font-medium"
              >
                Review Our Services
              </FluidLink>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[280px] lg:min-h-[420px] overflow-hidden rounded-xl border border-slate-200 bg-slate-900">
              <ResilientImage
                src={HERO_IMAGE.src}
                alt={HERO_IMAGE.alt}
                fallbackLabel="weblopk Engineering Studio"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Global Timezone Coverage Interactive Selector */}
      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-[1360px] px-6 py-16 md:px-10 md:py-20">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-blue-700">Worldwide Operations</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F172A] md:text-4xl">
              Synchronized across every major business timezone.
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5 flex flex-col gap-2">
              {GLOBAL_REGIONS.map((region) => {
                const isSelected = region.id === activeRegion.id;
                return (
                  <button
                    key={region.id}
                    type="button"
                    onClick={() => setSelectedRegionId(region.id)}
                    className={`flex items-center justify-between rounded-xl border px-5 py-4 text-left transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? 'border-blue-600 bg-gradient-to-r from-blue-600 to-indigo-600 text-white'
                        : 'border-slate-200 bg-[#F8FAFC] text-[#0F172A] hover:border-blue-600'
                    }`}
                  >
                    <span className="font-display text-base font-semibold">{region.region}</span>
                    <span
                      className={`font-mono text-xs tabular-nums ${
                        isSelected ? 'text-blue-100' : 'text-slate-500'
                      }`}
                    >
                      {region.utcWindow}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7 rounded-xl border border-blue-200 bg-gradient-to-br from-blue-50/70 via-white to-violet-50/60 p-8 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-blue-700">Active Regional Desk</span>
                  <span className="font-mono tabular-nums text-[#0F172A]">
                    {activeRegion.utcWindow}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-2xl font-bold tracking-tight text-[#0F172A] md:text-3xl">
                  {activeRegion.region}
                </h3>
                <p className="mt-2 text-sm font-medium text-slate-600">{activeRegion.cities}</p>

                <div className="mt-8 border-t border-slate-200 pt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-slate-500">Regional Track Record</p>
                    <p className="mt-1 font-display text-xl font-bold text-blue-700 tabular-nums">
                      {activeRegion.clientsServed}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Primary Client Demand</p>
                    <p className="mt-1 text-sm text-slate-700">{activeRegion.focus}</p>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-200 flex items-center justify-between gap-4">
                <p className="text-xs text-slate-500">
                  Daily overlap windows guaranteed for sprint standups.
                </p>
                <FluidLink
                  href="/contact"
                  onClick={() => onNavigate('/contact')}
                  className="text-xs font-semibold"
                >
                  Book Regional Slot
                </FluidLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Engineering Process */}
      <section className="mx-auto max-w-[1360px] px-6 py-16 md:px-10 md:py-20">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-rose-700">Delivery Cadence</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F172A] md:text-4xl">
            How every project moves from brief to production.
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {PROCESS_STEPS.map((step) => (
            <div
              key={step.index}
              className="relative overflow-hidden rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between"
            >
              <div
                aria-hidden="true"
                className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${step.barClass}`}
              />
              <div>
                <span className={`font-mono text-xs font-semibold tabular-nums ${step.accentClass}`}>
                  {step.index}.
                </span>
                <h3 className="mt-4 font-display text-lg font-bold tracking-tight text-[#0F172A]">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Global Partnership CTA */}
      <section className="bg-gradient-to-br from-[#0F172A] via-[#1E1B4B] to-[#311042] text-white">
        <div className="mx-auto max-w-[1360px] px-6 py-16 md:px-10 md:py-20">
          <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-sky-300">Global Collaboration</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white md:text-4xl">
                Ready to assemble a dedicated engineering team?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Tell us your timezone and scope across websites, Android, Python automation, SEO, or
                Godot games.
              </p>
            </div>
            <div className="shrink-0">
              <LiquidButton variant="light" onClick={() => onNavigate('/contact')}>
                Start a Project
              </LiquidButton>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
