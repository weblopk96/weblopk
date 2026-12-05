import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import {
  GLOBAL_REGIONS,
  PAGE_HERO_IMAGES,
  PageRoute,
} from '../data/agencyData';
import { PageHero } from '../components/PageHero';
import { LiquidButton } from '../components/LiquidButton';
import { FluidLink } from '../components/FluidLink';

interface AboutPageProps {
  onNavigate: (route: PageRoute) => void;
}

interface ProcessStepItem {
  index: string;
  phaseLabel: string;
  accentClass: string;
  badgeGradientClass: string;
  barClass: string;
  glowShadowClass: string;
  title: string;
  description: string;
}

const PROCESS_STEPS: ProcessStepItem[] = [
  {
    index: '01',
    phaseLabel: 'Phase 01 · Architecture',
    accentClass: 'text-blue-700',
    badgeGradientClass: 'from-blue-600 to-indigo-600',
    barClass: 'from-blue-600 to-indigo-600',
    glowShadowClass: 'shadow-[0_30px_70px_-18px_rgba(37,99,235,0.32)] border-blue-200',
    title: 'Technical Discovery',
    description:
      'We audit existing codebases, search crawl logs, or gameplay prototypes to produce a clear architecture specification before writing production code.',
  },
  {
    index: '02',
    phaseLabel: 'Phase 02 · Iteration',
    accentClass: 'text-emerald-700',
    badgeGradientClass: 'from-emerald-600 to-teal-600',
    barClass: 'from-emerald-600 to-teal-600',
    glowShadowClass: 'shadow-[0_30px_70px_-18px_rgba(5,150,105,0.32)] border-emerald-200',
    title: 'Weekly Sprint Builds',
    description:
      'Every Friday delivers a testable staging build—whether a live web preview, signed Android APK, Python CLI package, or playable Godot export.',
  },
  {
    index: '03',
    phaseLabel: 'Phase 03 · Quality Gates',
    accentClass: 'text-amber-700',
    badgeGradientClass: 'from-amber-500 to-orange-600',
    barClass: 'from-amber-500 to-orange-600',
    glowShadowClass: 'shadow-[0_30px_70px_-18px_rgba(217,119,6,0.32)] border-amber-200',
    title: 'Automated Verification',
    description:
      'Continuous integration enforces TypeScript strictness, Kotlin unit suites, Playwright regression checks, and locked 60 FPS profiling.',
  },
  {
    index: '04',
    phaseLabel: 'Phase 04 · Launch',
    accentClass: 'text-rose-700',
    badgeGradientClass: 'from-rose-600 to-pink-600',
    barClass: 'from-rose-600 to-pink-600',
    glowShadowClass: 'shadow-[0_30px_70px_-18px_rgba(225,29,72,0.32)] border-rose-200',
    title: 'Global Deployment',
    description:
      'Clean production handoff with runbooks, edge CDN rules, Play Console submissions, and optional ongoing retainer engineering.',
  },
];

