import React, { useEffect, useState } from 'react';
import { collection, getDocs, limit, orderBy, query } from 'firebase/firestore';
import { FolderOpen, Loader2 } from 'lucide-react';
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
  SERVICES,
  resolveDisciplineDisplay,
} from '../data/agencyData';
import {
  getCachedDisciplines,
  getCachedProjects,
  hasPreloadedBackendData,
  setCachedDisciplines,
  setCachedProjects,
} from '../lib/preloadedData';
import { PageHero } from '../components/PageHero';
import { LiquidButton } from '../components/LiquidButton';
import { FluidLink } from '../components/FluidLink';
import { ProjectCard } from '../components/ProjectCard';

interface WorkPageProps {
  onNavigate: (route: PageRoute, discipline?: DisciplineId) => void;
  onOpenProject: (projectId: string) => void;
}

export const WorkPage: React.FC<WorkPageProps> = ({ onNavigate, onOpenProject }) => {
  const hero = PAGE_HERO_IMAGES['/work'];
  const [projects, setProjects] = useState<PublishedProject[]>(() => getCachedProjects());
  const [customDisciplines, setCustomDisciplines] = useState<CustomDiscipline[]>(() =>
    getCachedDisciplines()
  );
  const [loading, setLoading] = useState(
    () => !hasPreloadedBackendData() && getCachedProjects().length === 0
  );
  const [filterDiscipline, setFilterDiscipline] = useState<string>('all');
  const [fatalError, setFatalError] = useState<Error | null>(null);

  if (fatalError) {
    throw fatalError;
  }

  useEffect(() => {
    let active = true;
    const loadProjects = async () => {
      try {
        const projectsQuery = query(
          collection(db, 'projects'),
          orderBy('createdAt', 'desc'),
          limit(50)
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
        setProjects(fetchedProjects);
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
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadProjects();
    return () => {
      active = false;
    };
  }, []);

  const visibleProjects =
    filterDiscipline === 'all'
      ? projects
      : projects.filter((p) => p.discipline === filterDiscipline);

  const filterIds = Array.from(
    new Set([
      ...SERVICES.map((s) => s.id),
      ...customDisciplines.map((d) => d.id),
      ...projects.map((p) => p.discipline),
    ])
  );

  return (
    <div>
      {/* Hero Section with Background Image */}
      <PageHero
        imageSrc={hero.src}
        imageAlt={hero.alt}
        kicker="Work Archive"
        kickerClassName="text-violet-300"
        title={
          projects.length > 0
            ? 'Selected launches engineered by weblopk.'
            : 'Our portfolio is currently empty.'
        }
        subtitle={
          projects.length > 0
            ? 'Explore live websites, native Android apps, Python automation pipelines, SEO architectures, and Godot games published directly by our engineering studio.'
            : 'No websites, apps, automation tools, or games are published here yet. Start a project or speak with a developer directly to discuss custom builds.'
        }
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
        {loading ? (
          <div className="flex items-center justify-center py-16 gap-3 text-slate-600">
            <Loader2 size={20} className="animate-spin text-blue-600" aria-hidden="true" />
            <span className="text-sm font-medium">Loading published work...</span>
          </div>
        ) : projects.length === 0 ? (
          /* Clean Empty State Container */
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
        ) : (
          <div>
            {/* Filter Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setFilterDiscipline('all')}
                  className={`px-4 py-2 rounded-full border text-xs font-semibold transition-colors cursor-pointer ${
                    filterDiscipline === 'all'
                      ? 'border-slate-900 bg-[#0F172A] text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-blue-600'
                  }`}
                >
                  All ({projects.length})
                </button>
                {filterIds.map((discId) => {
                  const count = projects.filter((p) => p.discipline === discId).length;
                  if (count === 0) return null;
                  const { label, palette } = resolveDisciplineDisplay(discId, customDisciplines);
                  const active = filterDiscipline === discId;
                  return (
                    <button
                      key={discId}
                      type="button"
                      onClick={() => setFilterDiscipline(discId)}
                      className={`px-4 py-2 rounded-full border text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? palette.activeBgClass
                          : `border-slate-200 bg-white text-slate-700 ${palette.hoverBorderClass}`
                      }`}
                    >
                      {label} ({count})
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Published Projects Grid */}
            <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {visibleProjects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  customDisciplines={customDisciplines}
                  onOpenProject={onOpenProject}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
