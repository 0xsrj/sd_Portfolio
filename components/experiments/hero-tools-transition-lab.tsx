'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import CinemaHeroShowcase from '@/components/hero/cinema-hero-showcase';
import SkillsLogoShowcase from '@/components/skills/skills-logo-showcase';

type TransitionMode = 'soft-focus' | 'depth-lift' | 'signal-sweep';

const modes: { id: TransitionMode; label: string; note: string }[] = [
  { id: 'soft-focus', label: 'Soft focus', note: 'A quiet blur-to-clear handoff.' },
  { id: 'depth-lift', label: 'Depth lift', note: 'A 3D lift and blur resolve as the tools enter view.' },
  { id: 'signal-sweep', label: 'Signal sweep', note: 'A restrained orange light passes the seam.' },
];

const spring = { damping: 26, stiffness: 170, mass: 0.25 };

export default function HeroToolsTransitionLab() {
  const [mode, setMode] = useState<TransitionMode>('depth-lift');
  const toolsRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: toolsRef,
    offset: ['start end', 'start 30%'],
  });
  const easedProgress = useTransform(scrollYProgress, (value) => value);

  const opacity = useTransform(easedProgress, [0, 1], [mode === 'soft-focus' ? 0.55 : 0.76, 1]);
  const y = useTransform(easedProgress, [0, 1], [mode === 'depth-lift' ? 120 : 72, 0]);
  const scale = useTransform(easedProgress, [0, 1], [mode === 'depth-lift' ? 0.9 : 0.975, 1]);
  const rotateX = useTransform(easedProgress, [0, 1], [mode === 'depth-lift' ? 12 : 0, 0]);
  const blur = useTransform(easedProgress, [0, 1], [mode === 'soft-focus' ? 16 : mode === 'depth-lift' ? 11 : 0, 0], {
    clamp: true,
  });
  const filter = useTransform(blur, (value) => `blur(${reduceMotion ? 0 : value}px)`);
  const beamScale = useTransform(easedProgress, [0.05, 0.95], [0, 1]);
  const beamOpacity = useTransform(easedProgress, [0, 0.15, 0.8, 1], [0, 0.9, 0.55, 0]);
  const activeMode = modes.find((item) => item.id === mode) ?? modes[0];

  const transitionStyle = reduceMotion
    ? { opacity: 1, y: 0, scale: 1, rotateX: 0, filter: 'none' }
    : { opacity, y, scale, rotateX, filter };

  return (
    <main className="relative isolate overflow-clip bg-canvas">
      <aside
        aria-label="Transition preview controls"
        className="fixed right-3 top-[100px] z-[60] w-[min(21rem,calc(100vw-24px))] rounded-2xl border border-border-specular/70 bg-surface/90 p-2.5 shadow-titanium-card backdrop-blur-2xl sm:right-6 sm:top-[104px]"
      >
        <div className="mb-2 flex items-center justify-between gap-3 px-1">
          <p className="text-[10px] font-mono uppercase tracking-[0.15em] text-text-muted">
            Scroll transition study
          </p>
          <Link
            href="/"
            className="rounded-md px-2 py-1 text-[11px] font-medium text-text-secondary transition-colors hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-action"
          >
            Exit preview
          </Link>
        </div>
        <div className="grid grid-cols-3 gap-1 rounded-xl bg-surface-sunken p-1" role="group" aria-label="Choose a transition concept">
          {modes.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={mode === item.id}
              onClick={() => setMode(item.id)}
              className={`min-h-9 rounded-lg px-2 text-[11px] font-semibold transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-action disabled:cursor-not-allowed disabled:opacity-50 ${
                mode === item.id
                  ? 'bg-orange-action text-white shadow-ember-glow'
                  : 'text-text-secondary hover:bg-surface hover:text-text-primary'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <p className="px-1 pt-2 text-[11px] text-text-secondary" aria-live="polite">
          {activeMode.note}
        </p>
      </aside>

      <CinemaHeroShowcase />

      <div
        ref={toolsRef}
        className="relative z-20 [perspective:1200px]"
        data-transition-mode={mode}
      >
        <motion.div
          style={{
            ...transitionStyle,
            transformPerspective: 1200,
            transformOrigin: 'center top',
            willChange: reduceMotion ? 'auto' : 'transform, opacity, filter',
          }}
          transition={spring}
          className="relative"
        >
          {mode === 'signal-sweep' && !reduceMotion && (
            <motion.div
              aria-hidden="true"
              style={{ scaleX: beamScale, opacity: beamOpacity }}
              className="pointer-events-none absolute inset-x-0 top-0 z-30 h-px origin-left bg-gradient-to-r from-transparent via-orange-action to-transparent shadow-[0_0_24px_3px_var(--accent-orange)]"
            />
          )}
          <SkillsLogoShowcase />
        </motion.div>
      </div>

      <div className="pointer-events-none fixed bottom-5 left-1/2 z-[60] -translate-x-1/2 rounded-full border border-border-subtle bg-surface/85 px-4 py-2 text-center text-[10px] font-mono uppercase tracking-[0.12em] text-text-muted shadow-lg backdrop-blur-xl sm:text-[11px]">
        Preview only · scroll through the hero into the tools marquee
      </div>
    </main>
  );
}
