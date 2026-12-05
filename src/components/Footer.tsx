import React from 'react';
import { PageRoute, DisciplineId } from '../data/agencyData';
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
              <LiquidButton variant="light" onClick={() => onNavigate('/contact')}>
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
              <p className="text-sky-300 font-medium">hello@weblopk.com</p>
              <p>Americas · Europe · MENA · APAC</p>
              <p className="pt-2 text-xs text-slate-500">
                Remote-first engineering studio serving clients in 32 countries.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-slate-800 pt-8 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} weblopk Software House. All rights reserved.</p>
          <p>Web Engineering · Android · Python Automation · Technical SEO · Godot Games</p>
        </div>
      </div>
    </footer>
  );
};
