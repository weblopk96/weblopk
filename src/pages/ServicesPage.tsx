import React, { useEffect, useState } from 'react';
import { Check, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import {
  DISCIPLINE_COLORS,
  DisciplineId,
  PAGE_HERO_IMAGES,
  PageRoute,
  SERVICES,
} from '../data/agencyData';
import { PageHero } from '../components/PageHero';
import { LiquidButton } from '../components/LiquidButton';
import { FluidLink } from '../components/FluidLink';

interface ServicesPageProps {
  activeDiscipline: DisciplineId;
  onSelectDiscipline: (id: DisciplineId) => void;
  onNavigate: (route: PageRoute, discipline?: DisciplineId) => void;
}

function getCircularOffset(index: number, activeIndex: number, total: number): number {
  let diff = (index - activeIndex + total) % total;
  if (diff > total / 2) diff -= total;
  return diff;
}

const GLOW_SHADOW_BY_ID: Record<DisciplineId, string> = {
  websites: 'shadow-[0_30px_70px_-18px_rgba(37,99,235,0.30)] border-blue-200',
  android: 'shadow-[0_30px_70px_-18px_rgba(5,150,105,0.30)] border-emerald-200',
  python: 'shadow-[0_30px_70px_-18px_rgba(217,119,6,0.30)] border-amber-200',
  seo: 'shadow-[0_30px_70px_-18px_rgba(124,58,237,0.30)] border-violet-200',
  godot: 'shadow-[0_30px_70px_-18px_rgba(225,29,72,0.30)] border-rose-200',
};

const BADGE_GRADIENT_BY_ID: Record<DisciplineId, string> = {
  websites: 'from-blue-600 to-indigo-600',
  android: 'from-emerald-600 to-teal-600',
  python: 'from-amber-500 to-orange-600',
  seo: 'from-violet-600 to-pink-600',
  godot: 'from-rose-600 to-orange-500',
};

export const ServicesPage: React.FC<ServicesPageProps> = ({
  activeDiscipline,
  onSelectDiscipline,
  onNavigate,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const current = SERVICES.find((s) => s.id === activeDiscipline) || SERVICES[0];
  const currentPalette = DISCIPLINE_COLORS[current.id];
  const hero = PAGE_HERO_IMAGES['/services'];

  const [carouselIndex, setCarouselIndex] = useState(() => {
    const found = SERVICES.findIndex((s) => s.id === activeDiscipline);
    return found >= 0 ? found : 0;
  });
  const [isOrbitPaused, setIsOrbitPaused] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );

  useEffect(() => {
    const found = SERVICES.findIndex((s) => s.id === activeDiscipline);
    if (found >= 0) setCarouselIndex(found);
  }, [activeDiscipline]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 768px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion || isOrbitPaused) return;
    const timer = setInterval(() => {
      setCarouselIndex((prev) => (prev + 1) % SERVICES.length);
    }, 3600);
    return () => clearInterval(timer);
  }, [prefersReducedMotion, isOrbitPaused]);

  return (
    <div>
      {/* Hero Section with Background Image */}
      <PageHero
        imageSrc={hero.src}
        imageAlt={hero.alt}
        kicker="Capabilities · Five In-House Practices"
        kickerClassName="text-sky-300"
        title="Engineering disciplines designed to work together or stand alone."
        subtitle="Whether you need a high-speed marketing website, a native Android product, a Python automation pipeline, measurable Technical SEO, or a cross-platform Godot game, every project is led directly by senior builders."
      >
        <LiquidButton variant="light" onClick={() => onNavigate('/start-project', current.id)}>
          Start a {current.shortTitle} Project
        </LiquidButton>
        <FluidLink
          darkSurface
          href="/contact"
          onClick={() => onNavigate('/contact')}
          className="text-sm font-medium"
        >
          Ask a Developer
        </FluidLink>
      </PageHero>

      <div className="mx-auto max-w-[1360px] px-6 py-14 md:px-10 md:py-20">
        {/* Interactive Discipline Segmented Bar */}
        <div
          role="tablist"
          aria-label="Engineering disciplines"
          className="flex flex-wrap gap-2 border-b border-slate-200 pb-6"
        >
          {SERVICES.map((service) => {
            const isActive = service.id === current.id;
            const palette = DISCIPLINE_COLORS[service.id];
            return (
              <button
                key={service.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectDiscipline(service.id)}
                className={`px-4 py-2.5 min-h-[42px] rounded-full border text-xs font-semibold whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                  isActive
                    ? palette.activeBgClass
                    : `bg-white border-slate-200 text-slate-700 ${palette.hoverBorderClass} hover:text-[#0F172A]`
                }`}
              >
                <span className="font-mono mr-1.5 opacity-80">{service.index}.</span>
                {service.shortTitle}
              </button>
            );
          })}
        </div>

        {/* Active Discipline Deep-Dive */}
        <section className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7 space-y-8">
            <div>
              <p className={`font-mono text-xs font-semibold ${currentPalette.textClass}`}>
                Practice {current.index}
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F172A] md:text-4xl">
                {current.title}
              </h2>
              <p className="mt-3 text-lg font-medium text-slate-800">{current.tagline}</p>
              <p className="mt-4 text-base leading-relaxed text-slate-600">{current.summary}</p>
            </div>

            <div className="border-t border-slate-200 pt-8">
              <h3 className="font-display text-lg font-semibold text-[#0F172A]">
                Core Deliverables
              </h3>
              <ul className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {current.deliverables.map((item) => (
                  <li
                    key={item}
                    className={`flex items-start gap-3 rounded-xl border ${currentPalette.borderClass} bg-white p-4 text-sm text-slate-700`}
                  >
                    <Check
                      size={16}
                      strokeWidth={2.2}
                      className={`mt-0.5 shrink-0 ${currentPalette.textClass}`}
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Specification & Action Panel */}
          <aside className="lg:col-span-5 overflow-hidden rounded-xl bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#1E1B4B] text-white">
            <div className={`h-1.5 w-full bg-gradient-to-r ${currentPalette.gradientBarClass}`} />
            <div className="p-8 space-y-8">
              <div>
                <p className="text-xs font-medium text-slate-400">Benchmark Outcome</p>
                <p className="mt-2 font-display text-2xl font-bold tracking-tight text-white">
                  {current.startingOutcome}
                </p>
              </div>

              <div className="border-t border-slate-800 pt-6 grid grid-cols-2 gap-6">
                <div>
                  <p className="text-xs text-slate-400">Typical Sprint Window</p>
                  <p className="mt-1 font-display text-lg font-semibold text-sky-300 tabular-nums">
                    {current.timeline}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Client Delivery</p>
                  <p className="mt-1 font-display text-lg font-semibold text-emerald-300">
                    Global Remote
                  </p>
                </div>
              </div>

              <div className="border-t border-slate-800 pt-6">
                <p className="text-xs text-slate-400 mb-3">Primary Tooling</p>
                <p className="font-mono text-xs leading-relaxed text-slate-200">
                  {current.stack.join(' · ')}
                </p>
              </div>

              <div className="pt-2 flex flex-col gap-4">
                <LiquidButton
                  variant="light"
                  onClick={() => onNavigate('/start-project', current.id)}
                  className="w-full"
                >
                  Scope a {current.shortTitle} Project
                </LiquidButton>
                <div className="flex justify-center">
                  <FluidLink
                    darkSurface
                    href="/work"
                    onClick={() => onNavigate('/work')}
                    className="text-xs"
                  >
                    Open Work Archive
                  </FluidLink>
                </div>
              </div>
            </div>
          </aside>
        </section>

        {/* Complete 5-Practice Index — 3D Orbital Coverflow Stage */}
        <section className="mt-20 border-t border-slate-200 pt-16 overflow-hidden">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs font-semibold text-amber-700">Full Service Directory</p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0F172A] md:text-3xl">
                Every discipline at a glance
              </h2>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  setCarouselIndex(
                    (prev) => (prev - 1 + SERVICES.length) % SERVICES.length
                  )
                }
                aria-label="Previous engineering discipline"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-xs transition-colors hover:bg-[#0F172A] hover:text-white cursor-pointer"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={() =>
                  setCarouselIndex((prev) => (prev + 1) % SERVICES.length)
                }
                aria-label="Next engineering discipline"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-xs transition-colors hover:bg-[#0F172A] hover:text-white cursor-pointer"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          <div
            onMouseEnter={() => setIsOrbitPaused(true)}
            onMouseLeave={() => setIsOrbitPaused(false)}
            onFocusCapture={() => setIsOrbitPaused(true)}
            onBlurCapture={() => setIsOrbitPaused(false)}
            className="mt-10"
          >
            <div
              className="relative flex h-[410px] md:h-[380px] items-center justify-center"
              style={{ perspective: '1600px', transformStyle: 'preserve-3d' }}
            >
              {SERVICES.map((service, idx) => {
                const offset = getCircularOffset(idx, carouselIndex, SERVICES.length);
                const isCenter = offset === 0;
                const isSide = Math.abs(offset) === 1;
                const palette = DISCIPLINE_COLORS[service.id];

                const targetX = prefersReducedMotion
                  ? isCenter
                    ? 0
                    : offset * 36
                  : isDesktop
                    ? offset === 0
                      ? 0
                      : offset === 1
                        ? 330
                        : offset === -1
                          ? -330
                          : offset > 0
                            ? 190
                            : -190
                    : 0;

                const targetY = prefersReducedMotion
                  ? 0
                  : isDesktop
                    ? isCenter
                      ? 0
                      : isSide
                        ? 16
                        : 28
                    : offset * 22;

                const targetZ = prefersReducedMotion
                  ? 0
                  : isCenter
                    ? 85
                    : isSide
                      ? -125
                      : -280;

                const targetRotateY = prefersReducedMotion
                  ? 0
                  : isDesktop
                    ? offset === 1
                      ? -34
                      : offset === -1
                        ? 34
                        : offset === 2
                          ? -48
                          : offset === -2
                            ? 48
                            : 0
                    : 0;

                const targetRotateX = prefersReducedMotion
                  ? 0
                  : isDesktop
                    ? isCenter
                      ? 0
                      : 5
                    : offset * -9;

                const targetScale = isCenter ? 1 : isSide ? 0.85 : 0.7;
                const targetOpacity = isCenter
                  ? 1
                  : isSide
                    ? isDesktop
                      ? 0.88
                      : 0.42
                    : isDesktop
                      ? 0.22
                      : 0;
                const zIndex = isCenter ? 30 : isSide ? 20 : 10;

                return (
                  <motion.button
                    key={service.id}
                    type="button"
                    onClick={() => {
                      if (isCenter) {
                        onSelectDiscipline(service.id);
                        window.scrollTo({ top: 440, behavior: 'smooth' });
                      } else {
                        setCarouselIndex(idx);
                      }
                    }}
                    aria-current={isCenter ? 'true' : undefined}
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
                          ? { y: -6, z: 102 }
                          : { scale: 0.89, opacity: 1 }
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
                    className={`group absolute w-[min(92vw,540px)] overflow-hidden rounded-2xl border bg-white p-7 md:p-8 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 ${
                      isCenter
                        ? GLOW_SHADOW_BY_ID[service.id]
                        : 'border-slate-200/90 shadow-[0_16px_38px_-14px_rgba(15,23,42,0.16)]'
                    }`}
                  >
                    <div
                      aria-hidden="true"
                      className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${palette.gradientBarClass}`}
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
                        className={`inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${BADGE_GRADIENT_BY_ID[service.id]} font-mono text-sm font-bold text-white shadow-md tabular-nums`}
                      >
                        {service.index}
                      </span>
                      <span className={`font-mono text-xs font-semibold ${palette.textClass}`}>
                        {service.timeline}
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
                      <h3 className="mt-5 font-display text-2xl font-bold tracking-tight text-[#0F172A] group-hover:text-blue-700 transition-colors">
                        {service.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                        {service.tagline}
                      </p>

                      <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                        <span className="font-mono text-[11px] text-slate-500 truncate">
                          {service.stack.slice(0, 3).join(' · ')}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold shrink-0 ${palette.bgSoftClass} ${palette.textClass}`}
                        >
                          <span>{isCenter ? 'Inspect' : 'Focus'}</span>
                          <ArrowRight
                            size={14}
                            className="transition-transform duration-300 group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </span>
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {/* Bottom Discipline Selector Bar */}
            <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
              {SERVICES.map((service, idx) => {
                const isSelected = idx === carouselIndex;
                const palette = DISCIPLINE_COLORS[service.id];
                return (
                  <button
                    key={service.id}
                    type="button"
                    onClick={() => setCarouselIndex(idx)}
                    className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-left transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? 'border-slate-900 bg-[#0F172A] text-white shadow-md'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-400 hover:text-[#0F172A]'
                    }`}
                  >
                    <span
                      className={`font-mono text-xs font-bold tabular-nums ${
                        isSelected ? 'text-sky-300' : palette.textClass
                      }`}
                    >
                      {service.index}.
                    </span>
                    <span className="text-xs font-semibold truncate">{service.shortTitle}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
