# weblopk

Official website for **weblopk** — a global software house delivering custom engineering solutions for clients worldwide.

## Overview

**weblopk** is a multi-page web application built with React, TypeScript, Tailwind CSS, and Motion. It presents the studio's five core engineering practices, worldwide timezone delivery coverage, direct developer contact, and project intake.

### Core Engineering Practices

1. **Websites & Web Applications** — Custom React, Next.js, TypeScript, and Node.js web platforms engineered for fast global delivery.
2. **Android App Development** — Native Kotlin and Jetpack Compose applications with offline-first Room persistence and Play Store deployment.
3. **Python Automation Tools** — Deterministic scripts, Playwright browser pipelines, FastAPI microservices, and ETL workflows.
4. **Technical SEO & Organic Growth** — Crawl diagnostics, Core Web Vitals optimization, international hreflang routing, and Schema.org structured data.
5. **Godot Game Development** — Cross-platform 2D and 3D titles built in Godot 4 with custom GLSL shaders for desktop, Android, and WebGL.

## Key Features

- **Asset Preloader Screen**: Fullscreen loading screen with background photography and an 80%-width bottom progress bar that preloads all page hero images and web fonts before entry.
- **Full-Bleed Page Heroes**: Every page (`/`, `/services`, `/work`, `/about`, `/contact`, `/start-project`, and `/policy`) opens with a dedicated background-image hero section followed by structured content sections.
- **Dedicated Contact & Project Flows**:
  - `/contact` provides a streamlined form to message a developer directly.
  - `/start-project` provides a dedicated project scope builder with discipline, budget, and timeline selectors.
  - Both forms submit via Formspree (`https://formspree.io/f/xoewqvro`) and display interactive popup modals for both confirmations and submission/validation errors.
- **Interactive UI & Liquid Buttons**: Custom SVG wave-fill liquid buttons with cursor-reactive sheen, dual-layer animated navigation links, and smooth page transitions.
- **SEO & Open Graph Metadata**: Dynamic per-route page titles, meta descriptions, canonical links, Open Graph tags, Twitter/X cards, `robots.txt`, `sitemap.xml`, `.well-known/security.txt`, and Schema.org JSON-LD.

## Tech Stack

- **Framework**: React 19 + TypeScript
- **Build Tool**: Vite 8
- **Styling**: Tailwind CSS v4
- **Animations**: Motion (`motion/react`)
- **Icons**: Lucide React

## Getting Started

```bash
# Install dependencies
npm install

# Start development server on port 3000
npm run dev

# Type-check codebase
npm run lint

# Build production bundle
npm run build
```

## Project Structure

```text
├── public/
│   ├── .well-known/
│   │   └── security.txt
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── assets/images/
│   ├── components/
│   │   ├── FluidLink.tsx
│   │   ├── Footer.tsx
│   │   ├── LiquidButton.tsx
│   │   ├── Navbar.tsx
│   │   ├── PageHero.tsx
│   │   ├── PageTransition.tsx
│   │   ├── PreloaderScreen.tsx
│   │   ├── ResilientImage.tsx
│   │   ├── SeoHead.tsx
│   │   └── SubmissionModal.tsx
│   ├── data/
│   │   └── agencyData.ts
│   ├── pages/
│   │   ├── AboutPage.tsx
│   │   ├── ContactPage.tsx
│   │   ├── HomePage.tsx
│   │   ├── PolicyPage.tsx
│   │   ├── ServicesPage.tsx
│   │   ├── StartProjectPage.tsx
│   │   └── WorkPage.tsx
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── package.json
└── vite.config.ts
```

## Contact

- **Email**: `weblopk96@gmail.com`
