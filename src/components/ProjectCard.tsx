import React from 'react';
import {
  ArrowUpRight,
  Code2,
  ExternalLink,
  FileText,
  Layers,
  Link2,
  Play,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import {
  CustomDiscipline,
  PublishedProject,
  resolveDisciplineDisplay,
  resolveProjectExtraLinks,
} from '../data/agencyData';
import { sanitizeHttpUrl } from '../lib/firebase';
import { ResilientImage } from './ResilientImage';

export const ProjectLinkGlyph: React.FC<{
  label: string;
  url: string;
  size?: number;
}> = ({ label, url, size = 14 }) => {
  const hay = `${label} ${url}`.toLowerCase();
  if (hay.includes('github') || hay.includes('gitlab') || hay.includes('repo') || hay.includes('source')) {
    return <Code2 size={size} aria-hidden="true" />;
  }
  if (hay.includes('play.google') || hay.includes('android') || hay.includes('apk') || hay.includes('app store')) {
    return <Smartphone size={size} aria-hidden="true" />;
  }
  if (hay.includes('youtube') || hay.includes('youtu.be') || hay.includes('video') || hay.includes('demo')) {
    return <Play size={size} aria-hidden="true" />;
  }
  if (hay.includes('figma') || hay.includes('design') || hay.includes('ui')) {
    return <Layers size={size} aria-hidden="true" />;
  }
  if (hay.includes('doc') || hay.includes('readme') || hay.includes('notion') || hay.includes('guide')) {
    return <FileText size={size} aria-hidden="true" />;
  }
  return <Link2 size={size} aria-hidden="true" />;
};

interface ProjectCardProps {
  project: PublishedProject;
  customDisciplines: CustomDiscipline[];
  onOpenProject: (projectId: string) => void;
  cardBgClass?: string;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  customDisciplines,
  onOpenProject,
  cardBgClass = 'bg-white',
}) => {
  const { label: disciplineTitle, palette } = resolveDisciplineDisplay(
    project.discipline,
    customDisciplines
  );
  const safeImage = sanitizeHttpUrl(project.imageUrl);
  const safeProjectUrl = sanitizeHttpUrl(project.projectUrl);
  const extraLinks = resolveProjectExtraLinks(project)
    .map((item) => ({ label: item.label, url: sanitizeHttpUrl(item.url) }))
    .filter((item): item is { label: string; url: string } => Boolean(item.url));

  const maxCircles = 4;
  const shownCircles = extraLinks.length > maxCircles ? extraLinks.slice(0, 3) : extraLinks;
  const overflowCount = extraLinks.length > maxCircles ? extraLinks.length - 3 : 0;

  const projectHost = safeProjectUrl
    ? (() => {
        try {
          return new URL(safeProjectUrl).hostname.replace(/^www\./, '');
        } catch {
          return '';
        }
      })()
    : '';

  return (
    <article
      className={`group relative flex flex-col justify-between rounded-3xl border border-slate-200/90 ${cardBgClass} p-2.5 shadow-[0_4px_24px_-4px_rgba(15,23,42,0.06)] transition-all duration-500 hover:-translate-y-1.5 hover:border-slate-300 hover:shadow-[0_22px_48px_-12px_rgba(15,23,42,0.18)]`}
    >
      {/* Top Accent Gradient Line */}
      <div
        aria-hidden="true"
        className={`absolute top-0 left-6 right-6 h-[2px] rounded-full bg-gradient-to-r ${palette.gradientBarClass} opacity-80 group-hover:opacity-100 transition-opacity`}
      />

      {/* Clickable Card Body -> Opens Full Details View */}
      <button
        type="button"
        onClick={() => onOpenProject(project.id)}
        className="w-full text-left flex-1 flex flex-col focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-2xl cursor-pointer"
      >
        {/* Cinematic Media Stage */}
        <div className="relative overflow-hidden rounded-2xl bg-slate-950 aspect-[16/10] w-full">
          {safeImage ? (
            <ResilientImage
              src={safeImage}
              alt={project.title}
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-106"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950" />
          )}

          {/* Ambient Scrim Overlay */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent opacity-90 transition-opacity group-hover:opacity-80"
          />

          {/* Floating Top Left Discipline Capsule */}
          <div className="absolute top-3 left-3 flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-slate-950/75 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-white backdrop-blur-md shadow-xs">
              <span
                className="h-2 w-2 rounded-full animate-pulse"
                style={{ backgroundColor: palette.accentHex }}
              />
              <span>{disciplineTitle}</span>
            </span>
          </div>

          {/* Floating Top Right Full-View Prompt */}
          <div className="absolute top-3 right-3">
            <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-slate-950/60 px-2.5 py-1 text-[10px] font-semibold text-white/90 backdrop-blur-md transition-all group-hover:border-white/50 group-hover:bg-slate-950/85 group-hover:text-white">
              <span>View Details</span>
              <ArrowUpRight size={11} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>

          {/* Bottom Overlay Info Strip on Image */}
          {projectHost && (
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] text-slate-300">
              <span className="truncate font-mono font-medium tracking-tight text-white/90">
                {projectHost}
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] text-emerald-300 font-medium shrink-0">
                <ShieldCheck size={12} aria-hidden="true" />
                <span>Verified Build</span>
              </span>
            </div>
          )}
        </div>

        {/* Card Text Content */}
        <div className="p-4 pt-4 flex-1 flex flex-col justify-between">
          <div>
            <h3 className="font-display text-lg font-bold tracking-tight text-[#0F172A] group-hover:text-blue-600 transition-colors line-clamp-1">
              {project.title}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 line-clamp-2">
              {project.description}
            </p>
          </div>
        </div>
      </button>

      {/* Interactive Bottom Action Deck */}
      <div className="mt-1 rounded-2xl border border-slate-100 bg-[#F8FAFC] px-3.5 py-2.5 flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 min-w-0">
          {safeProjectUrl ? (
            <a
              href={safeProjectUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0F172A] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-gradient-to-r hover:from-blue-600 hover:to-indigo-600 hover:shadow-md transition-all duration-300 shrink-0"
            >
              <span>Visit Project</span>
              <ExternalLink size={12} aria-hidden="true" />
            </a>
          ) : (
            <button
              type="button"
              onClick={() => onOpenProject(project.id)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0F172A] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 transition-colors cursor-pointer"
            >
              <span>Explore Build</span>
              <ArrowUpRight size={12} aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={() => onOpenProject(project.id)}
            className="text-[11px] font-semibold text-slate-500 hover:text-blue-600 transition-colors cursor-pointer px-1.5 py-1"
          >
            Details →
          </button>
        </div>

        {/* Small Circular Extra Links with Interactive Floating Tooltips */}
        {extraLinks.length > 0 && (
          <div className="flex items-center gap-1.5 shrink-0" aria-label="Additional links">
            {shownCircles.map((link, idx) => (
              <div key={`${link.url}-${idx}`} className="relative group/tooltip">
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  aria-label={link.label}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-2xs transition-all hover:scale-110 hover:border-blue-500 hover:text-blue-600 hover:shadow-xs"
                >
                  <ProjectLinkGlyph label={link.label} url={link.url} size={13} />
                </a>

                {/* Micro Hover Tooltip */}
                <div
                  role="tooltip"
                  className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover/tooltip:flex whitespace-nowrap rounded-md bg-slate-900 px-2 py-1 text-[10px] font-medium text-white shadow-md z-30"
                >
                  <span>{link.label}</span>
                  <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-slate-900" />
                </div>
              </div>
            ))}

            {overflowCount > 0 && (
              <button
                type="button"
                onClick={() => onOpenProject(project.id)}
                title={`View all ${extraLinks.length} links`}
                aria-label={`View all ${extraLinks.length} links`}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-[11px] font-bold text-slate-700 hover:border-blue-600 hover:text-blue-700 hover:scale-105 transition-all cursor-pointer"
              >
                +{overflowCount}
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
};
