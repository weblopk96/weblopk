import React from 'react';
import { FolderOpen } from 'lucide-react';
import { DisciplineId, PAGE_HERO_IMAGES, PageRoute } from '../data/agencyData';
import { PageHero } from '../components/PageHero';
import { LiquidButton } from '../components/LiquidButton';
import { FluidLink } from '../components/FluidLink';

interface WorkPageProps {
  onNavigate: (route: PageRoute, discipline?: DisciplineId) => void;
}

export const WorkPage: React.FC<WorkPageProps> = ({ onNavigate }) => {
  const hero = PAGE_HERO_IMAGES['/work'];

  return (
    <div>
      {/* Hero Section with Background Image */}
      <PageHero
        imageSrc={hero.src}
        imageAlt={hero.alt}
        kicker="Work Archive"
        kickerClassName="text-violet-300"
        title="Our portfolio is currently empty."
        subtitle="No websites, apps, automation tools, or games are published here yet. Start a project or speak with a developer directly to discuss custom builds."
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

      <div className="mx-auto max-w-[1360px] px-6 py-16 md:px-10 md:py-24">
        {/* Clean Empty State Container */}
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-20 text-center md:px-12">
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
            <LiquidButton variant="solid" onClick={() => onNavigate('/start-project')}>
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
    </div>
  );
};
