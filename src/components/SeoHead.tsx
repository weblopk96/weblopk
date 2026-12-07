import React, { useEffect } from 'react';
import { PAGE_HERO_IMAGES, PageRoute } from '../data/agencyData';

interface SeoHeadProps {
  route: PageRoute;
}

interface RouteMeta {
  title: string;
  description: string;
  breadcrumbName: string;
}

const ROUTE_META: Record<PageRoute, RouteMeta> = {
  '/': {
    title: 'weblopk — Websites, Android Apps, SEO & Godot Games',
    description:
      'weblopk is a global software house building custom websites, Android apps, Python automation tools, technical SEO, and Godot games worldwide.',
    breadcrumbName: 'Home',
  },
  '/services': {
    title: 'Services — Websites, Android, Python, SEO & Godot | weblopk',
    description:
      'Explore weblopk engineering capabilities across custom websites, native Android apps, Python automation pipelines, technical SEO, and Godot game development.',
    breadcrumbName: 'Services',
  },
  '/work': {
    title: 'Work — Global Engineering Archive | weblopk',
    description:
      'View the weblopk work archive and start a project or message a developer directly for web, Android, Python, SEO, or Godot builds.',
    breadcrumbName: 'Work',
  },
  '/blog': {
    title: 'Engineering Journal & Technical Literature — 2000+ Word Deep Dives | weblopk',
    description:
      'Read in-depth software engineering publications, system architecture blueprints, and production postmortems across websites, Android, Python automation, SEO, and Godot games.',
    breadcrumbName: 'Blog',
  },
  '/chat': {
    title: 'Live Architecture Chat — Direct Developer Consultation | weblopk',
    description:
      'Chat live with a senior weblopk software engineer. Discuss architecture specifications, share reference links, and upload images.',
    breadcrumbName: 'Live Chat',
  },
  '/about': {
    title: 'About weblopk — Worldwide Engineering Studio & Delivery',
    description:
      'Learn how weblopk delivers software across North America, Europe, MENA, and Asia-Pacific with direct senior engineering collaboration.',
    breadcrumbName: 'About',
  },
  '/contact': {
    title: 'Contact a Developer — Direct Engineering Desk | weblopk',
    description:
      'Reach out directly to a weblopk developer for technical questions, architecture advice, or quick inquiries across any timezone.',
    breadcrumbName: 'Contact',
  },
  '/start-project': {
    title: 'Start a Project — Submit Your Software Brief | weblopk',
    description:
      'Submit your full project scope for websites, Android apps, Python automation tools, technical SEO, or Godot games to weblopk.',
    breadcrumbName: 'Start a Project',
  },
  '/policy': {
    title: 'Website Policies — Privacy, Terms & Security | weblopk',
    description:
      'Read weblopk privacy policy, client intellectual property terms, browser caching notice, and security disclosure policy.',
    breadcrumbName: 'Website Policies',
  },
  '/sitemap': {
    title: 'Sitemap Mind Map — Full Website Navigation Tree | weblopk',
    description:
      'Explore the complete weblopk website hierarchy as an interactive mind map covering services, work, about, contact, project intake, and policies.',
    breadcrumbName: 'Sitemap',
  },
  '/admin': {
    title: 'Admin Console | weblopk',
    description: 'Studio administration console for managing published portfolio projects.',
    breadcrumbName: 'Admin',
  },
};

function upsertMeta(attrName: 'name' | 'property', attrValue: string, content: string) {
  let tag = document.head.querySelector(`meta[${attrName}="${attrValue}"]`) as HTMLMetaElement | null;
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

export const SeoHead: React.FC<SeoHeadProps> = ({ route }) => {
  useEffect(() => {
    const meta = ROUTE_META[route] || ROUTE_META['/'];
    const origin = window.location.origin;
    const canonicalUrl = `${origin}${route === '/' ? '/' : route}`;
    const routeHero = PAGE_HERO_IMAGES[route] || PAGE_HERO_IMAGES['/'];
    const imageUrl = `${origin}${routeHero.src}`;

    document.title = meta.title;

    upsertMeta(
      'name',
      'robots',
      route === '/admin'
        ? 'noindex, nofollow'
        : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
    );
    upsertMeta('name', 'description', meta.description);
    upsertMeta('property', 'og:title', meta.title);
    upsertMeta('property', 'og:description', meta.description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', imageUrl);
    upsertMeta('property', 'og:image:alt', routeHero.alt);
    upsertMeta('name', 'twitter:title', meta.title);
    upsertMeta('name', 'twitter:description', meta.description);
    upsertMeta('name', 'twitter:image', imageUrl);
    upsertMeta('name', 'twitter:image:alt', routeHero.alt);

    let canonical = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);

    const breadcrumbScriptId = 'weblopk-breadcrumb-jsonld';
    let script = document.getElementById(breadcrumbScriptId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = breadcrumbScriptId;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }

    const items = [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: `${origin}/`,
      },
    ];
    if (route !== '/') {
      items.push({
        '@type': 'ListItem',
        position: 2,
        name: meta.breadcrumbName,
        item: canonicalUrl,
      });
    }

    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: items,
    });
  }, [route]);

  return null;
};
