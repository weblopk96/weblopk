import React from 'react';
import { ShieldCheck, Globe, Lock, Gauge, CheckCircle2, Code2 } from 'lucide-react';

const TRUST_LOGOS = [
  {
    icon: ShieldCheck,
    name: 'In-House Engineers',
    sub: 'Zero Outsourcing',
    colorClass: 'text-blue-700',
  },
  {
    icon: Globe,
    name: 'Global Delivery',
    sub: '32 Countries',
    colorClass: 'text-emerald-700',
  },
  {
    icon: Lock,
    name: 'NDA & Full IP',
    sub: '100% Ownership',
    colorClass: 'text-violet-700',
  },
  {
    icon: Gauge,
    name: 'Core Web Vitals',
    sub: 'WCAG AA Audited',
    colorClass: 'text-amber-700',
  },
  {
    icon: CheckCircle2,
    name: 'Friday Staging',
    sub: 'Weekly Releases',
    colorClass: 'text-rose-700',
  },
  {
    icon: Code2,
    name: 'Clean Architecture',
    sub: 'TypeScript & Kotlin',
    colorClass: 'text-sky-700',
  },
];

export const TrustBadgesStrip: React.FC = () => {
  const repeatedLogos = [...TRUST_LOGOS, ...TRUST_LOGOS];

  return (
    <section
      aria-label="Engineering trust standards"
      className="relative overflow-hidden bg-white py-7"
    >
      {/* Subtle left and right edge masks */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-white to-transparent md:w-28"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-white to-transparent md:w-28"
      />

      <div className="trust-marquee-group overflow-hidden">
        <div className="trust-marquee-track flex w-max items-center">
          {repeatedLogos.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={`${item.name}-${idx}`}
                className="flex shrink-0 items-center gap-3 px-8 md:px-12 select-none transition-opacity duration-200 hover:opacity-80"
              >
                <Icon
                  size={24}
                  strokeWidth={2}
                  className={`shrink-0 ${item.colorClass}`}
                  aria-hidden="true"
                />
                <div className="leading-tight">
                  <p className="font-display text-base font-bold tracking-tight text-[#0F172A] whitespace-nowrap">
                    {item.name}
                  </p>
                  <p className="text-[11px] font-medium tracking-wide text-slate-500 whitespace-nowrap">
                    {item.sub}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
