"use client";

import React, { useEffect, useRef } from 'react';
import { animate, useInView, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { SocialIcon, type SocialPlatform } from '../ui/social-icon';

/*
 * Spec-sheet cards that flank the hero portrait.
 * Composition per side column: ~60% breathing space, ~30% content, ~10% orange accent
 * (live dots and the "+" on metrics). All copy is server-rendered; only the counters
 * and pulses animate on the client.
 */

const BASE = {
  place: 'Bhubaneswar, Odisha, IN',
  coords: '20.2961° N · 85.8245° E',
};

const METRICS = [
  { value: 2.5, decimals: 1, caption: 'Years of experience' },
  { value: 7, decimals: 0, caption: 'Projects' },
  { value: 12, decimals: 0, caption: 'Clients' },
  { value: 2, decimals: 0, caption: 'Startups & MSMEs' },
];

const cardClass =
  'glass-panel rounded-2xl p-5 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08),0_8px_32px_rgba(0,0,0,0.45)]';

function Label({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn('font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-text-muted', className)}>
      {children}
    </p>
  );
}

function LivePulse() {
  return (
    <span aria-hidden className="relative flex h-2 w-2 shrink-0">
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange-action/60 motion-reduce:animate-none" />
      <span className="relative inline-flex h-2 w-2 rounded-full bg-orange-action" />
    </span>
  );
}

/** Rolling counter: the server HTML holds the final value; the client rolls up from 0 once in view. */
function RollingNumber({ value, decimals = 0 }: { value: number; decimals?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const node = ref.current;
    if (!node || !inView || reduceMotion) return;
    const controls = animate(0, value, {
      duration: 1.1,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        node.textContent = latest.toFixed(decimals);
      },
    });
    return () => controls.stop();
  }, [inView, reduceMotion, value, decimals]);

  return (
    <span ref={ref} className="tabular-nums">
      {value.toFixed(decimals)}
    </span>
  );
}

function Leader({ side }: { side: 'left' | 'right' }) {
  return (
    <span
      aria-hidden
      className={cn(
        'pointer-events-none absolute top-16 h-px w-14',
        side === 'left'
          ? '-right-14 bg-gradient-to-r from-white/20 to-transparent'
          : '-left-14 bg-gradient-to-l from-white/20 to-transparent',
      )}
    >
      <span
        className={cn(
          'absolute -top-[2px] h-[5px] w-[5px] rounded-full border border-white/25 bg-canvas',
          side === 'left' ? 'right-0' : 'left-0',
        )}
      />
    </span>
  );
}

const CONNECT_PLATFORMS: { id: SocialPlatform; name: string }[] = [
  { id: 'google', name: 'Google' },
  { id: 'github', name: 'GitHub' },
  { id: 'linkedin', name: 'LinkedIn' },
  { id: 'facebook', name: 'Facebook' },
];

function SocialLinks() {
  return (
    <ul className="grid grid-cols-4 gap-2.5" aria-label="Social platforms">
      {CONNECT_PLATFORMS.map((platform) => (
        <li key={platform.id}>
          <span
            role="img"
            aria-label={platform.name}
            className="flex aspect-[1.25] min-h-12 items-center justify-center rounded-2xl border border-border-subtle bg-surface-elevated/60 transition-colors hover:border-orange-action/40"
          >
            <SocialIcon platform={platform.id} size={28} />
          </span>
        </li>
      ))}
    </ul>
  );
}

const rowClass = 'grid gap-1 border-t border-border-subtle pt-3';

