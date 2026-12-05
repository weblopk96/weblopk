import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { CaseStudy, DISCIPLINE_COLORS, DisciplineId } from '../data/agencyData';
import { ResilientImage } from './ResilientImage';
import { CaseStudyDiagram } from './CaseStudyDiagram';
import { LiquidButton } from './LiquidButton';

interface CaseStudyDrawerProps {
  study: CaseStudy | null;
  onClose: () => void;
  onStartSimilar: (discipline: DisciplineId) => void;
}

export const CaseStudyDrawer: React.FC<CaseStudyDrawerProps> = ({
  study,
  onClose,
  onStartSimilar,
}) => {
  useEffect(() => {
    if (!study) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [study, onClose]);

  const palette = study ? DISCIPLINE_COLORS[study.discipline] : DISCIPLINE_COLORS.websites;

  return (
    <AnimatePresence>
      {study && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-drawer-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-[2px] cursor-pointer"
          />

          {/* Drawer panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex h-full w-full max-w-2xl flex-col overflow-y-auto bg-white text-[#0F172A] border-l border-slate-200"
          >
            <div className={`h-1.5 w-full shrink-0 bg-gradient-to-r ${palette.gradientBarClass}`} />
            <div className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white/95 backdrop-blur-md px-6 py-4 md:px-8">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className={`font-semibold ${palette.textClass}`}>{study.disciplineLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{study.region}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{study.year}</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close case study"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-300 text-[#0F172A] transition-colors hover:bg-[#0F172A] hover:text-white cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 md:p-8 space-y-8">
              <div>
                <p className="text-xs font-medium text-slate-500">{study.client}</p>
                <h2
                  id="case-study-drawer-title"
                  className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F172A]"
                >
                  {study.title}
                </h2>
              </div>

              <div className="aspect-[4/3] w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-900">
                {study.image ? (
                  <ResilientImage
                    src={study.image}
                    alt={study.imageAlt || study.title}
                    fallbackLabel={study.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <CaseStudyDiagram type={study.diagramType || 'seo'} />
                )}
              </div>

              {/* Outcome Metric Highlight */}
              <div className={`rounded-lg border ${palette.borderClass} ${palette.bgSoftClass} p-6 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between`}>
                <span className={`font-display text-4xl font-bold tracking-tight tabular-nums ${palette.textClass}`}>
                  {study.metric}
                </span>
                <span className="text-sm text-slate-700">{study.metricContext}</span>
              </div>

              <div className="space-y-6 text-sm leading-relaxed text-slate-700">
                <div>
                  <h3 className="font-display text-base font-semibold text-[#0F172A] mb-2">
                    Project Overview
                  </h3>
                  <p>{study.summary}</p>
                </div>

                <div>
                  <h3 className="font-display text-base font-semibold text-[#0F172A] mb-2">
                    Engineering Challenge
                  </h3>
                  <p>{study.challenge}</p>
                </div>

                <div>
                  <h3 className="font-display text-base font-semibold text-[#0F172A] mb-2">
                    Delivered Architecture
                  </h3>
                  <p>{study.solution}</p>
                </div>

                <div>
                  <h3 className="font-display text-base font-semibold text-[#0F172A] mb-2">
                    Technology Stack
                  </h3>
                  <p className="font-mono text-xs text-slate-600">
                    {study.stack.join(' · ')}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <p className="text-xs text-slate-500">
                  Need similar engineering for your organization?
                </p>
                <LiquidButton
                  variant="dark"
                  onClick={() => {
                    onClose();
                    onStartSimilar(study.discipline);
                  }}
                >
                  Request Similar Build
                </LiquidButton>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
