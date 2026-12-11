import React, { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { UI_TRANSLATIONS } from '../i18n/translations.ts';
import type { Language } from '../types.ts';
import { EASE_SMOOTH } from './MotionPrimitives.tsx';
import { SmartImage } from './SmartImage.tsx';

export interface LightboxItem {
  url: string;
  title?: string;
  subtitle?: string;
}

interface LightboxProps {
  lang: Language;
  items: LightboxItem[];
  currentIndex: number | null;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}

export const Lightbox: React.FC<LightboxProps> = ({
  lang,
  items,
  currentIndex,
  onClose,
  onNavigate,
}) => {
  const isOpen = currentIndex !== null && currentIndex >= 0 && currentIndex < items.length;
  const t = UI_TRANSLATIONS[lang].lightbox;

  useEffect(() => {
    if (!isOpen || currentIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft' && items.length > 1) {
        onNavigate((currentIndex - 1 + items.length) % items.length);
      } else if (e.key === 'ArrowRight' && items.length > 1) {
        onNavigate((currentIndex + 1) % items.length);
      }
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, currentIndex, items.length, onClose, onNavigate]);

  const current = isOpen && currentIndex !== null ? items[currentIndex] : null;
  const hasMultiple = items.length > 1;

  return (
    <AnimatePresence>
      {isOpen && currentIndex !== null && current && (
        <motion.div
          key="lightbox-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24, ease: EASE_SMOOTH }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={current.title || t.close}
          onClick={onClose}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="btn-interactive absolute top-4 right-4 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <X className="h-5 w-5" />
          </button>

          {hasMultiple && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onNavigate((currentIndex - 1 + items.length) % items.length);
              }}
              aria-label={t.prev}
              className="btn-interactive absolute left-3 sm:left-6 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          )}

          <motion.div
            key={current.url}
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.26, ease: EASE_SMOOTH }}
            className="relative flex max-h-[88vh] w-full max-w-5xl flex-col items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <SmartImage
              src={current.url}
              alt={current.title || "Ruspee's Ain Allah"}
              referrerPolicy="no-referrer"
              className="max-h-[76vh] w-auto max-w-full rounded-xl object-contain shadow-2xl"
            />
            {(current.title || current.subtitle || hasMultiple) && (
              <div className="mt-4 flex w-full items-center justify-between gap-4 px-2 text-sm text-white/90">
                <div className="min-w-0">
                  {current.title && <p className="font-medium truncate">{current.title}</p>}
                  {current.subtitle && <p className="text-xs text-white/65 truncate">{current.subtitle}</p>}
                </div>
                {hasMultiple && (
                  <span className="font-mono-tabular text-xs text-white/70 shrink-0">
                    {currentIndex + 1} / {items.length}
                  </span>
                )}
              </div>
            )}
          </motion.div>

          {hasMultiple && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onNavigate((currentIndex + 1) % items.length);
              }}
              aria-label={t.next}
              className="btn-interactive absolute right-3 sm:right-6 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
