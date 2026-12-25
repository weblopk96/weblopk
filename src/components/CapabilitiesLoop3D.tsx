import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  DISCIPLINE_COLORS,
  DisciplineId,
  PageRoute,
  SERVICES,
} from '../data/agencyData';

interface CapabilitiesLoop3DProps {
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

export const CapabilitiesLoop3D: React.FC<CapabilitiesLoop3DProps> = ({ onNavigate }) => {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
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
    if (prefersReducedMotion || isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SERVICES.length);
    }, 3600);
    return () => clearInterval(timer);
  }, [isPaused, prefersReducedMotion]);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + SERVICES.length) % SERVICES.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % SERVICES.length);
  };

  const activeService = SERVICES[activeIndex];
  const activePalette = DISCIPLINE_COLORS[activeService.id];

  return (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
      className="mt-10"
    >
      {!isDesktop ? (
        /* Mobile In-Flow Card Stage: Auto-height prevents overlapping the discipline buttons below */
        <div className="relative">
          <AnimatePresence mode="wait">
            <motion.button
              key={activeService.id}
              type="button"
              onClick={() => onNavigate('/services', activeService.id)}
              initial={prefersReducedMotion ? undefined : { opacity: 0, y: 10, scale: 0.98 }}
              animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0, scale: 1 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className={`group relative block w-full overflow-hidden rounded-2xl border bg-white p-6 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 ${GLOW_SHADOW_BY_ID[activeService.id]}`}
            >
              <div
                aria-hidden="true"
                className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${activePalette.gradientBarClass}`}
              />

              <div className="flex items-center justify-between gap-4 pt-1">
                <span
                  className={`inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${BADGE_GRADIENT_BY_ID[activeService.id]} font-mono text-sm font-bold text-white shadow-md tabular-nums`}
                >
                  {activeService.index}
                </span>
                <span className={`font-mono text-xs font-semibold ${activePalette.textClass}`}>
                  {activeService.timeline}
                </span>
              </div>

              <h3 className="mt-5 font-display text-2xl font-bold tracking-tight text-[#0F172A] group-hover:text-blue-700 transition-colors">
                {activeService.title}
              </h3>

              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                {activeService.summary}
              </p>

              <ul className="mt-4 grid grid-cols-1 gap-2">
                {activeService.deliverables.slice(0, 2).map((item) => (
                  <li key={item} className="flex items-start gap-2 text-xs text-slate-700">
                    <Check
                      size={14}
                      strokeWidth={2.2}
                      className={`mt-0.5 shrink-0 ${activePalette.textClass}`}
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                <span className="font-mono text-[11px] text-slate-500 truncate">
                  {activeService.stack.slice(0, 3).join(' · ')}
                </span>
                <span className={`inline-flex items-center gap-1.5 text-xs font-semibold shrink-0 ${activePalette.textClass}`}>
                  <span>Explore {activeService.shortTitle}</span>
                  <ArrowUpRight
                    size={14}
                    className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </motion.button>
          </AnimatePresence>
        </div>
      ) : (
        /* Desktop Interactive 3D Orbital Coverflow Carousel Stage */
        <div
          className="relative flex h-[440px] items-center justify-center"
          style={{ perspective: '1600px', transformStyle: 'preserve-3d' }}
        >
          {SERVICES.map((service, idx) => {
            const offset = getCircularOffset(idx, activeIndex, SERVICES.length);
            const isCenter = offset === 0;
            const isSide = Math.abs(offset) === 1;
            const palette = DISCIPLINE_COLORS[service.id];

            const targetX = prefersReducedMotion
              ? isCenter
                ? 0
                : offset * 36
              : offset === 0
                ? 0
                : offset === 1
                  ? 330
                  : offset === -1
                    ? -330
                    : offset > 0
                      ? 190
                      : -190;

            const targetY = prefersReducedMotion
              ? 0
              : isCenter
                ? 0
                : isSide
                  ? 16
                  : 28;

            const targetZ = prefersReducedMotion
              ? 0
              : isCenter
                ? 85
                : isSide
                  ? -125
                  : -280;

            const targetRotateY = prefersReducedMotion
              ? 0
              : offset === 1
                ? -34
                : offset === -1
                  ? 34
                  : offset === 2
                    ? -48
                    : offset === -2
                      ? 48
                      : 0;

            const targetRotateX = prefersReducedMotion ? 0 : isCenter ? 0 : 5;
            const targetScale = isCenter ? 1 : isSide ? 0.85 : 0.7;
            const targetOpacity = isCenter ? 1 : isSide ? 0.88 : 0.22;
            const zIndex = isCenter ? 30 : isSide ? 20 : 10;

            return (
              <motion.button
                key={service.id}
                type="button"
                onClick={() => {
                  if (isCenter) {
                    onNavigate('/services', service.id);
                  } else {
                    setActiveIndex(idx);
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
                className={`group absolute w-[min(92vw,540px)] overflow-hidden rounded-2xl border bg-white p-8 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 ${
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
                    {service.summary}
                  </p>

                  <ul className="mt-4 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    {service.deliverables.slice(0, 2).map((item) => (
                      <li key={item} className="flex items-start gap-2 text-xs text-slate-700">
                        <Check
                          size={14}
                          strokeWidth={2.2}
                          className={`mt-0.5 shrink-0 ${palette.textClass}`}
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                    <span className="font-mono text-[11px] text-slate-500 truncate">
                      {service.stack.slice(0, 3).join(' · ')}
                    </span>
                    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold shrink-0 ${palette.textClass}`}>
                      <span>{isCenter ? `Explore ${service.shortTitle}` : 'Focus'}</span>
                      <ArrowUpRight
                        size={14}
                        className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      )}

      {/* Discipline Stepper Bar & Prev/Next Orbit Controls */}
      <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5 flex-1">
          {SERVICES.map((item, idx) => {
            const isCurrent = idx === activeIndex;
            const itemPalette = DISCIPLINE_COLORS[item.id];
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-left transition-all duration-200 cursor-pointer ${
                  isCurrent
                    ? 'border-slate-900 bg-[#0F172A] text-white shadow-md'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-400 hover:text-[#0F172A]'
                }`}
              >
                <span
                  className={`font-mono text-xs font-bold tabular-nums ${
                    isCurrent ? 'text-sky-300' : itemPalette.textClass
                  }`}
                >
                  {item.index}.
                </span>
                <span className="text-xs font-semibold truncate">{item.shortTitle}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-end gap-2 shrink-0">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous engineering discipline"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-xs transition-colors hover:bg-[#0F172A] hover:text-white cursor-pointer"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next engineering discipline"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-xs transition-colors hover:bg-[#0F172A] hover:text-white cursor-pointer"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};
