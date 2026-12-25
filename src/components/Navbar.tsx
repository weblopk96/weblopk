import React, { useEffect, useRef, useState } from 'react';
import { Menu, MessageSquareCode, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { PageRoute } from '../data/agencyData';
import { LiquidButton } from './LiquidButton';
import { FluidLink } from './FluidLink';

interface NavbarProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
}

const NAV_ITEMS: { label: string; route: PageRoute; icon?: React.ComponentType<{ size?: number; className?: string }> }[] = [
  { label: 'Home', route: '/' },
  { label: 'Services', route: '/services' },
  { label: 'Work', route: '/work' },
  { label: 'Blog', route: '/blog' },
  { label: 'Live Chat', route: '/chat', icon: MessageSquareCode },
  { label: 'About', route: '/about' },
  { label: 'Contact', route: '/contact' },
];

export const Navbar: React.FC<NavbarProps> = ({ currentRoute, onNavigate }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigatedFromMenuRef = useRef(false);

  // Lock background page scroll completely while mobile hamburger menu is open
  useEffect(() => {
    if (!mobileOpen) return;

    const scrollY = window.scrollY;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevHtmlOverscroll = document.documentElement.style.overscrollBehavior;
    const prevBodyOverflow = document.body.style.overflow;
    const prevBodyPosition = document.body.style.position;
    const prevBodyTop = document.body.style.top;
    const prevBodyLeft = document.body.style.left;
    const prevBodyRight = document.body.style.right;
    const prevBodyWidth = document.body.style.width;

    document.documentElement.style.overflow = 'hidden';
    document.documentElement.style.overscrollBehavior = 'none';
    document.body.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollY}px`;
    document.body.style.left = '0';
    document.body.style.right = '0';
    document.body.style.width = '100%';

    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setMobileOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.documentElement.style.overscrollBehavior = prevHtmlOverscroll;
      document.body.style.overflow = prevBodyOverflow;
      document.body.style.position = prevBodyPosition;
      document.body.style.top = prevBodyTop;
      document.body.style.left = prevBodyLeft;
      document.body.style.right = prevBodyRight;
      document.body.style.width = prevBodyWidth;

      if (navigatedFromMenuRef.current) {
        navigatedFromMenuRef.current = false;
        window.scrollTo(0, 0);
      } else {
        window.scrollTo(0, scrollY);
      }
    };
  }, [mobileOpen]);

  const handleNav = (route: PageRoute) => {
    if (mobileOpen) {
      navigatedFromMenuRef.current = true;
      setMobileOpen(false);
    }
    onNavigate(route);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-8 px-6 py-3.5 md:px-10">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleNav('/');
          }}
          className="font-display text-xl font-bold tracking-tight bg-gradient-to-r from-blue-700 via-violet-600 to-rose-600 bg-clip-text text-transparent whitespace-nowrap shrink-0 transition-opacity duration-200 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
        >
          weblopk
        </a>

        {/* Zone 2: Concise single-line nav links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7 text-sm font-medium">
          {NAV_ITEMS.map((item) => {
            const isChat = item.route === '/chat';
            if (isChat) {
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleNav(item.route)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                    currentRoute === '/chat'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'border border-blue-200 bg-blue-50/80 text-blue-700 hover:bg-blue-100'
                  }`}
                >
                  <MessageSquareCode size={14} className={currentRoute === '/chat' ? 'text-white' : 'text-blue-600 animate-pulse'} />
                  <span>{item.label}</span>
                </button>
              );
            }
            return (
              <FluidLink
                key={item.route}
                href={item.route}
                active={currentRoute === item.route}
                onClick={() => handleNav(item.route)}
              >
                {item.label}
              </FluidLink>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary liquid action button -> /start-project */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden md:block">
            <LiquidButton
              variant="dark"
              onClick={() => handleNav('/start-project')}
              className="px-5 py-2.5 text-xs"
            >
              Start a Project
            </LiquidButton>
          </div>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex md:hidden items-center justify-center w-11 h-11 rounded-full border border-slate-300 text-[#0F172A] transition-colors hover:bg-blue-600 hover:border-blue-600 hover:text-white cursor-pointer"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Full-Viewport Mobile Navigation Drawer (scroll-locked background) */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden fixed inset-x-0 top-[73px] bottom-0 z-50 border-t border-slate-200 bg-white px-6 py-6 overflow-y-auto overscroll-contain flex flex-col justify-between"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-3">
              {NAV_ITEMS.map((item) => {
                const isActive = currentRoute === item.route;
                return (
                  <button
                    key={item.route}
                    type="button"
                    onClick={() => handleNav(item.route)}
                    className={`flex items-center justify-between py-2.5 text-left font-display text-2xl font-semibold tracking-tight transition-colors cursor-pointer ${
                      isActive ? 'text-blue-700' : 'text-slate-600 hover:text-[#0F172A]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      {item.route === '/chat' && (
                        <MessageSquareCode size={20} className="text-blue-600" />
                      )}
                      <span>{item.label}</span>
                    </span>
                    <span className="text-xs font-sans font-medium text-slate-400">
                      {isActive ? 'Current' : 'View'}
                    </span>
                  </button>
                );
              })}
            </nav>

            <div className="pt-6 mt-6 border-t border-slate-200 pb-4">
              <LiquidButton
                variant="solid"
                onClick={() => handleNav('/start-project')}
                className="w-full"
              >
                Start a Project
              </LiquidButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
