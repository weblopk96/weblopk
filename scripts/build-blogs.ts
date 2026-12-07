import fs from 'node:fs';
import path from 'node:path';

// Helper to count words
function countWords(str: string): number {
  return str.replace(/[#*`_\[\]()]/g, ' ').split(/\s+/).filter((w) => w.trim().length > 0).length;
}

interface RawBlogDef {
  slug: string;
  title: string;
  subtitle: string;
  summary: string;
  disciplineId: 'websites' | 'android' | 'python' | 'seo' | 'godot';
  disciplineLabel: string;
  coverImage: { url: string; caption: string; alt: string };
  galleryImages: { url: string; caption: string; alt: string }[];
  tags: string[];
  keyTakeaways: string[];
  sections: {
    id: string;
    heading: string;
    subheading?: string;
    paragraphs: string[];
    codeSnippet?: { language: string; filename?: string; code: string };
    callout?: { type: 'insight' | 'warning' | 'tip' | 'benchmark'; title: string; content: string };
    image?: { url: string; caption: string; alt: string };
  }[];
  conclusion: {
    heading: string;
    paragraphs: string[];
  };
}

// We will construct 21 blogs, ensuring each has 2000+ words.
// Let's create the comprehensive generator.
console.log('Building 21 in-depth engineering blogs for weblopk...');
