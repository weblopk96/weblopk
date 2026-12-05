/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { MotionConfig } from 'motion/react';
import { DisciplineId, PageRoute } from './data/agencyData';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { PageTransition } from './components/PageTransition';
import { PreloaderScreen } from './components/PreloaderScreen';
import { SeoHead } from './components/SeoHead';
import { HomePage } from './pages/HomePage';
import { ServicesPage } from './pages/ServicesPage';
import { WorkPage } from './pages/WorkPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { StartProjectPage } from './pages/StartProjectPage';
import { PolicyPage } from './pages/PolicyPage';
import { SitemapPage } from './pages/SitemapPage';
import { AdminPage } from './pages/AdminPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { ErrorBoundary } from './components/ErrorBoundary';

const VALID_ROUTES: PageRoute[] = [
  '/',
  '/services',
  '/work',
  '/about',
  '/contact',
  '/start-project',
  '/policy',
  '/sitemap',
  '/admin',
];

function resolvePathState(pathname: string): {
  route: PageRoute;
  projectId: string | null;
} {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean.startsWith('/work/')) {
    const rawId = clean.slice('/work/'.length);
    try {
      const decoded = decodeURIComponent(rawId);
      if (/^[a-zA-Z0-9_\-]{1,128}$/.test(decoded)) {
        return { route: '/work', projectId: decoded };
      }
    } catch {
      // Ignore malformed URI components and fall back to /work
    }
    return { route: '/work', projectId: null };
  }
  return {
    route: VALID_ROUTES.includes(clean as PageRoute) ? (clean as PageRoute) : '/',
    projectId: null,
  };
}

export default function App() {
  const [preloaderDone, setPreloaderDone] = useState(false);
  const initial =
    typeof window !== 'undefined'
      ? resolvePathState(window.location.pathname)
      : { route: '/' as PageRoute, projectId: null };
  const [route, setRoute] = useState<PageRoute>(initial.route);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(initial.projectId);
  const [activeDiscipline, setActiveDiscipline] = useState<DisciplineId>('websites');
  const [projectDiscipline, setProjectDiscipline] = useState<DisciplineId | undefined>(undefined);

  useEffect(() => {
    const onPopState = () => {
      const next = resolvePathState(window.location.pathname);
      setRoute(next.route);
      setSelectedProjectId(next.projectId);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextRoute: PageRoute, discipline?: DisciplineId) => {
    if (discipline) {
      if (nextRoute === '/services') {
        setActiveDiscipline(discipline);
      } else if (nextRoute === '/start-project') {
        setProjectDiscipline(discipline);
      }
    }

    if (typeof window !== 'undefined' && window.location.pathname !== nextRoute) {
      window.history.pushState({}, '', nextRoute);
    }

    setSelectedProjectId(null);
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openProject = useCallback((projectId: string) => {
    const nextPath = `/work/${encodeURIComponent(projectId)}`;
    if (typeof window !== 'undefined' && window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setRoute('/work');
    setSelectedProjectId(projectId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const transitionKey = selectedProjectId ? `/work/${selectedProjectId}` : route;

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
        <SeoHead route={route} />

        {!preloaderDone && (
          <PreloaderScreen onComplete={() => setPreloaderDone(true)} />
        )}

        <Navbar currentRoute={route} onNavigate={(r) => navigate(r)} />

        <main className="flex-1">
          <ErrorBoundary>
            <PageTransition routeKey={transitionKey}>
              {route === '/' && (
                <HomePage onNavigate={navigate} onOpenProject={openProject} />
              )}
              {route === '/services' && (
                <ServicesPage
                  activeDiscipline={activeDiscipline}
                  onSelectDiscipline={setActiveDiscipline}
                  onNavigate={navigate}
                />
              )}
              {route === '/work' &&
                (selectedProjectId ? (
                  <ProjectDetailPage
                    projectId={selectedProjectId}
                    onBack={() => navigate('/work')}
                    onNavigate={navigate}
                  />
                ) : (
                  <WorkPage onNavigate={navigate} onOpenProject={openProject} />
                ))}
              {route === '/about' && <AboutPage onNavigate={(r) => navigate(r)} />}
              {route === '/contact' && <ContactPage onNavigate={(r) => navigate(r)} />}
              {route === '/start-project' && (
                <StartProjectPage
                  preselectedDiscipline={projectDiscipline}
                  onNavigate={(r) => navigate(r)}
                />
              )}
              {route === '/policy' && <PolicyPage onNavigate={(r) => navigate(r)} />}
              {route === '/sitemap' && <SitemapPage onNavigate={navigate} />}
              {route === '/admin' && <AdminPage onNavigate={navigate} />}
            </PageTransition>
          </ErrorBoundary>
        </main>

        <Footer onNavigate={navigate} />
      </div>
    </MotionConfig>
  );
}
