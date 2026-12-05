import React, { useEffect, useState } from 'react';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
} from 'firebase/firestore';
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  ExternalLink,
  FolderOpen,
  Globe,
  Loader2,
  Lock,
  Share2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  OperationType,
  db,
  handleFirestoreError,
  sanitizeHttpUrl,
} from '../lib/firebase';
import {
  CustomDiscipline,
  DisciplineId,
  PageRoute,
  PublishedProject,
  resolveDisciplineDisplay,
  resolveProjectExtraLinks,
} from '../data/agencyData';
import {
  getCachedDisciplines,
  getCachedProjectById,
} from '../lib/preloadedData';
import { LiquidButton } from '../components/LiquidButton';
import { ResilientImage } from '../components/ResilientImage';
import { ProjectLinkGlyph } from '../components/ProjectCard';

interface ProjectDetailPageProps {
  projectId: string;
  onBack: () => void;
  onNavigate: (route: PageRoute, discipline?: DisciplineId) => void;
}

export const ProjectDetailPage: React.FC<ProjectDetailPageProps> = ({
  projectId,
  onBack,
  onNavigate,
}) => {
  const [project, setProject] = useState<PublishedProject | null>(
    () => getCachedProjectById(projectId) || null
  );
  const [customDisciplines, setCustomDisciplines] = useState<CustomDiscipline[]>(
    () => getCachedDisciplines()
  );
  const [loading, setLoading] = useState(() => !getCachedProjectById(projectId));
  const [notFound, setNotFound] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  if (fatalError) {
    throw fatalError;
  }

  useEffect(() => {
    let active = true;
    const loadDetail = async () => {
      if (!/^[a-zA-Z0-9_\-]{1,128}$/.test(projectId)) {
        if (active) {
          setNotFound(true);
          setLoading(false);
        }
        return;
      }

      // If already present in cache, ensure window title is set immediately
      const cached = getCachedProjectById(projectId);
      if (cached && active) {
        document.title = `${cached.title} — weblopk Engineering Showcase`;
      }

      try {
        const projRef = doc(db, 'projects', projectId);
        const discQuery = query(
          collection(db, 'disciplines'),
          orderBy('createdAt', 'asc'),
          limit(50)
        );
        const [projSnap, discSnap] = await Promise.all([
          getDoc(projRef),
          getDocs(discQuery).catch(() => null),
        ]);
        if (!active) return;

        if (!projSnap.exists()) {
          setNotFound(true);
          setProject(null);
        } else {
          const loaded: PublishedProject = {
            id: projSnap.id,
            ...(projSnap.data() as Omit<PublishedProject, 'id'>),
          };
          setProject(loaded);
          document.title = `${loaded.title} — weblopk Engineering Showcase`;
        }

        if (discSnap) {
          setCustomDisciplines(
            discSnap.docs.map((d) => ({
              id: d.id,
              ...(d.data() as Omit<CustomDiscipline, 'id'>),
            }))
          );
        }
      } catch (error) {
        // If cached project is already displaying, don't crash
        if (!cached) {
          try {
            handleFirestoreError(error, OperationType.GET, `projects/${projectId}`);
          } catch (err) {
            if (active) {
              setFatalError(err instanceof Error ? err : new Error(String(err)));
            }
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadDetail();
    return () => {
      active = false;
    };
  }, [projectId]);

  const handleShare = () => {
    if (typeof window !== 'undefined') {
      void navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  if (loading && !project) {
    return (
      <div className="mx-auto max-w-[1360px] px-6 py-28 md:px-10 flex flex-col items-center justify-center gap-3 text-slate-600">
        <Loader2 size={24} className="animate-spin text-blue-600" aria-hidden="true" />
        <span className="text-sm font-medium">Loading project architecture &amp; links...</span>
      </div>
    );
  }

  if (notFound || !project) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-24 text-center">
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 shadow-xs">
          <div className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-700">
            <FolderOpen size={28} aria-hidden="true" />
          </div>
          <h1 className="mt-6 font-display text-2xl font-bold tracking-tight text-[#0F172A]">
            Project Not Found
          </h1>
          <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
            This project record may have been archived or the direct link may be outdated.
          </p>
          <div className="mt-8 flex justify-center">
            <LiquidButton variant="solid" onClick={onBack}>
              Return to Work Showcase
            </LiquidButton>
          </div>
        </div>
      </div>
    );
  }

  const { label: disciplineLabel, palette } = resolveDisciplineDisplay(
    project.discipline,
    customDisciplines
  );
  const safeImage = sanitizeHttpUrl(project.imageUrl);
  const safeProjectUrl = sanitizeHttpUrl(project.projectUrl);
  const extraLinks = resolveProjectExtraLinks(project)
    .map((item) => ({ label: item.label, url: sanitizeHttpUrl(item.url) }))
    .filter((item): item is { label: string; url: string } => Boolean(item.url));

  const formatHost = (urlStr: string) => {
    try {
      return new URL(urlStr).hostname.replace(/^www\./, '');
    } catch {
      return urlStr;
    }
  };

  const projectHost = safeProjectUrl ? formatHost(safeProjectUrl) : '';

  return (
    <div className="bg-[#F8FAFC]">
      {/* Immersive Deep Twilight Hero Banner with Radial Glow */}
      <section className="relative overflow-hidden bg-[#0A0F1D] text-white border-b border-slate-800">
        {/* Dynamic colored ambient glow matching the discipline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 left-1/4 h-[500px] w-[500px] rounded-full blur-[140px] opacity-25"
          style={{ backgroundColor: palette.accentHex }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-10 right-10 h-72 w-72 rounded-full blur-[100px] opacity-15 bg-sky-400"
        />

        {/* Top Gradient Edge Strip */}
        <div className={`h-1.5 w-full bg-gradient-to-r ${palette.gradientBarClass}`} />

        <div className="relative mx-auto max-w-[1360px] px-6 py-12 md:px-10 md:py-16">
          {/* Top Breadcrumb & Share Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 rounded-full border border-slate-700/80 bg-slate-800/80 px-4 py-2 text-xs font-semibold text-slate-200 backdrop-blur-md hover:border-sky-400 hover:text-white transition-all cursor-pointer"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              <span>Back to All Work</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-800/80 px-3.5 py-2 text-xs font-semibold text-slate-200 backdrop-blur-md hover:border-slate-500 hover:text-white transition-all cursor-pointer"
                title="Copy project link"
              >
                {copiedLink ? (
                  <>
                    <CheckCircle2 size={13} className="text-emerald-400" aria-hidden="true" />
                    <span className="text-emerald-400">Link Copied!</span>
                  </>
                ) : (
                  <>
                    <Share2 size={13} aria-hidden="true" />
                    <span>Share Build</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Project Title & Badge Deck */}
          <div className="mt-8 max-w-4xl space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 font-mono text-xs font-semibold text-sky-300 backdrop-blur-md">
                <span
                  className="h-2 w-2 rounded-full animate-pulse"
                  style={{ backgroundColor: palette.accentHex }}
                />
                <span>{disciplineLabel}</span>
              </span>

              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300 backdrop-blur-md">
                <ShieldCheck size={13} aria-hidden="true" />
                <span>Verified Studio Launch</span>
              </span>

              {projectHost && (
                <span className="inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-800/80 px-3 py-1 font-mono text-xs text-slate-300">
                  <Globe size={12} aria-hidden="true" />
                  <span>{projectHost}</span>
                </span>
              )}
            </div>

            <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl md:text-5xl lg:text-6xl leading-[1.08]">
              {project.title}
            </h1>

            {/* Quick Actions Deck in Hero */}
            <div className="pt-4 flex flex-wrap items-center gap-4">
              {safeProjectUrl && (
                <a
                  href={safeProjectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-bold text-[#0F172A] shadow-lg shadow-black/20 hover:bg-gradient-to-r hover:from-sky-300 hover:via-emerald-300 hover:to-amber-300 hover:text-slate-950 transition-all duration-300"
                >
                  <span>Launch Live Project</span>
                  <ExternalLink size={16} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              )}

              {/* Quick Dial Side Links */}
              {extraLinks.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  {extraLinks.map((link, idx) => (
                    <a
                      key={`${link.url}-${idx}`}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-800/90 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-sky-400 hover:text-white transition-all shadow-xs"
                    >
                      <ProjectLinkGlyph label={link.label} url={link.url} size={14} />
                      <span>{link.label}</span>
                      <ArrowUpRight size={12} className="text-slate-400 group-hover:text-white transition-colors" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="mx-auto max-w-[1360px] px-6 py-12 md:px-10 md:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left Column (8 cols): High-Tech Browser Showcase Frame & Full Description */}
          <div className="lg:col-span-8 space-y-8">
            {/* Architectural Browser Mockup Presentation Frame */}
            {safeImage && (
              <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-slate-900 shadow-[0_20px_50px_-20px_rgba(15,23,42,0.18)]">
                {/* Mockup Terminal Top Bar */}
                <div className="flex items-center justify-between border-b border-slate-800 bg-[#0F172A] px-5 py-3">
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full bg-rose-500/80" />
                    <span className="h-3 w-3 rounded-full bg-amber-500/80" />
                    <span className="h-3 w-3 rounded-full bg-emerald-500/80" />
                  </div>
                  <div className="flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-800/80 px-4 py-1 font-mono text-[11px] text-slate-300">
                    <Lock size={10} className="text-emerald-400" aria-hidden="true" />
                    <span className="truncate max-w-[240px] sm:max-w-md">
                      {safeProjectUrl || project.title}
                    </span>
                  </div>
                  <span className="font-mono text-[10px] text-slate-500 hidden sm:inline">
                    STUDIO SHOWCASE
                  </span>
                </div>

                {/* Cover Image Presentation */}
                <div className="relative overflow-hidden bg-slate-950">
                  <ResilientImage
                    src={safeImage}
                    alt={project.title}
                    className="max-h-[580px] w-full object-cover transition-transform duration-700 hover:scale-[1.02]"
                  />
                </div>
              </div>
            )}

            {/* Comprehensive Scope & Architecture Details */}
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-8 md:p-12 shadow-xs space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-5">
                <div>
                  <p className={`font-mono text-xs font-semibold uppercase tracking-wider ${palette.textClass}`}>
                    Scope &amp; Technical Architecture
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0F172A] md:text-3xl">
                    Engineering Overview
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                  <Sparkles size={12} className="text-amber-500" aria-hidden="true" />
                  <span>Production Ready</span>
                </span>
              </div>

              {/* Full Description with Beautiful Typography */}
              <div className="prose prose-slate max-w-none">
                <p className="whitespace-pre-line text-base leading-relaxed text-slate-700 font-normal">
                  {project.description}
                </p>
              </div>

              {/* Technical Attributes Strip */}
              <div className="mt-8 pt-6 border-t border-slate-100 grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div className="rounded-xl border border-slate-100 bg-[#F8FAFC] p-3.5">
                  <p className="text-[11px] font-semibold text-slate-500">Discipline</p>
                  <p className="mt-1 text-xs font-bold text-[#0F172A] truncate">
                    {disciplineLabel}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-100 bg-[#F8FAFC] p-3.5">
                  <p className="text-[11px] font-semibold text-slate-500">Deployment</p>
                  <p className="mt-1 text-xs font-bold text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 size={12} />
                    <span>Live / Verified</span>
                  </p>
                </div>
                <div className="rounded-xl border border-slate-100 bg-[#F8FAFC] p-3.5">
                  <p className="text-[11px] font-semibold text-slate-500">Resources</p>
                  <p className="mt-1 text-xs font-bold text-[#0F172A]">
                    {extraLinks.length + (safeProjectUrl ? 1 : 0)} Active Link
                    {extraLinks.length + (safeProjectUrl ? 1 : 0) === 1 ? '' : 's'}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-100 bg-[#F8FAFC] p-3.5">
                  <p className="text-[11px] font-semibold text-slate-500">Studio Delivery</p>
                  <p className="mt-1 text-xs font-bold text-[#0F172A] flex items-center gap-1">
                    <Calendar size={12} />
                    <span>End-to-End</span>
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column (4 cols): Project Links Hub & Engagement Deck */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
            {/* Interactive Links Terminal */}
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
              <div className={`h-1.5 w-full bg-gradient-to-r ${palette.gradientBarClass}`} />
              <div className="p-6 md:p-7 space-y-5">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-bold text-[#0F172A]">
                    Project Access Hub
                  </h3>
                  <span className="font-mono text-xs font-bold text-slate-500">
                    {extraLinks.length + (safeProjectUrl ? 1 : 0)} Link
                    {extraLinks.length + (safeProjectUrl ? 1 : 0) === 1 ? '' : 's'}
                  </span>
                </div>

                {/* Primary Launch Action Card */}
                {safeProjectUrl && (
                  <a
                    href={safeProjectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-3 rounded-2xl bg-[#0F172A] p-4 text-white shadow-md hover:bg-gradient-to-r hover:from-blue-600 hover:to-indigo-600 transition-all duration-300"
                  >
                    <div className="min-w-0">
                      <span className="inline-block text-[10px] font-mono uppercase tracking-wider text-sky-300">
                        Primary Launch
                      </span>
                      <p className="font-display text-sm font-bold truncate">
                        Visit Live Project
                      </p>
                      <p className="font-mono text-[11px] text-slate-300 truncate">
                        {projectHost || safeProjectUrl}
                      </p>
                    </div>
                    <div className="h-10 w-10 rounded-full bg-white/10 flex items-center justify-center shrink-0 group-hover:bg-white group-hover:text-slate-950 transition-colors">
                      <ExternalLink size={16} />
                    </div>
                  </a>
                )}

                {/* Additional Links List */}
                {extraLinks.length > 0 && (
                  <div className="space-y-2.5 pt-2">
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      Additional Resources
                    </p>
                    {extraLinks.map((link, idx) => (
                      <a
                        key={`${link.url}-${idx}`}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-3.5 hover:border-blue-600 hover:bg-white hover:shadow-sm transition-all"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-2xs group-hover:border-blue-500 group-hover:text-blue-600 transition-colors">
                            <ProjectLinkGlyph label={link.label} url={link.url} size={15} />
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#0F172A] truncate group-hover:text-blue-600 transition-colors">
                              {link.label}
                            </p>
                            <p className="font-mono text-[11px] text-slate-500 truncate">
                              {formatHost(link.url)}
                            </p>
                          </div>
                        </div>
                        <ArrowUpRight
                          size={14}
                          className="shrink-0 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                        />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Custom Engineering Engagement Card */}
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-br from-white via-slate-50 to-blue-50/40 p-7 shadow-xs space-y-4">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[11px] font-semibold text-blue-700">
                <Sparkles size={12} />
                <span>Custom Engineering</span>
              </span>
              <h3 className="font-display text-lg font-bold text-[#0F172A]">
                Need a similar platform built?
              </h3>
              <p className="text-xs leading-relaxed text-slate-600">
                weblopk builds tailored websites, native Android apps, Python automation tools, and
                custom game builds for clients worldwide.
              </p>
              <div className="pt-2">
                <LiquidButton
                  variant="solid"
                  onClick={() => onNavigate('/start-project')}
                  className="w-full text-center justify-center"
                >
                  Start a Similar Project
                </LiquidButton>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
