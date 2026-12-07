import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Layers,
  Share2,
  Sparkles,
  Tag,
  AlertTriangle,
  Lightbulb,
  Gauge,
  Info,
} from 'lucide-react';
import { motion, useScroll, useSpring } from 'motion/react';
import { getBlogBySlug, getRelatedBlogs, BlogPost } from '../data/blogs';
import { DISCIPLINE_COLORS, DisciplineId, PageRoute } from '../data/agencyData';
import { LiquidButton } from '../components/LiquidButton';
import { ResilientImage } from '../components/ResilientImage';

interface BlogDetailPageProps {
  blogSlug: string;
  onBack: () => void;
  onNavigate: (route: PageRoute, discipline?: DisciplineId) => void;
  onOpenBlog: (slug: string) => void;
}

export const BlogDetailPage: React.FC<BlogDetailPageProps> = ({
  blogSlug,
  onBack,
  onNavigate,
  onOpenBlog,
}) => {
  const post = getBlogBySlug(blogSlug);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [blogSlug]);

  if (!post) {
    return (
      <div className="mx-auto max-w-[1360px] px-6 py-28 text-center md:px-10">
        <h2 className="font-display text-3xl font-bold text-slate-900">Article Not Found</h2>
        <p className="mt-3 text-slate-600">The requested engineering publication could not be located.</p>
        <div className="mt-6">
          <LiquidButton variant="solid" onClick={onBack}>
            Return to All Publications
          </LiquidButton>
        </div>
      </div>
    );
  }

  const disciplineColor = DISCIPLINE_COLORS[post.disciplineId as DisciplineId] || DISCIPLINE_COLORS.websites;
  const relatedPosts = getRelatedBlogs(post.slug, 3);
  const allImages = [post.coverImage, ...(post.galleryImages || [])];

  const handleCopyLink = async () => {
    try {
      if (typeof window !== 'undefined' && navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(window.location.href);
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2000);
      }
    } catch {
      // fallback
    }
  };

  const handleCopyCode = async (code: string, id: string) => {
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(code);
        setCopiedCodeId(id);
        setTimeout(() => setCopiedCodeId(null), 2000);
      }
    } catch {
      // fallback
    }
  };

  return (
    <div className="relative min-h-screen bg-[#F8FAFC]">
      {/* Sticky Top Reading Progress Bar */}
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 z-50 h-1.5 origin-left bg-gradient-to-r from-blue-600 via-violet-600 to-rose-600"
      />

      {/* Top Header & Breadcrumb Bar */}
      <nav aria-label="Breadcrumb" className="border-b border-slate-200/80 bg-white/95 backdrop-blur-md sticky top-[61px] z-30">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between px-6 py-3 md:px-10">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-blue-600 transition-colors cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Back to All Publications</span>
          </button>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <BookOpen size={13} className="text-blue-600" />
              <span>{post.wordCount.toLocaleString()} words</span>
            </span>
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              {copiedLink ? (
                <>
                  <Check size={13} className="text-emerald-600" />
                  <span className="text-emerald-700">Link Copied!</span>
                </>
              ) : (
                <>
                  <Share2 size={13} />
                  <span>Share Article</span>
                </>
              )}
            </button>
          </div>
        </div>
      </nav>

      {/* Article Hero Banner */}
      <header className="border-b border-slate-200 bg-white py-12 md:py-16">
        <div className="mx-auto max-w-[960px] px-6 md:px-8">
          {/* Metadata pill row */}
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
            <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-slate-800">
              <span className={`h-2 w-2 rounded-full ${disciplineColor.activeBgClass}`} />
              {post.disciplineLabel}
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-500">
              <Clock size={14} />
              <span>{post.readingTimeMinutes} min read</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-blue-700">
              <BookOpen size={14} />
              <span>{post.wordCount.toLocaleString()} verified words</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-500">
              <Calendar size={14} />
              <span>{post.publishedDate}</span>
            </span>
          </div>

          {/* Headline */}
          <h1 className="mt-6 font-display text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl md:text-5xl leading-tight">
            {post.title}
          </h1>

          {/* Subtitle */}
          <p className="mt-4 text-lg md:text-xl leading-relaxed text-slate-600 font-medium">
            {post.subtitle}
          </p>

          {/* Author Byline */}
          <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-6">
            <div className="flex items-center gap-3.5">
              <img
                src={post.author.avatarUrl}
                alt={post.author.name}
                className="h-11 w-11 rounded-full object-cover border-2 border-slate-200 shadow-xs"
              />
              <div>
                <p className="text-sm font-bold text-slate-900">{post.author.name}</p>
                <p className="text-xs text-slate-500">{post.author.role} · weblopk Global Engineering</p>
              </div>
            </div>

            <LiquidButton
              variant="light"
              onClick={() => onNavigate('/start-project', post.disciplineId as DisciplineId)}
            >
              Discuss Architecture
            </LiquidButton>
          </div>
        </div>
      </header>

      {/* Main Content Area: Responsive Grid with Sticky TOC on Desktop */}
      <div className="mx-auto max-w-[1200px] px-6 py-12 md:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left Column: Article Body (col-span-8) */}
          <main className="lg:col-span-8">
            {/* Primary Cover Image Figure */}
            <figure className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
              <ResilientImage
                src={post.coverImage.url}
                alt={post.coverImage.alt}
                fallbackLabel={`${post.disciplineLabel} · weblopk`}
                className="w-full aspect-[16/9] object-cover"
              />
              <figcaption className="p-4 text-xs text-slate-500 italic border-t border-slate-100 bg-slate-50/50 flex items-center gap-2">
                <span className="font-semibold text-slate-700 not-italic">Figure 1.0:</span>
                <span>{post.coverImage.caption}</span>
              </figcaption>
            </figure>

            {/* Executive Summary Callout */}
            <div className="mt-8 rounded-2xl border border-blue-200 bg-blue-50/60 p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-800">
                <Sparkles size={16} />
                <span>Executive Summary & Scope</span>
              </div>
              <p className="mt-3 text-sm md:text-base leading-relaxed text-slate-700 font-medium">
                {post.summary}
              </p>
            </div>

            {/* Key Takeaways Box */}
            <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
                <Layers size={16} className="text-blue-600" />
                <span>Core Architectural Principles & Takeaways</span>
              </h3>
              <ul className="mt-4 space-y-3">
                {post.keyTakeaways.map((takeaway, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm text-slate-700">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[11px] font-bold text-emerald-800 mt-0.5">
                      ✓
                    </span>
                    <span className="leading-relaxed">{takeaway}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Structured Sections */}
            <div className="mt-12 space-y-14">
              {post.sections.map((section, sIndex) => (
                <section key={section.id} id={section.id} className="scroll-mt-28">
                  <h2 className="font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                    {section.heading}
                  </h2>

                  {section.subheading && (
                    <p className="mt-1 text-sm font-semibold text-blue-700">
                      {section.subheading}
                    </p>
                  )}

                  {/* Section paragraphs */}
                  <div className="mt-5 space-y-4 text-base leading-relaxed text-slate-700">
                    {section.paragraphs.map((p, pIndex) => (
                      <p key={pIndex}>{p}</p>
                    ))}
                  </div>

                  {/* Optional Code Snippet */}
                  {section.codeSnippet && (
                    <div className="mt-6 overflow-hidden rounded-xl border border-slate-800 bg-[#0F172A] shadow-md">
                      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2 text-xs font-mono text-slate-400">
                        <span>{section.codeSnippet.filename || `${section.codeSnippet.language} architecture`}</span>
                        <button
                          type="button"
                          onClick={() => handleCopyCode(section.codeSnippet!.code, section.id)}
                          className="inline-flex items-center gap-1 rounded bg-slate-800 px-2 py-1 text-[11px] text-slate-300 hover:bg-slate-700 transition-colors cursor-pointer"
                        >
                          {copiedCodeId === section.id ? (
                            <>
                              <Check size={12} className="text-emerald-400" />
                              <span>Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy size={12} />
                              <span>Copy Code</span>
                            </>
                          )}
                        </button>
                      </div>
                      <pre className="overflow-x-auto p-4 text-xs font-mono text-slate-200 leading-relaxed">
                        <code>{section.codeSnippet.code}</code>
                      </pre>
                    </div>
                  )}

                  {/* Optional Callout Admonition */}
                  {section.callout && (
                    <div
                      className={`mt-6 rounded-xl border p-5 text-sm ${
                        section.callout.type === 'warning'
                          ? 'border-amber-300 bg-amber-50 text-amber-950'
                          : section.callout.type === 'insight'
                          ? 'border-blue-300 bg-blue-50 text-blue-950'
                          : section.callout.type === 'benchmark'
                          ? 'border-violet-300 bg-violet-50 text-violet-950'
                          : 'border-emerald-300 bg-emerald-50 text-emerald-950'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="mt-0.5 shrink-0">
                          {section.callout.type === 'warning' && <AlertTriangle size={18} />}
                          {section.callout.type === 'insight' && <Lightbulb size={18} />}
                          {section.callout.type === 'benchmark' && <Gauge size={18} />}
                          {section.callout.type === 'tip' && <Info size={18} />}
                        </div>
                        <div>
                          <h4 className="font-bold text-xs uppercase tracking-wider">
                            {section.callout.title}
                          </h4>
                          <p className="mt-1 leading-relaxed text-xs md:text-sm">
                            {section.callout.content}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Optional Section Image */}
                  {section.image && (
                    <figure className="mt-8 overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-xs">
                      <ResilientImage
                        src={section.image.url}
                        alt={section.image.alt}
                        className="w-full aspect-[16/9] object-cover"
                      />
                      <figcaption className="p-3 text-xs text-slate-500 italic border-t border-slate-100 bg-slate-50">
                        <span className="font-semibold text-slate-700 not-italic">
                          Figure {sIndex + 2}.0:
                        </span>{' '}
                        {section.image.caption}
                      </figcaption>
                    </figure>
                  )}
                </section>
              ))}
            </div>

            {/* Article Conclusion */}
            <section className="mt-16 rounded-2xl border border-slate-200 bg-white p-8 md:p-10 shadow-xs">
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#0F172A]">
                {post.conclusion.heading}
              </h2>
              <div className="mt-4 space-y-4 text-base leading-relaxed text-slate-700">
                {post.conclusion.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            </section>

            {/* Architecture Visual Gallery */}
            {allImages.length > 1 && (
              <section className="mt-16">
                <h3 className="font-display text-xl font-bold text-slate-900 flex items-center gap-2">
                  <Layers size={18} className="text-blue-600" />
                  <span>Technical Visuals & Architecture Index ({allImages.length})</span>
                </h3>
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {allImages.map((img, i) => (
                    <div key={i} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
                      <div className="aspect-[16/10] overflow-hidden">
                        <img
                          src={img.url}
                          alt={img.alt}
                          className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                        />
                      </div>
                      <p className="p-3 text-[11px] text-slate-600 leading-snug">
                        <span className="font-bold text-slate-800">Visual {i + 1}:</span> {img.caption}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Bottom Project Intake CTA */}
            <div className="mt-16 overflow-hidden rounded-2xl border border-slate-900 bg-[#0F172A] p-8 text-white shadow-lg md:p-10">
              <h3 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Ready to engineer this architecture for your platform?
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-300 max-w-xl">
                weblopk collaborates directly with enterprises, startups, and founders worldwide. Submit your technical brief or contact our engineering desk for direct collaboration.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <LiquidButton
                  variant="light"
                  onClick={() => onNavigate('/start-project', post.disciplineId as DisciplineId)}
                >
                  Start a Project Brief
                </LiquidButton>
                <button
                  type="button"
                  onClick={() => onNavigate('/contact')}
                  className="rounded-full border border-slate-700 px-5 py-2.5 text-xs font-semibold text-slate-300 hover:border-slate-500 hover:text-white transition-colors cursor-pointer"
                >
                  Message Principal Engineer
                </button>
              </div>
            </div>
          </main>

          {/* Right Column: Sticky Table of Contents & Related Articles (col-span-4) */}
          <aside className="lg:col-span-4 space-y-8">
            {/* Sticky Table of Contents Container */}
            <div className="sticky top-28 space-y-8">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
                  <BookOpen size={14} className="text-blue-600" />
                  <span>Table of Contents</span>
                </h3>
                <nav className="mt-4 space-y-2 text-xs">
                  {post.sections.map((sec, i) => (
                    <a
                      key={sec.id}
                      href={`#${sec.id}`}
                      className="block rounded-lg px-2.5 py-1.5 text-slate-600 hover:bg-slate-50 hover:text-blue-600 transition-colors line-clamp-1 font-medium"
                    >
                      {i + 1}. {sec.heading.replace(/^\d+\.\s*/, '')}
                    </a>
                  ))}
                </nav>
              </div>

              {/* Tags Card */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
                  <Tag size={13} className="text-blue-600" />
                  <span>Article Topics</span>
                </h4>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {post.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-700"
                    >
                      #{t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Related Publications */}
              {relatedPosts.length > 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4">
                    Related Engineering Deep Dives
                  </h4>
                  <div className="space-y-4">
                    {relatedPosts.map((rel) => (
                      <div
                        key={rel.slug}
                        onClick={() => onOpenBlog(rel.slug)}
                        className="group block cursor-pointer border-b border-slate-100 pb-3 last:border-none last:pb-0"
                      >
                        <p className="text-[11px] font-bold text-blue-600">{rel.disciplineLabel}</p>
                        <h5 className="mt-1 text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2">
                          {rel.title}
                        </h5>
                        <p className="mt-1 text-[11px] text-slate-500">
                          {rel.wordCount.toLocaleString()} words · {rel.readingTimeMinutes} min
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
