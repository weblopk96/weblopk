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

const VALID_ROUTES: PageRoute[] = [
  '/',
  '/services',
  '/work',
  '/about',
  '/contact',
  '/start-project',
  '/policy',
  '/sitemap',
];

function resolveRoute(pathname: string): PageRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  return VALID_ROUTES.includes(clean as PageRoute) ? (clean as PageRoute) : '/';
}

export default function App() {
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [route, setRoute] = useState<PageRoute>(() =>
    typeof window !== 'undefined' ? resolveRoute(window.location.pathname) : '/'
  );
  const [activeDiscipline, setActiveDiscipline] = useState<DisciplineId>('websites');
  const [projectDiscipline, setProjectDiscipline] = useState<DisciplineId | undefined>(undefined);

  useEffect(() => {
    const onPopState = () => {
      setRoute(resolveRoute(window.location.pathname));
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

    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
        <SeoHead route={route} />

        {!preloaderDone && (
          <PreloaderScreen onComplete={() => setPreloaderDone(true)} />
        )}

        <Navbar currentRoute={route} onNavigate={(r) => navigate(r)} />

        <main className="flex-1">
          <PageTransition routeKey={route}>
            {route === '/' && <HomePage onNavigate={navigate} />}
            {route === '/services' && (
              <ServicesPage
                activeDiscipline={activeDiscipline}
                onSelectDiscipline={setActiveDiscipline}
                onNavigate={navigate}
              />
            )}
            {route === '/work' && <WorkPage onNavigate={navigate} />}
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
          </PageTransition>
        </main>

        <Footer onNavigate={navigate} />
      </div>
    </MotionConfig>
  );
}
