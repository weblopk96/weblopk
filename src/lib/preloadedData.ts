import {
  collection,
  getDocs,
  limit,
  orderBy,
  query,
} from 'firebase/firestore';
import { db, sanitizeHttpUrl } from './firebase';
import { CustomDiscipline, PublishedProject } from '../data/agencyData';

let cachedProjects: PublishedProject[] = [];
let cachedDisciplines: CustomDiscipline[] = [];
let hasLoadedBackend = false;
let ongoingBackendPromise: Promise<{
  projects: PublishedProject[];
  disciplines: CustomDiscipline[];
}> | null = null;

// Keep decoded HTMLImageElement references alive in memory to eliminate render lag
const PRELOADED_IMAGE_ELEMENTS = new Map<string, HTMLImageElement>();

export function getCachedProjects(): PublishedProject[] {
  return cachedProjects;
}

export function setCachedProjects(projects: PublishedProject[]): void {
  cachedProjects = projects;
}

export function getCachedDisciplines(): CustomDiscipline[] {
  return cachedDisciplines;
}

export function setCachedDisciplines(disciplines: CustomDiscipline[]): void {
  cachedDisciplines = disciplines;
}

export function getCachedProjectById(id: string): PublishedProject | undefined {
  return cachedProjects.find((p) => p.id === id);
}

export function hasPreloadedBackendData(): boolean {
  return hasLoadedBackend;
}

export function preloadSingleImage(src: string): Promise<void> {
  return new Promise<void>((resolve) => {
    const cleanUrl = sanitizeHttpUrl(src);
    if (!cleanUrl) {
      resolve();
      return;
    }

    const existing = PRELOADED_IMAGE_ELEMENTS.get(cleanUrl);
    if (existing && existing.complete && existing.naturalWidth > 0) {
      resolve();
      return;
    }

    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.decoding = 'async';
    img.fetchPriority = 'high';

    const done = () => {
      PRELOADED_IMAGE_ELEMENTS.set(cleanUrl, img);
      resolve();
    };

    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().catch(() => undefined).finally(done);
      } else {
        done();
      }
    };
    img.onerror = done;
    img.src = cleanUrl;
  });
}

/**
 * Preloads all public backend data (projects and custom engineering disciplines)
 * into memory and caches all project cover images during website startup.
 * Specifically excludes admin credentials to maintain privacy and security.
 */
export async function fetchAndPreloadBackendData(
  onProgressStep?: (message: string) => void
): Promise<{
  projects: PublishedProject[];
  disciplines: CustomDiscipline[];
}> {
  if (hasLoadedBackend) {
    return { projects: cachedProjects, disciplines: cachedDisciplines };
  }

  if (ongoingBackendPromise) {
    return ongoingBackendPromise;
  }

  ongoingBackendPromise = (async () => {
    try {
      if (onProgressStep) {
        onProgressStep('Syncing studio launches & disciplines...');
      }

      const projectsQuery = query(
        collection(db, 'projects'),
        orderBy('createdAt', 'desc'),
        limit(50)
      );
      const disciplinesQuery = query(
        collection(db, 'disciplines'),
        orderBy('createdAt', 'asc'),
        limit(50)
      );

      const [projSnap, discSnap] = await Promise.all([
        getDocs(projectsQuery).catch(() => null),
        getDocs(disciplinesQuery).catch(() => null),
      ]);

      const loadedProjects: PublishedProject[] = projSnap
        ? projSnap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<PublishedProject, 'id'>),
          }))
        : [];

      const loadedDisciplines: CustomDiscipline[] = discSnap
        ? discSnap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<CustomDiscipline, 'id'>),
          }))
        : [];

      cachedProjects = loadedProjects;
      cachedDisciplines = loadedDisciplines;
      hasLoadedBackend = true;

      // Extract and preload all project cover images
      if (loadedProjects.length > 0) {
        if (onProgressStep) {
          onProgressStep(`Caching ${loadedProjects.length} project previews...`);
        }
        const imageUrls = loadedProjects
          .map((p) => sanitizeHttpUrl(p.imageUrl))
          .filter((url): url is string => Boolean(url));

        await Promise.allSettled(imageUrls.map((url) => preloadSingleImage(url)));
      }

      return { projects: loadedProjects, disciplines: loadedDisciplines };
    } catch {
      // Return gracefully even if network is restricted during startup
      return { projects: cachedProjects, disciplines: cachedDisciplines };
    } finally {
      ongoingBackendPromise = null;
    }
  })();

  return ongoingBackendPromise;
}
