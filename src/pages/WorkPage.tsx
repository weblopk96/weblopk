import React from 'react';
import { FolderOpen } from 'lucide-react';
import { CaseStudy, DisciplineId, PageRoute } from '../data/agencyData';
import { LiquidButton } from '../components/LiquidButton';
import { FluidLink } from '../components/FluidLink';

interface WorkPageProps {
  initialFilter?: DisciplineId | 'all';
  onSelectStudy: (study: CaseStudy) => void;
  onNavigate: (route: PageRoute, discipline?: DisciplineId) => void;
}

export const WorkPage: React.FC<WorkPageProps> = ({ onNavigate }) => {
  return (
    <div className="mx-auto max-w-[1360px] px-6 py-14 md:px-10 md:py-20">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold text-violet-700">Work Archive</p>
        <h1 className="mt-3 font-display text-[clamp(2.25rem,4vw,3.6rem)] font-bold leading-[1.08] tracking-tight text-[#0F172A]">
          Our portfolio is currently empty.
        </h1>
        <p className="mt-5 text-base leading-relaxed text-slate-600 md:text-lg">
          No websites, apps, automation tools, or games are published here yet. Reach out to
          discuss your project requirements directly with our engineering team.
        </p>
      </div>

      {/* Clean Empty State Container */}
      <div className="mt-12 rounded-xl border border-dashed border-slate-300 bg-white px-6 py-20 text-center md:px-12">
        <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-blue-50 via-violet-50 to-rose-50 border border-slate-200 text-blue-700">
          <FolderOpen size={24} strokeWidth={1.75} aria-hidden="true" />
        </div>
        <h2 className="mt-5 font-display text-2xl font-bold tracking-tight text-[#0F172A]">
          No projects added yet
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600">
          This space is intentionally kept empty until new client launches are ready to be
          featured.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-6">
          <LiquidButton variant="solid" onClick={() => onNavigate('/contact')}>
            Start a Project
          </LiquidButton>
          <FluidLink
            href="/services"
            onClick={() => onNavigate('/services')}
            className="text-sm font-medium"
          >
            Explore Services
          </FluidLink>
        </div>
      </div>
    </div>
  );
};
