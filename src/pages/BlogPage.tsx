import React, { useMemo, useState } from 'react';
import { BookOpen, Layers, Search, Sparkles, X, Filter } from 'lucide-react';
import { ALL_BLOGS, BlogPost, searchBlogs } from '../data/blogs';
import { DisciplineId, PAGE_HERO_IMAGES, PageRoute } from '../data/agencyData';
import { PageHero } from '../components/PageHero';
import { BlogCard } from '../components/BlogCard';
import { LiquidButton } from '../components/LiquidButton';

interface BlogPageProps {
  onNavigate: (route: PageRoute, discipline?: DisciplineId) => void;
  onOpenBlog: (slug: string) => void;
}

const DISCIPLINE_TABS: { id: DisciplineId | 'all'; label: string }[] = [
  { id: 'all', label: 'All Disciplines' },
  { id: 'websites', label: 'Websites & Web Apps' },
  { id: 'android', label: 'Android Apps' },
  { id: 'python', label: 'Python Automation' },
  { id: 'seo', label: 'Technical SEO' },
  { id: 'godot', label: 'Godot Games' },
];

export const BlogPage: React.FC<BlogPageProps> = ({ onNavigate, onOpenBlog }) => {
  const hero = PAGE_HERO_IMAGES['/blog'];
  const [activeTab, setActiveTab] = useState<DisciplineId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredBlogs = useMemo(() => {
    return searchBlogs(searchQuery, activeTab);
  }, [searchQuery, activeTab]);

  const featuredBlog = useMemo(() => {
    if (activeTab === 'all' && !searchQuery.trim()) {
      return ALL_BLOGS[0];
    }
    return null;
  }, [activeTab, searchQuery]);

  const gridBlogs = useMemo(() => {
    if (featuredBlog) {
      return filteredBlogs.filter((b) => b.slug !== featuredBlog.slug);
    }
    return filteredBlogs;
  }, [filteredBlogs, featuredBlog]);

  const totalWords = useMemo(() => {
    return ALL_BLOGS.reduce((acc, curr) => acc + curr.wordCount, 0);
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <PageHero
        imageSrc={hero.src}
        imageAlt={hero.alt}
        kicker="Engineering Literature · Architectural Case Studies"
        kickerClassName="text-sky-300"
        title="weblopk Engineering Journal."
        subtitle="In-depth, 2,000+ word technical publications, system architecture blueprints, and real-world production postmortems written by weblopk principal engineers."
      />

      {/* Live Stats Ribbon */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-4 px-6 py-4 md:px-10 text-xs text-slate-600">
          <div className="flex flex-wrap items-center gap-6">
            <span className="font-semibold text-slate-900 flex items-center gap-1.5">
              <BookOpen size={15} className="text-blue-600" />
              <span>{ALL_BLOGS.length} Comprehensive Publications</span>
            </span>
            <span>·</span>
            <span className="font-semibold text-slate-900">
              {totalWords.toLocaleString()} Verified Words
            </span>
            <span>·</span>
            <span className="text-slate-600">5 Engineering Disciplines</span>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 font-semibold text-blue-700 border border-blue-200">
            <Sparkles size={12} />
            <span>Guaranteed 2000+ Words & Multiple Visuals Each</span>
          </span>
        </div>
      </div>

      <div className="mx-auto max-w-[1360px] px-6 py-12 md:px-10 md:py-16">
        {/* Search & Discipline Filter Bar */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between border-b border-slate-200 pb-8">
          {/* Discipline Filter Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {DISCIPLINE_TABS.map((tab) => {
              const count =
                tab.id === 'all'
                  ? ALL_BLOGS.length
                  : ALL_BLOGS.filter((b) => b.disciplineId === tab.id).length;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-400 hover:bg-slate-50'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                      isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search Input Box */}
          <div className="relative w-full lg:w-72">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search architecture, topics..."
              className="w-full rounded-full border border-slate-200 bg-white py-2 pl-10 pr-9 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600 shadow-xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Featured Article Spotlight (when on "All" and no search active) */}
        {featuredBlog && (
          <div className="mt-10">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <Sparkles size={14} className="text-blue-600" />
                <span>Featured Systems Architecture Publication</span>
              </h2>
            </div>
            <BlogCard post={featuredBlog} onOpen={onOpenBlog} featured />
          </div>
        )}

        {/* Grid of Publications */}
        <div className="mt-12">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <Layers size={14} className="text-blue-600" />
              <span>
                {filteredBlogs.length === 1
                  ? '1 Engineering Publication'
                  : `${filteredBlogs.length} Engineering Publications`}
              </span>
            </h2>
            {searchQuery && (
              <span className="text-xs text-slate-500">
                Filtered by &quot;{searchQuery}&quot;
              </span>
            )}
          </div>

          {gridBlogs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-16 text-center">
              <h3 className="font-display text-lg font-bold text-slate-900">
                No matching publications found
              </h3>
              <p className="mt-2 text-xs text-slate-500">
                Try searching for alternate keywords such as &quot;React&quot;, &quot;Compose&quot;, &quot;Playwright&quot;, &quot;Schema&quot;, or &quot;Godot&quot;.
              </p>
              <div className="mt-5">
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setActiveTab('all');
                  }}
                  className="rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                >
                  Reset Search & Filters
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {gridBlogs.map((post) => (
                <BlogCard key={post.slug} post={post} onOpen={onOpenBlog} />
              ))}
            </div>
          )}
        </div>

        {/* Bottom Consultation Banner */}
        <div className="mt-20 overflow-hidden rounded-3xl border border-slate-200 bg-white p-8 md:p-12 shadow-sm">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-center">
            <div className="md:col-span-8">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                Global Software Studio
              </span>
              <h3 className="mt-3 font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                Have a challenging software architecture to build?
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 max-w-2xl">
                Whether you need sub-second web applications, resilient offline Android software, distributed Python ETL automation, technical SEO, or custom Godot games, our senior engineering studio delivers production outcomes worldwide.
              </p>
            </div>
            <div className="md:col-span-4 flex flex-col sm:flex-row md:flex-col items-start gap-3 md:items-end">
              <LiquidButton variant="solid" onClick={() => onNavigate('/start-project')}>
                Start a Project Brief
              </LiquidButton>
              <button
                type="button"
                onClick={() => onNavigate('/contact')}
                className="text-xs font-semibold text-slate-600 hover:text-blue-600 transition-colors cursor-pointer"
              >
                Contact Developer Desk →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
