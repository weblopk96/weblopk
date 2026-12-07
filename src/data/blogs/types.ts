import { DisciplineId } from '../agencyData';

export interface BlogImage {
  url: string;
  caption: string;
  alt: string;
  aspectRatio?: string;
}

export interface BlogCodeSnippet {
  language: string;
  filename?: string;
  code: string;
}

export interface BlogCallout {
  type: 'insight' | 'warning' | 'tip' | 'benchmark';
  title: string;
  content: string;
}

export interface BlogSection {
  id: string;
  heading: string;
  subheading?: string;
  paragraphs: string[];
  codeSnippet?: BlogCodeSnippet;
  callout?: BlogCallout;
  image?: BlogImage;
}

export interface BlogPost {
  slug: string;
  title: string;
  subtitle: string;
  summary: string;
  disciplineId: DisciplineId;
  disciplineLabel: string;
  coverImage: BlogImage;
  galleryImages: BlogImage[];
  author: {
    name: string;
    role: string;
    avatarUrl: string;
  };
  publishedDate: string;
  readingTimeMinutes: number;
  wordCount: number;
  tags: string[];
  keyTakeaways: string[];
  sections: BlogSection[];
  conclusion: {
    heading: string;
    paragraphs: string[];
  };
}

export function calculateBlogWordCount(post: BlogPost): number {
  const parts: string[] = [
    post.title,
    post.subtitle,
    post.summary,
    ...post.keyTakeaways,
    ...post.sections.flatMap((s) => [
      s.heading,
      s.subheading || '',
      ...s.paragraphs,
      s.callout?.title || '',
      s.callout?.content || '',
      s.image?.caption || '',
    ]),
    post.conclusion.heading,
    ...post.conclusion.paragraphs,
  ];
  return parts
    .join(' ')
    .replace(/[#*`_\[\]()]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.trim().length > 0).length;
}
