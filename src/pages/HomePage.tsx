import React, { useEffect, useState } from 'react';
import { collection, getDocs, limit, orderBy, query } from 'firebase/firestore';
import {
  OperationType,
  db,
  handleFirestoreError,
} from '../lib/firebase';
import {
  CustomDiscipline,
  DisciplineId,
  PAGE_HERO_IMAGES,
  PageRoute,
  PublishedProject,
} from '../data/agencyData';
import {
  getCachedDisciplines,
  getCachedProjects,
  setCachedDisciplines,
  setCachedProjects,
} from '../lib/preloadedData';
import { PageHero } from '../components/PageHero';
import { TrustBadgesStrip } from '../components/TrustBadgesStrip';
import { CapabilitiesLoop3D } from '../components/CapabilitiesLoop3D';
import { LiquidButton } from '../components/LiquidButton';
import { FluidLink } from '../components/FluidLink';
import { ProjectCard } from '../components/ProjectCard';
import { BlogCard } from '../components/BlogCard';
import { ALL_BLOGS } from '../data/blogs';

interface HomePageProps {
  onNavigate: (route: PageRoute, discipline?: DisciplineId) => void;
  onOpenProject: (projectId: string) => void;
  onOpenBlog?: (slug: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate, onOpenProject, onOpenBlog }) => {
  const hero = PAGE_HERO_IMAGES['/'];
  const [recentProjects, setRecentProjects] = useState<PublishedProject[]>(() =>
    getCachedProjects().slice(0, 3)
  );
  const [customDisciplines, setCustomDisciplines] = useState<CustomDiscipline[]>(() =>
    getCachedDisciplines()
  );
  const [fatalError, setFatalError] = useState<Error | null>(null);

  if (fatalError) {
    throw fatalError;
  }

  useEffect(() => {
    let active = true;
    const loadRecent = async () => {
      try {
        const projectsQuery = query(
          collection(db, 'projects'),
          orderBy('createdAt', 'desc'),
          limit(3)
        );
        const disciplinesQuery = query(
          collection(db, 'disciplines'),
          orderBy('createdAt', 'asc'),
          limit(50)
        );
        const [projSnap, discSnap] = await Promise.all([
          getDocs(projectsQuery),
          getDocs(disciplinesQuery),
        ]);
        if (!active) return;
        const fetchedProjects = projSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<PublishedProject, 'id'>),
        }));
        const fetchedDisciplines = discSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<CustomDiscipline, 'id'>),
        }));
        setRecentProjects(fetchedProjects);
        setCustomDisciplines(fetchedDisciplines);
        setCachedProjects(fetchedProjects);
        setCachedDisciplines(fetchedDisciplines);
      } catch (error) {
        try {
          handleFirestoreError(error, OperationType.LIST, 'projects');
        } catch (err) {
          if (active) {
            setFatalError(err instanceof Error ? err : new Error(String(err)));
          }
        }
      }
    };

    void loadRecent();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      {/* Full-Bleed Hero Section with Background Image */}
      <PageHero
        imageSrc={hero.src}
        imageAlt={hero.alt}
        kicker="Global Software House · Distributed Engineering Worldwide"
        kickerClassName="text-sky-300"
        minHeightClass="min-h-[540px] md:min-h-[620px]"
        title={
          <>
            We build{' '}
            <span className="bg-gradient-to-r from-sky-300 via-emerald-300 to-amber-300 bg-clip-text text-transparent">
              websites, Android apps, Python automation, SEO,
            </span>{' '}
            and Godot games.
          </>
        }
        subtitle="weblopk partners with startups, mid-market operators, and enterprise teams across 32 countries to ship durable software—from high-speed web platforms to automated pipelines and cross-platform games."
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

      {/* Trust Badges Strip Immediately After Hero */}
      <TrustBadgesStrip />

      {/* Full-Width 4-Column Quantitative Proof Strip */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-[1360px] px-6 py-10 md:px-10">
          <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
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

      {/* 3D Orbital Coverflow Capabilities Section */}
      <section className="mx-auto max-w-[1360px] px-6 py-16 md:px-10 md:py-20 overflow-hidden">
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

        <CapabilitiesLoop3D onNavigate={onNavigate} />
      </section>

      {/* Work Showcase (Dynamic Firestore Projects or Empty State) */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-[1360px] px-6 py-16 md:px-10 md:py-20">
          {recentProjects.length === 0 ? (
            <div className="flex flex-col gap-6 rounded-xl border border-dashed border-slate-300 bg-[#F8FAFC] p-8 md:flex-row md:items-center md:justify-between md:p-10">
              <div className="max-w-xl">
                <p className="text-xs font-semibold text-emerald-700">Work Showcase</p>
                <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0F172A] md:text-3xl">
                  No projects published yet.
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Our work gallery is intentionally kept empty. Submit a project brief or message a
                  developer directly to discuss custom builds.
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
          ) : (
            <div>
              <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div>
                  <p className="text-xs font-semibold text-emerald-700">Work Showcase</p>
                  <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F172A] md:text-4xl">
                    Recent studio launches.
                  </h2>
                </div>
                <FluidLink
                  href="/work"
                  onClick={() => onNavigate('/work')}
                  className="text-sm font-medium"
                >
                  View All Work
                </FluidLink>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                {recentProjects.map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    customDisciplines={customDisciplines}
                    onOpenProject={onOpenProject}
                    cardBgClass="bg-white"
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Engineering Journal Spotlight Section */}
      <section className="border-t border-slate-200/80 bg-white py-20 md:py-24">
        <div className="mx-auto max-w-[1360px] px-6 md:px-10">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs font-semibold text-blue-700">Engineering Journal</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F172A] md:text-4xl">
                Technical literature & architecture deep dives.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600">
                Peer behind the scenes of our engineering practice. Every publication contains 2,000+ words of real systems architecture, benchmarks, and multi-image diagrams.
              </p>
            </div>
            <FluidLink
              href="/blog"
              onClick={() => onNavigate('/blog')}
              className="text-sm font-medium"
            >
              Explore All 21 Publications →
            </FluidLink>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {ALL_BLOGS.slice(0, 3).map((post) => (
              <BlogCard
                key={post.slug}
                post={post}
                onOpen={(slug) => {
                  if (onOpenBlog) {
                    onOpenBlog(slug);
                  } else {
                    onNavigate('/blog');
                  }
                }}
              />
            ))}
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
