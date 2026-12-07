import React from 'react';
import { Clock, BookOpen, ArrowUpRight, Image as ImageIcon } from 'lucide-react';
import { BlogPost } from '../data/blogs';
import { DISCIPLINE_COLORS, DisciplineId } from '../data/agencyData';
import { ResilientImage } from './ResilientImage';

interface BlogCardProps {
  post: BlogPost;
  onOpen: (slug: string) => void;
  featured?: boolean;
}

export const BlogCard: React.FC<BlogCardProps> = ({ post, onOpen, featured = false }) => {
  const disciplineColor = DISCIPLINE_COLORS[post.disciplineId as DisciplineId] || DISCIPLINE_COLORS.websites;
  const totalImages = 1 + (post.galleryImages?.length || 0);

  if (featured) {
    return (
      <article
        onClick={() => onOpen(post.slug)}
        className="group relative cursor-pointer overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-slate-400/80 hover:shadow-xl lg:grid lg:grid-cols-12"
      >
        <div className="relative overflow-hidden lg:col-span-7 aspect-[16/10] lg:aspect-auto">
          <ResilientImage
            src={post.coverImage.url}
            alt={post.coverImage.alt}
            fallbackLabel={`${post.disciplineLabel} · weblopk`}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/20 to-transparent lg:hidden" />

          {/* Floating Pill: Discipline */}
          <div className="absolute top-4 left-4 z-10">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-slate-900/85 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md shadow-sm">
              <span className={`h-2 w-2 rounded-full ${disciplineColor.activeBgClass}`} />
              {post.disciplineLabel}
            </span>
          </div>

          {/* Floating Pill: Multiple Images indicator */}
          <div className="absolute bottom-4 left-4 z-10">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/70 px-3 py-1 text-xs font-medium text-slate-200 backdrop-blur-md">
              <ImageIcon size={13} className="text-sky-300" />
              <span>{totalImages} Technical Visuals</span>
            </span>
          </div>
        </div>

        <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5 lg:p-10">
          <div>
            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-500">
              <span className="inline-flex items-center gap-1.5 text-blue-700">
                <BookOpen size={14} />
                <span>{post.wordCount.toLocaleString()} words</span>
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1.5">
                <Clock size={14} />
                <span>{post.readingTimeMinutes} min read</span>
              </span>
              <span>·</span>
              <span>{post.publishedDate}</span>
            </div>

            <h3 className="mt-4 font-display text-2xl font-bold tracking-tight text-slate-900 transition-colors group-hover:text-blue-600 sm:text-3xl">
              {post.title}
            </h3>

            <p className="mt-3 text-sm leading-relaxed text-slate-600 line-clamp-3">
              {post.summary}
            </p>

            {/* Thumbnail preview strip */}
            {post.galleryImages && post.galleryImages.length > 0 && (
              <div className="mt-5 flex items-center gap-2">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Inside:
                </span>
                <div className="flex -space-x-2 overflow-hidden">
                  {post.galleryImages.slice(0, 3).map((img, i) => (
                    <img
                      key={i}
                      src={img.url}
                      alt={img.alt}
                      className="inline-block h-8 w-12 rounded border-2 border-white object-cover shadow-xs"
                    />
                  ))}
                </div>
                <span className="text-xs text-slate-500 font-medium ml-1">
                  +{post.galleryImages.length} architecture diagrams
                </span>
              </div>
            )}
          </div>

          <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-6">
            <div className="flex items-center gap-3">
              <img
                src={post.author.avatarUrl}
                alt={post.author.name}
                className="h-9 w-9 rounded-full object-cover border border-slate-200"
              />
              <div>
                <p className="text-xs font-bold text-slate-900">{post.author.name}</p>
                <p className="text-[11px] text-slate-500">{post.author.role}</p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 group-hover:translate-x-0.5 transition-transform">
              <span>Read Deep Dive</span>
              <ArrowUpRight size={15} />
            </span>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      onClick={() => onOpen(post.slug)}
      className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-slate-400/80 hover:shadow-lg cursor-pointer"
    >
      <div>
        {/* Cover image container */}
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-slate-100">
          <ResilientImage
            src={post.coverImage.url}
            alt={post.coverImage.alt}
            fallbackLabel={`${post.disciplineLabel} · weblopk`}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent opacity-80" />

          {/* Floating Pill: Discipline */}
          <div className="absolute top-3 left-3 z-10">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-slate-900/80 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
              <span className={`h-1.5 w-1.5 rounded-full ${disciplineColor.activeBgClass}`} />
              {post.disciplineLabel}
            </span>
          </div>

          {/* Floating badge: Image count */}
          <div className="absolute bottom-2.5 left-3 z-10">
            <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/60 px-2 py-0.5 text-[10px] font-medium text-slate-200 backdrop-blur-xs">
              <ImageIcon size={11} className="text-sky-300" />
              <span>{totalImages} diagrams & visuals</span>
            </span>
          </div>
        </div>

        {/* Article Meta */}
        <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-slate-500">
          <span className="text-blue-700 font-bold">{post.wordCount.toLocaleString()} words</span>
          <span>·</span>
          <span>{post.readingTimeMinutes} min read</span>
        </div>

        {/* Title */}
        <h3 className="mt-2 font-display text-lg font-bold tracking-tight text-slate-900 transition-colors group-hover:text-blue-600 line-clamp-2">
          {post.title}
        </h3>

        {/* Abstract */}
        <p className="mt-2 text-xs leading-relaxed text-slate-600 line-clamp-3">
          {post.summary}
        </p>

        {/* Tag pills */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {post.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-600"
            >
              #{tag}
            </span>
          ))}
          {post.tags.length > 3 && (
            <span className="text-[10px] text-slate-400 font-medium self-center">
              +{post.tags.length - 3}
            </span>
          )}
        </div>
      </div>

      {/* Author and read action */}
      <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
        <div className="flex items-center gap-2">
          <img
            src={post.author.avatarUrl}
            alt={post.author.name}
            className="h-7 w-7 rounded-full object-cover border border-slate-200"
          />
          <span className="text-xs font-semibold text-slate-800 truncate max-w-[120px]">
            {post.author.name}
          </span>
        </div>

        <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 group-hover:translate-x-0.5 transition-transform">
          <span>Read Article</span>
          <ArrowUpRight size={14} />
        </span>
      </div>
    </article>
  );
};
