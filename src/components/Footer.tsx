import React from 'react';
import { Code2, ExternalLink } from 'lucide-react';
import {
  CONTACT_EMAIL,
  DisciplineId,
  GITHUB_SOURCE_URL,
  PageRoute,
} from '../data/agencyData';
import { FluidLink } from './FluidLink';
import { LiquidButton } from './LiquidButton';

interface FooterProps {
  onNavigate: (route: PageRoute, discipline?: DisciplineId) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-[#0F172A] text-slate-50 border-t border-slate-800">
      <div className="h-1 w-full bg-gradient-to-r from-blue-600 via-emerald-500 via-amber-500 to-rose-500" />
      <div className="mx-auto max-w-[1360px] px-6 py-16 md:px-10 md:py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          <div className="md:col-span-5 flex flex-col justify-between gap-8">
            <div>
              <button
                type="button"
                onClick={() => onNavigate('/')}
                className="font-display text-2xl font-bold tracking-tight bg-gradient-to-r from-sky-400 via-emerald-300 to-amber-300 bg-clip-text text-transparent hover:opacity-85 transition-opacity cursor-pointer"
              >
                weblopk
              </button>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
                Global software house engineering websites, native Android apps, Python automation
                tools, technical SEO architectures, and Godot games for teams worldwide.
              </p>
            </div>
            <div>
              <LiquidButton variant="light" onClick={() => onNavigate('/start-project')}>
                Start a Project
              </LiquidButton>
            </div>
          </div>

          <div className="md:col-span-2">
            <h2 className="text-xs font-semibold tracking-wide text-slate-400 mb-5">Pages</h2>
            <ul className="space-y-3 text-sm">
              <li>
                <FluidLink darkSurface href="/" onClick={() => onNavigate('/')}>
                  Home
                </FluidLink>
              </li>
              <li>
                <FluidLink darkSurface href="/services" onClick={() => onNavigate('/services')}>
                  Services
                </FluidLink>
              </li>
              <li>
                <FluidLink darkSurface href="/work" onClick={() => onNavigate('/work')}>
                  Work
                </FluidLink>
              </li>
              <li>
                <FluidLink darkSurface href="/about" onClick={() => onNavigate('/about')}>
                  About
                </FluidLink>
              </li>
              <li>
                <FluidLink darkSurface href="/contact" onClick={() => onNavigate('/contact')}>
                  Contact
                </FluidLink>
              </li>
              <li>
                <FluidLink
                  darkSurface
                  href="/start-project"
                  onClick={() => onNavigate('/start-project')}
                >
                  Start a Project
                </FluidLink>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-xs font-semibold tracking-wide text-slate-400 mb-5">
              Capabilities
            </h2>
            <ul className="space-y-3 text-sm">
              <li>
                <FluidLink
                  darkSurface
                  href="/services"
                  onClick={() => onNavigate('/services', 'websites')}
                >
                  Websites &amp; Web Apps
                </FluidLink>
              </li>
              <li>
                <FluidLink
                  darkSurface
                  href="/services"
                  onClick={() => onNavigate('/services', 'android')}
                >
                  Android Applications
                </FluidLink>
              </li>
              <li>
                <FluidLink
                  darkSurface
                  href="/services"
                  onClick={() => onNavigate('/services', 'python')}
                >
                  Python Automation
                </FluidLink>
              </li>
              <li>
                <FluidLink
                  darkSurface
                  href="/services"
                  onClick={() => onNavigate('/services', 'seo')}
                >
                  Technical SEO
                </FluidLink>
              </li>
              <li>
                <FluidLink
                  darkSurface
                  href="/services"
                  onClick={() => onNavigate('/services', 'godot')}
                >
                  Godot Games
                </FluidLink>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h2 className="text-xs font-semibold tracking-wide text-slate-400 mb-5">
              Global Desk
            </h2>
            <div className="space-y-2 text-sm text-slate-400">
              <p>
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="text-sky-300 font-medium hover:text-sky-200 transition-colors break-all"
                >
                  {CONTACT_EMAIL}
                </a>
              </p>
              <p>Americas · Europe · MENA · APAC</p>
              <p className="pt-2 text-xs text-slate-500">
                Remote-first engineering studio serving clients in 32 countries.
              </p>
              <div className="pt-3">
                <a
                  href={GITHUB_SOURCE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/70 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-sky-400 hover:text-white transition-colors"
                >
                  <Code2 size={14} className="text-sky-300 shrink-0" aria-hidden="true" />
                  <span>Website Source Code</span>
                  <ExternalLink size={12} className="text-slate-400 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-slate-800 pt-8 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} weblopk Software House. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('/policy')}
              className="text-slate-300 underline underline-offset-4 hover:text-white transition-colors cursor-pointer"
            >
              Website Policies
            </button>
            <span aria-hidden="true" className="text-slate-700">·</span>
            <button
              type="button"
              onClick={() => onNavigate('/sitemap')}
              className="text-slate-300 underline underline-offset-4 hover:text-white transition-colors cursor-pointer"
            >
              Sitemap
            </button>
            <span aria-hidden="true" className="text-slate-700">·</span>
            <a
              href={GITHUB_SOURCE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-300 underline underline-offset-4 hover:text-white transition-colors"
            >
              GitHub Source Code
            </a>
            <span aria-hidden="true" className="text-slate-700">·</span>
            <p>Web Engineering · Android · Python Automation · Technical SEO · Godot Games</p>
          </div>
        </div>
      </div>
    </footer>
  );
};