function getCircularOffset(index: number, activeIndex: number, total: number): number {
  let diff = (index - activeIndex + total) % total;
  if (diff > total / 2) diff -= total;
  return diff;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  const prefersReducedMotion = useReducedMotion();
  const [selectedRegionId, setSelectedRegionId] = useState(GLOBAL_REGIONS[0].id);
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [isProcessPaused, setIsProcessPaused] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 768px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion || isProcessPaused) return;
    const timer = setInterval(() => {
      setActiveStepIndex((prev) => (prev + 1) % PROCESS_STEPS.length);
    }, 3400);
    return () => clearInterval(timer);
  }, [prefersReducedMotion, isProcessPaused]);

  const activeRegion =
    GLOBAL_REGIONS.find((r) => r.id === selectedRegionId) || GLOBAL_REGIONS[0];
  const hero = PAGE_HERO_IMAGES['/about'];

  return (
    <div>
      {/* Hero Section with Background Image */}
      <PageHero
        imageSrc={hero.src}
        imageAlt={hero.alt}
        kicker="About weblopk · Global Studio"
        kickerClassName="text-emerald-300"
        title="One multidisciplinary software house built for borderless delivery."
        subtitle="Founded as an engineering-first studio, weblopk brings web architects, Android engineers, Python automation specialists, Technical SEO analysts, and Godot game developers onto unified teams where clients collaborate directly with builders."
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

      {/* Global Timezone Coverage Interactive Selector */}
      <section className="border-b border-slate-200 bg-white">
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
                  href="/start-project"
                  onClick={() => onNavigate('/start-project')}
                  className="text-xs font-semibold"
                >
                  Book Regional Slot
                </FluidLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Engineering Process — 3D Orbital Coverflow Stage */}
      <section className="mx-auto max-w-[1360px] px-6 py-16 md:px-10 md:py-20 overflow-hidden">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-rose-700">Delivery Cadence</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F172A] md:text-4xl">
              How every project moves from brief to production.
            </h2>
          </div>

          {/* 3D Orbit Prev / Next Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                setActiveStepIndex(
                  (prev) => (prev - 1 + PROCESS_STEPS.length) % PROCESS_STEPS.length
                )
              }
              aria-label="Previous delivery stage"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-xs transition-colors hover:bg-[#0F172A] hover:text-white cursor-pointer"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={() =>
                setActiveStepIndex((prev) => (prev + 1) % PROCESS_STEPS.length)
              }
              aria-label="Next delivery stage"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-xs transition-colors hover:bg-[#0F172A] hover:text-white cursor-pointer"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* Interactive 3D Coverflow / Orbital Depth Carousel */}
        <div
          onMouseEnter={() => setIsProcessPaused(true)}
          onMouseLeave={() => setIsProcessPaused(false)}
          onFocusCapture={() => setIsProcessPaused(true)}
          onBlurCapture={() => setIsProcessPaused(false)}
          className="mt-10"
        >
          <div
            className="relative flex h-[340px] md:h-[360px] items-center justify-center"
            style={{ perspective: '1600px', transformStyle: 'preserve-3d' }}
          >
            {PROCESS_STEPS.map((step, idx) => {
              const offset = getCircularOffset(idx, activeStepIndex, PROCESS_STEPS.length);
              const isCenter = offset === 0;
              const isSide = Math.abs(offset) === 1;

              const targetX = prefersReducedMotion
                ? isCenter
                  ? 0
                  : offset * 40
                : isDesktop
                  ? offset === 0
                    ? 0
                    : offset === 1
                      ? 310
                      : offset === -1
                        ? -310
                        : 0
                  : 0;

              const targetY = prefersReducedMotion
                ? 0
                : isDesktop
                  ? isCenter
                    ? 0
                    : 14
                  : offset * 24;

              const targetZ = prefersReducedMotion
                ? 0
                : isCenter
                  ? 80
                  : isSide
                    ? -120
                    : -260;

              const targetRotateY = prefersReducedMotion
                ? 0
                : isDesktop
                  ? offset === 1
                    ? -34
                    : offset === -1
                      ? 34
                      : 0
                  : 0;

              const targetRotateX = prefersReducedMotion
                ? 0
                : isDesktop
                  ? isCenter
                    ? 0
                    : 5
                  : offset * -10;

              const targetScale = isCenter ? 1 : isSide ? 0.86 : 0.72;
              const targetOpacity = isCenter ? 1 : isSide ? (isDesktop ? 0.88 : 0.45) : 0.18;
              const zIndex = isCenter ? 30 : isSide ? 20 : 10;

              return (
                <motion.button
                  key={step.index}
                  type="button"
                  onClick={() => setActiveStepIndex(idx)}
                  aria-current={isCenter ? 'step' : undefined}
                  animate={{
                    x: targetX,
                    y: targetY,
                    z: targetZ,
                    rotateY: targetRotateY,
                    rotateX: targetRotateX,
                    scale: targetScale,
                    opacity: targetOpacity,
                  }}
                  whileHover={
                    prefersReducedMotion
                      ? undefined
                      : isCenter
                        ? { y: -6, z: 96 }
                        : { scale: 0.9, opacity: 1 }
                  }
                  transition={{
                    type: 'spring',
                    stiffness: 190,
                    damping: 24,
                    mass: 0.9,
                  }}
                  style={{
                    zIndex,
                    transformStyle: 'preserve-3d',
                    transformPerspective: 1600,
                  }}
                  className={`absolute w-[min(92vw,440px)] overflow-hidden rounded-2xl border bg-white p-7 md:p-8 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 ${
                    isCenter
                      ? step.glowShadowClass
                      : 'border-slate-200/90 shadow-[0_16px_38px_-14px_rgba(15,23,42,0.16)]'
                  }`}
                >
                  <div
                    aria-hidden="true"
                    className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${step.barClass}`}
                  />

                  <div
                    className="flex items-center justify-between gap-4"
                    style={{
                      transform: prefersReducedMotion
                        ? undefined
                        : isCenter
                          ? 'translateZ(26px)'
                          : 'translateZ(8px)',
                      transformStyle: 'preserve-3d',
                    }}
                  >
                    <span
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${step.badgeGradientClass} font-mono text-sm font-bold text-white shadow-md tabular-nums`}
                    >
                      {step.index}
                    </span>
                    <span className={`font-mono text-xs font-semibold ${step.accentClass}`}>
                      {step.phaseLabel}
                    </span>
                  </div>

                  <div
                    style={{
                      transform: prefersReducedMotion
                        ? undefined
                        : isCenter
                          ? 'translateZ(18px)'
                          : 'translateZ(4px)',
                      transformStyle: 'preserve-3d',
                    }}
                  >
                    <h3 className="mt-6 font-display text-2xl font-bold tracking-tight text-[#0F172A]">
                      {step.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">
                      {step.description}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* Stage Selector Bar */}
          <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {PROCESS_STEPS.map((step, idx) => {
              const isSelected = idx === activeStepIndex;
              return (
                <button
                  key={step.index}
                  type="button"
                  onClick={() => setActiveStepIndex(idx)}
                  className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? 'border-slate-900 bg-[#0F172A] text-white shadow-md'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-400 hover:text-[#0F172A]'
                  }`}
                >
                  <span
                    className={`font-mono text-xs font-bold tabular-nums ${
                      isSelected ? 'text-sky-300' : step.accentClass
                    }`}
                  >
                    {step.index}.
                  </span>
                  <span className="text-xs font-semibold truncate">{step.title}</span>
                </button>
              );
            })}
          </div>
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
              <LiquidButton variant="light" onClick={() => onNavigate('/start-project')}>
                Start a Project
              </LiquidButton>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
