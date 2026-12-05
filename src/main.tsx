import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {ALL_PRELOAD_IMAGES, LOADING_IMAGE, PAGE_HERO_IMAGES} from './data/agencyData.ts';
import './index.css';

// Inject early image preload/prefetch hints for immediate browser fetching
if (typeof document !== 'undefined') {
  const head = document.head;
  const highPriority = [LOADING_IMAGE.src, PAGE_HERO_IMAGES['/'].src];

  highPriority.forEach((href) => {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'image';
    link.href = href;
    link.setAttribute('fetchpriority', 'high');
    head.appendChild(link);
  });

  ALL_PRELOAD_IMAGES.filter((href) => !highPriority.includes(href)).forEach((href) => {
    const link = document.createElement('link');
    link.rel = 'prefetch';
    link.as = 'image';
    link.href = href;
    head.appendChild(link);
  });
}

// Register full-site caching Service Worker in production builds
if (import.meta.env.PROD && typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js', {scope: '/'}).catch(() => undefined);
  });
}

createRoot(document.getElementById('root')!).render(<App />);
