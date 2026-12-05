import React from 'react';
import { Check, ArrowRight } from 'lucide-react';
import { DISCIPLINE_COLORS, DisciplineId, PageRoute, SERVICES } from '../data/agencyData';
import { LiquidButton } from '../components/LiquidButton';
import { FluidLink } from '../components/FluidLink';

interface ServicesPageProps {
  activeDiscipline: DisciplineId;
  onSelectDiscipline: (id: DisciplineId) => void;
  onNavigate: (route: PageRoute, discipline?: DisciplineId) => void;
}

export const ServicesPage: React.FC<ServicesPageProps> = ({
  activeDiscipline,
  onSelectDiscipline,
  onNavigate,
}) => {
  const current = SERVICES.find((s) => s.id === activeDiscipline) || SERVICES[0];
  const currentPalette = DISCIPLINE_COLORS[current.id];

  return (
    <div className="mx-auto max-w-[1360px] px-6 py-14 md:px-10 md:py-20">
      {/* Page Header */}
      <div className="max-w-3xl">
        <p className="text-xs font-semibold text-blue-700">Capabilities · Five In-House Practices</p>
        <h1 className="mt-3 font-display text-[clamp(2.25rem,4vw,3.6rem)] font-bold leading-[1.08] tracking-tight text-[#0F172A]">
          Engineering disciplines designed to work together or stand alone.
        </h1>
        <p className="mt-5 text-base leading-relaxed text-slate-600 md:text-lg">
          Whether you need a high-speed marketing website, a native Android product, a Python
          automation pipeline, measurable Technical SEO, or a cross-platform Godot game, every
          project is led directly by senior builders.
        </p>
      </div>

      {/* Interactive Discipline Segmented Bar */}
      <div
        role="tablist"
        aria-label="Engineering disciplines"
        className="mt-12 flex flex-wrap gap-2 border-b border-slate-200 pb-6"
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
                onClick={() => onNavigate('/contact', current.id)}
                className="w-full"
              >
                Scope a {current.shortTitle} Project
              </LiquidButton>
              <div className="flex justify-center">
                <FluidLink
                  darkSurface
                  href="/work"
                  onClick={() => onNavigate('/work', current.id)}
                  className="text-xs"
                >
                  See Related Case Studies
                </FluidLink>
              </div>
            </div>
          </div>
        </aside>
      </section>

      {/* Complete 5-Practice Index Matrix */}
      <section className="mt-20 border-t border-slate-200 pt-16">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold text-amber-700">Full Service Directory</p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0F172A] md:text-3xl">
              Every discipline at a glance
            </h2>
          </div>
        </div>

        <div className="mt-8 divide-y divide-slate-200 border-y border-slate-200">
          {SERVICES.map((service) => {
            const palette = DISCIPLINE_COLORS[service.id];
            return (
              <div
                key={service.id}
                className="group grid grid-cols-1 gap-4 py-6 md:grid-cols-12 md:items-center transition-colors hover:bg-white px-3 rounded-lg"
              >
                <div className="md:col-span-4 flex items-baseline gap-4">
                  <span className={`font-mono text-xs font-semibold tabular-nums ${palette.textClass}`}>
                    {service.index}.
                  </span>
                  <h3 className="font-display text-lg font-bold text-[#0F172A]">
                    {service.title}
                  </h3>
                </div>
                <p className="md:col-span-5 text-sm text-slate-600">{service.tagline}</p>
                <div className="md:col-span-3 flex items-center justify-between md:justify-end gap-4">
                  <span className="text-xs text-slate-500 tabular-nums">{service.timeline}</span>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectDiscipline(service.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold ${palette.textClass} hover:opacity-75 cursor-pointer`}
                  >
                    <span>Inspect</span>
                    <ArrowRight
                      size={14}
                      className="transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
