import React, { useEffect } from 'react';
import { Check, AlertTriangle, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { LiquidButton } from './LiquidButton';

export interface SubmissionModalState {
  open: boolean;
  type: 'success' | 'error';
  title: string;
  message: string;
  details?: { label: string; value: string }[];
}

interface SubmissionModalProps {
  modal: SubmissionModalState | null;
  onClose: () => void;
}

export const SubmissionModal: React.FC<SubmissionModalProps> = ({ modal, onClose }) => {
  useEffect(() => {
    if (!modal?.open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [modal?.open, onClose]);

  const isSuccess = modal?.type === 'success';

  return (
    <AnimatePresence>
      {modal?.open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="submission-modal-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs cursor-pointer"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-lg overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl"
          >
            <div
              className={`h-1.5 w-full ${
                isSuccess
                  ? 'bg-gradient-to-r from-emerald-500 via-teal-500 to-blue-600'
                  : 'bg-gradient-to-r from-rose-600 via-red-500 to-orange-500'
              }`}
            />

            <div className="p-6 md:p-8">
              <div className="flex items-start justify-between gap-4">
                <div
                  className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                    isSuccess ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
                  }`}
                >
                  {isSuccess ? <Check size={20} /> : <AlertTriangle size={20} />}
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close popup"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition-colors hover:bg-slate-900 hover:text-white cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <h2
                id="submission-modal-title"
                className="mt-5 font-display text-2xl font-bold tracking-tight text-[#0F172A]"
              >
                {modal.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{modal.message}</p>

              {modal.details && modal.details.length > 0 && (
                <div className="mt-6 rounded-lg border border-slate-200 bg-[#F8FAFC] p-4 space-y-2.5 text-xs">
                  {modal.details.map((item) => (
                    <div key={item.label} className="flex justify-between gap-4">
                      <span className="text-slate-500 shrink-0">{item.label}</span>
                      <span className="font-semibold text-[#0F172A] text-right">
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-7 flex justify-end">
                <LiquidButton
                  variant={isSuccess ? 'solid' : 'dark'}
                  showArrow={false}
                  onClick={onClose}
                >
                  {isSuccess ? 'Done' : 'Review & Fix'}
                </LiquidButton>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
