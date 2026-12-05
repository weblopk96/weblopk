import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ALL_PRELOAD_IMAGES, LOADING_IMAGE } from '../data/agencyData';
import { fetchAndPreloadBackendData } from '../lib/preloadedData';
import { sanitizeHttpUrl } from '../lib/firebase';

interface PreloaderScreenProps {
  onComplete: () => void;
}

const RETAINED_DECODED_IMAGES = new Map<string, HTMLImageElement>();

const SITE_RESOURCE_URLS = [
  '/',
  '/services',
  '/work',
  '/about',
  '/contact',
  '/start-project',
  '/policy',
  '/sitemap',
  '/sitemap.xml',
  '/robots.txt',
];

export const PreloaderScreen: React.FC<PreloaderScreenProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(true);
  const [statusText, setStatusText] = useState('Loading site pages & assets');

  useEffect(() => {
    let cancelled = false;
    let totalAssets = ALL_PRELOAD_IMAGES.length + 3; // +1 fonts, +1 site cache warm, +1 backend sync
    let loadedCount = 0;

    const updateTargetProgress = () => {
      if (cancelled) return;
      const pct = Math.min(100, Math.round((loadedCount / totalAssets) * 100));
      setProgress((prev) => Math.max(prev, pct));
    };

    const preloadImage = (src: string) =>
      new Promise<void>((resolve) => {
        const cachedImg = RETAINED_DECODED_IMAGES.get(src);
        if (cachedImg && cachedImg.complete && cachedImg.naturalWidth > 0) {
          loadedCount += 1;
          updateTargetProgress();
          resolve();
          return;
        }

        const img = new Image();
        img.referrerPolicy = 'no-referrer';
        img.decoding = 'sync';
        img.fetchPriority = 'high';

        const finish = () => {
          RETAINED_DECODED_IMAGES.set(src, img);
          loadedCount += 1;
          updateTargetProgress();
          resolve();
        };

        img.onload = () => {
          if (typeof img.decode === 'function') {
            img.decode().catch(() => undefined).finally(finish);
          } else {
            finish();
          }
        };
        img.onerror = finish;
        img.src = src;
      });

    const preloadFonts =
      typeof document !== 'undefined' && document.fonts?.ready
        ? document.fonts.ready.then(() => {
            loadedCount += 1;
            updateTargetProgress();
          })
        : Promise.resolve().then(() => {
            loadedCount += 1;
            updateTargetProgress();
          });

    // Load backend information (projects and custom disciplines, strictly excluding admin credentials)
    const preloadBackend = (async () => {
      try {
        if (!cancelled) {
          setStatusText('Syncing published projects & engineering disciplines...');
        }
        const backendData = await fetchAndPreloadBackendData((msg) => {
          if (!cancelled) setStatusText(msg);
        });

        const projectImages = backendData.projects
          .map((p) => sanitizeHttpUrl(p.imageUrl))
          .filter((url): url is string => Boolean(url));

        // Add project images to the loading asset tally
        if (projectImages.length > 0) {
          totalAssets += projectImages.length;
          await Promise.allSettled(
            projectImages.map(async (url) => {
              await preloadImage(url);
            })
          );
        }
      } catch {
        // Fall back gracefully
      } finally {
        loadedCount += 1;
        updateTargetProgress();
      }
    })();

    // Warm browser CacheStorage + Service Worker cache for all site pages and assets
    const warmBrowserCache = (async () => {
      try {
        if (typeof window !== 'undefined' && 'caches' in window) {
          const cache = await window.caches.open('weblopk-site-v4');
          const urlsToCache = [...ALL_PRELOAD_IMAGES, ...SITE_RESOURCE_URLS];
          await Promise.allSettled(
            urlsToCache.map(async (url) => {
              const hit = await cache.match(url);
              if (!hit) {
                const res = await fetch(url, { credentials: 'same-origin' });
                if (res && res.ok) {
                  await cache.put(url, res);
                }
              }
            })
          );
        }
        if (
          typeof navigator !== 'undefined' &&
          'serviceWorker' in navigator &&
          navigator.serviceWorker.controller
        ) {
          navigator.serviceWorker.controller.postMessage({
            type: 'PRECACHE_URLS',
            urls: [...ALL_PRELOAD_IMAGES, ...SITE_RESOURCE_URLS],
          });
        }
      } catch {
        // Ignore CacheStorage restrictions in sandboxed environments
      } finally {
        loadedCount += 1;
        updateTargetProgress();
      }
    })();

    const minDisplayDelay = new Promise<void>((resolve) => setTimeout(resolve, 280));
    const maxSafetyTimeout = setTimeout(() => {
      if (!cancelled) {
        setProgress(100);
        setTimeout(() => {
          if (!cancelled) {
            setVisible(false);
            onComplete();
          }
        }, 180);
      }
    }, 2400);

    Promise.all([
      Promise.all(ALL_PRELOAD_IMAGES.map(preloadImage)),
      preloadFonts,
      preloadBackend,
      warmBrowserCache,
      minDisplayDelay,
    ]).then(() => {
      clearTimeout(maxSafetyTimeout);
      if (cancelled) return;
      setProgress(100);
      if (!cancelled) {
        setStatusText('Resources loaded');
      }
      setTimeout(() => {
        if (!cancelled) {
          setVisible(false);
          onComplete();
        }
      }, 200);
    });

    return () => {
      cancelled = true;
      clearTimeout(maxSafetyTimeout);
    };
  }, [onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="status"
          aria-live="polite"
          aria-label="Loading weblopk website assets"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 flex flex-col justify-between overflow-hidden bg-slate-950 text-white"
        >
          {/* Fullscreen Background Image */}
          <img
            src={LOADING_IMAGE.src}
            alt={LOADING_IMAGE.alt}
            referrerPolicy="no-referrer"
            loading="eager"
            decoding="sync"
            fetchPriority="high"
            className="absolute inset-0 h-full w-full object-cover"
          />

          {/* Contrast Scrim */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-slate-950/85 via-slate-950/70 to-slate-950/90"
          />

          {/* Top Bar */}
          <div className="relative z-10 mx-auto w-full max-w-[1360px] px-6 pt-8 md:px-10">
            <span className="font-display text-xl font-bold tracking-tight bg-gradient-to-r from-sky-400 via-emerald-300 to-amber-300 bg-clip-text text-transparent">
              weblopk
            </span>
          </div>

          {/* Center Statement */}
          <div className="relative z-10 mx-auto w-full max-w-[1360px] px-6 md:px-10">
            <p className="text-xs font-semibold tracking-wide text-sky-300">
              Global Software House
            </p>
            <h1 className="mt-3 max-w-2xl font-display text-[clamp(2rem,4vw,3.4rem)] font-bold leading-[1.08] tracking-tight text-white">
              Websites, Android Apps, Python Automation, SEO &amp; Godot Games.
            </h1>
          </div>

          {/* Bottom Loading Progress Container */}
          <div className="relative z-10 w-full pb-12">
            <div className="mx-auto w-[80%] space-y-3">
              <div className="flex items-center justify-between text-xs font-medium text-slate-200">
                <span className="truncate pr-3 text-slate-300">{statusText}</span>
                <span className="shrink-0 font-mono font-semibold tabular-nums text-white">
                  {progress}%
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/15 backdrop-blur-sm">
                <motion.div
                  initial={{ width: '0%' }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="h-full rounded-full bg-gradient-to-r from-blue-500 via-emerald-400 via-amber-400 to-rose-500"
                />
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