export function SpecSheetLeft({ className }: { className?: string }) {
  return (
    <div className={cn('relative grid gap-3', className)}>
      <article className={cn(cardClass, 'grid gap-4')}>
        <div>
          <Label>Identity</Label>
          <p className="mt-2 text-[1.75rem] font-bold leading-none tracking-[-0.04em] text-text-primary">Suraj Dhal</p>
          <p className="mt-2 text-[13px] leading-relaxed text-text-secondary">
            <span className="mb-1 block text-lg font-semibold tracking-[-0.03em] text-text-primary">Generalist</span>
            Worked as Digital Marketer &amp; AI-Based Tech Builder
          </p>
        </div>

        <div className={rowClass}>
          <Label>Base</Label>
          <p className="font-mono text-xs leading-relaxed text-text-primary">
            {BASE.place}
            <br />
            <span className="text-text-muted">{BASE.coords}</span>
          </p>
        </div>

        <div className={rowClass}>
          <Label>Now</Label>
          <p className="flex items-center gap-2 font-mono text-[11px] leading-snug text-text-primary">
            <LivePulse />
            Building for tech &amp; AI-based systems
          </p>
        </div>
      </article>

      <article className={cn(cardClass, 'grid gap-3 p-4')}>
        <Label>Connect</Label>
        <SocialLinks />
      </article>

      <Leader side="left" />
    </div>
  );
}

export function SpecSheetRight({ className }: { className?: string }) {
  return (
    <div className={cn('relative grid gap-3', className)}>
      <article className={cn(cardClass, 'grid gap-4')}>
        <div className="grid gap-1">
          <Label>Education</Label>
          <p className="text-base font-semibold tracking-[-0.02em] text-text-primary">Utkal University</p>
          <p className="text-[13px] leading-snug text-text-secondary">Student of Business Management (BBA)</p>
        </div>

        <dl className="grid grid-cols-2 gap-x-4 gap-y-4 border-t border-border-subtle pt-4">
          {METRICS.map((metric) => (
            <div key={metric.caption} className="flex flex-col-reverse">
              <dt className="mt-1.5 text-[11px] leading-snug text-text-secondary">{metric.caption}</dt>
              <dd className="font-mono text-[1.85rem] font-semibold leading-none tracking-[-0.04em] text-text-primary">
                <RollingNumber value={metric.value} decimals={metric.decimals} />
                <sup className="ml-px align-[0.7em] text-base text-orange-action">+</sup>
              </dd>
            </div>
          ))}
        </dl>
      </article>

      <article className={cn(cardClass, 'grid gap-3 p-4')}>
        <div className="grid gap-1.5">
          <Label>Work mode</Label>
          <p className="text-[13px] text-text-primary">Freelance-based projects</p>
        </div>
        <div className={rowClass}>
          <Label>Currently</Label>
          <p className="flex items-center gap-2 font-mono text-[11px] leading-snug text-text-primary">
            <LivePulse />
            Exploring problem statements to solve
          </p>
        </div>
      </article>

      <Leader side="right" />
    </div>
  );
}

/** Compact version for screens below xl, where the side columns are too narrow. */
export function SpecSheetStrip({ className }: { className?: string }) {
  return (
    <div className={cn('grid gap-3 sm:grid-cols-2', className)}>
      <article className={cn(cardClass, 'grid content-start gap-3')}>
        <div>
          <Label>Identity</Label>
          <p className="mt-2 text-xl font-bold tracking-[-0.04em] text-text-primary">Suraj Dhal · Generalist</p>
          <p className="mt-1 text-sm text-text-secondary">Worked as Digital Marketer &amp; AI-Based Tech Builder</p>
          <p className="mt-2 font-mono text-[11px] text-text-muted">{BASE.place} · {BASE.coords}</p>
        </div>
        <SocialLinks />
      </article>
      <article className={cn(cardClass, 'grid content-start gap-3')}>
        <div>
          <Label>Education</Label>
          <p className="mt-1 text-sm font-semibold text-text-primary">Utkal University</p>
          <p className="text-xs text-text-secondary">Student of Business Management (BBA)</p>
        </div>
        <ul className="flex flex-wrap gap-2" aria-label="Record">
          {['2.5+ yrs experience', '7+ projects', '12+ clients', '2+ startups & MSMEs', 'Freelance-based projects'].map((item) => (
            <li key={item} className="rounded-full border border-border-subtle px-3 py-1.5 font-mono text-[11px] text-text-secondary">
              {item}
            </li>
          ))}
        </ul>
        <p className="flex items-center gap-2 font-mono text-[11px] text-text-primary">
          <LivePulse />
          Exploring problem statements to solve
        </p>
      </article>
    </div>
  );
}
