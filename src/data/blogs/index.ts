import { BlogPost } from './types';
import { WEBSITES_BLOGS } from './websitesBlogs';
import { ANDROID_BLOGS } from './androidBlogs';
import { PYTHON_BLOGS } from './pythonBlogs';
import { SEO_BLOGS } from './seoBlogs';
import { GODOT_BLOGS } from './godotBlogs';
import { DisciplineId } from '../agencyData';

export * from './types';

// Combine all 21 in-depth engineering blogs
export const ALL_BLOGS: BlogPost[] = [
  ...WEBSITES_BLOGS,
  ...ANDROID_BLOGS,
  ...PYTHON_BLOGS,
  ...SEO_BLOGS,
  ...GODOT_BLOGS,
];

// Helper to look up blog by slug
export function getBlogBySlug(slug: string): BlogPost | undefined {
  const cleanSlug = slug.trim().toLowerCase();
  return ALL_BLOGS.find((b) => b.slug.toLowerCase() === cleanSlug);
}

// Helper to get blogs by discipline
export function getBlogsByDiscipline(disciplineId: DisciplineId | 'all'): BlogPost[] {
  if (disciplineId === 'all') {
    return ALL_BLOGS;
  }
  return ALL_BLOGS.filter((b) => b.disciplineId === disciplineId);
}

// Helper to get related blogs (same discipline or relevant tags)
export function getRelatedBlogs(currentSlug: string, limit = 3): BlogPost[] {
  const current = getBlogBySlug(currentSlug);
  if (!current) return ALL_BLOGS.slice(0, limit);

  return ALL_BLOGS.filter((b) => b.slug !== currentSlug && b.disciplineId === current.disciplineId)
    .slice(0, limit)
    .concat(
      ALL_BLOGS.filter((b) => b.slug !== currentSlug && b.disciplineId !== current.disciplineId)
    )
    .slice(0, limit);
}

// Helper to search blogs by query string
export function searchBlogs(query: string, disciplineId: DisciplineId | 'all' = 'all'): BlogPost[] {
  const base = getBlogsByDiscipline(disciplineId);
  const q = query.trim().toLowerCase();
  if (!q) return base;

  return base.filter((b) => {
    return (
      b.title.toLowerCase().includes(q) ||
      b.subtitle.toLowerCase().includes(q) ||
      b.summary.toLowerCase().includes(q) ||
      b.tags.some((t) => t.toLowerCase().includes(q)) ||
      b.disciplineLabel.toLowerCase().includes(q)
    );
  });
}
