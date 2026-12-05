import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PageRoute } from '../data/agencyData';

interface PageTransitionProps {
  routeKey: PageRoute;
  children: React.ReactNode;
}

export const PageTransition: React.FC<PageTransitionProps> = ({ routeKey, children }) => {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={routeKey}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{
          duration: 0.32,
          ease: [0.16, 1, 0.3, 1],
        }}
        className="relative"
      >
        {/* Multi-color transition sweep indicator */}
        <motion.div
          aria-hidden="true"
          initial={{ scaleX: 1, opacity: 1 }}
          animate={{ scaleX: 0, opacity: 0 }}
          transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none fixed top-0 left-0 right-0 z-50 h-[3px] origin-right bg-gradient-to-r from-blue-600 via-emerald-500 via-amber-500 to-rose-500"
        />
        {children}
      </motion.div>
    </AnimatePresence>
  );
};
