import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';

export const EASE_SMOOTH = [0.22, 1, 0.36, 1] as const;

export const SCROLL_VIEWPORT = {
  once: true,
  amount: 0.08,
} as const;

const PreviewMotionContext = createContext(false);

export const InstantMotionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <PreviewMotionContext.Provider value={true}>{children}</PreviewMotionContext.Provider>
);

interface FadeSlideInProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  y?: number;
  immediate?: boolean;
}

export const FadeSlideIn: React.FC<FadeSlideInProps> = ({
  children,
  className,
  delay = 0,
  duration = 0.68,
  y = 16,
  immediate = false,
}) => {
  const prefersReduced = useReducedMotion();
  const isInstantPreview = useContext(PreviewMotionContext);

  if (prefersReduced || isInstantPreview) {
    return <div className={className}>{children}</div>;
  }

  if (immediate) {
    return (
      <motion.div
        className={className}
        initial={{ opacity: 0, y }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration, delay, ease: EASE_SMOOTH }}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={SCROLL_VIEWPORT}
      transition={{ duration, delay, ease: EASE_SMOOTH }}
    >
      {children}
    </motion.div>
  );
};

interface RevealItemProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  immediate?: boolean;
}

export const RevealItem: React.FC<RevealItemProps> = ({
  children,
  className,
  delay = 0,
  duration = 0.72,
  immediate = false,
}) => {
  const prefersReduced = useReducedMotion();
  const isInstantPreview = useContext(PreviewMotionContext);

  if (prefersReduced || isInstantPreview) {
    return <div className={className}>{children}</div>;
  }

  if (immediate) {
    return (
      <motion.div
        className={className}
        initial={{ opacity: 0, y: 14, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration, delay, ease: EASE_SMOOTH }}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 14, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={SCROLL_VIEWPORT}
      transition={{ duration, delay, ease: EASE_SMOOTH }}
    >
      {children}
    </motion.div>
  );
};

function useCanUseParallax(): boolean {
  const prefersReduced = useReducedMotion();
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (prefersReduced) {
      setEnabled(false);
      return;
    }
    const mq = window.matchMedia('(min-width: 768px) and (hover: hover)');
    const update = () => setEnabled(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [prefersReduced]);

  return enabled;
}

interface ParallaxLayerProps {
  children: React.ReactNode;
  className?: string;
  range?: number;
}

export const ParallaxLayer: React.FC<ParallaxLayerProps> = ({
  children,
  className = '',
  range = 16,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const isInstantPreview = useContext(PreviewMotionContext);
  const canParallax = useCanUseParallax() && !isInstantPreview;
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-range, range]);

  return (
    <div ref={ref} className={`h-full w-full overflow-hidden ${className}`}>
      {canParallax ? (
        <motion.div style={{ y }} className="h-full w-full scale-[1.07] will-change-transform">
          {children}
        </motion.div>
      ) : (
        <div className="h-full w-full">{children}</div>
      )}
    </div>
  );
};
