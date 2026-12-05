/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { MotionConfig } from 'motion/react';
import { CaseStudy, DisciplineId, PageRoute } from './data/agencyData';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { PageTransition } from './components/PageTransition';
import { CaseStudyDrawer } from './components/CaseStudyDrawer';
import { HomePage } from './pages/HomePage';
import { ServicesPage } from './pages/ServicesPage';
import { WorkPage } from './pages/WorkPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';

const VALID_ROUTES: PageRoute[] = ['/', '/services', '/work', '/about', '/contact'];

function resolveRoute(pathname: string): PageRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  return VALID_ROUTES.includes(clean as PageRoute) ? (clean as PageRoute) : '/';
}

export default function App() {
  const [route, setRoute] = useState<PageRoute>(() =>
    typeof window !== 'undefined' ? resolveRoute(window.location.pathname) : '/'
  );
  const [activeDiscipline, setActiveDiscipline] = useState<DisciplineId>('websites');
  const [workFilter, setWorkFilter] = useState<DisciplineId | 'all'>('all');
  const [contactDiscipline, setContactDiscipline] = useState<DisciplineId | undefined>(undefined);
  const [selectedStudy, setSelectedStudy] = useState<CaseStudy | null>(null);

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
      } else if (nextRoute === '/work') {
        setWorkFilter(discipline);
      } else if (nextRoute === '/contact') {
        setContactDiscipline(discipline);
      }
    } else if (nextRoute === '/work') {
      setWorkFilter('all');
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
        <Navbar currentRoute={route} onNavigate={(r) => navigate(r)} />

        <main className="flex-1">
          <PageTransition routeKey={route}>
            {route === '/' && (
              <HomePage onNavigate={navigate} onSelectStudy={setSelectedStudy} />
            )}
            {route === '/services' && (
              <ServicesPage
                activeDiscipline={activeDiscipline}
                onSelectDiscipline={setActiveDiscipline}
                onNavigate={navigate}
              />
            )}
            {route === '/work' && (
              <WorkPage
                key={workFilter}
                initialFilter={workFilter}
                onSelectStudy={setSelectedStudy}
                onNavigate={navigate}
              />
            )}
            {route === '/about' && <AboutPage onNavigate={(r) => navigate(r)} />}
            {route === '/contact' && (
              <ContactPage preselectedDiscipline={contactDiscipline} />
            )}
          </PageTransition>
        </main>

        <Footer onNavigate={navigate} />

        <CaseStudyDrawer
          study={selectedStudy}
          onClose={() => setSelectedStudy(null)}
          onStartSimilar={(discipline) => navigate('/contact', discipline)}
        />
      </div>
    </MotionConfig>
  );
}
