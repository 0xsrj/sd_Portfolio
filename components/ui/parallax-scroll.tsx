"use client";

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

interface ParallaxScrollProps {
  children?: React.ReactNode;
  className?: string;
}

export default function ParallaxHeroSection({ children, className = '' }: ParallaxScrollProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    gsap.registerPlugin(ScrollTrigger);

    const container = containerRef.current;
    if (!container) return;

    const ctx = gsap.context(() => {
      // 1. Scrubbed Multi-Layer Timeline
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: container,
          start: 'top top',
          end: 'bottom top',
          scrub: 1.2,
        },
      });

      // Layer 1: Deep Background Elements (Slowest drift)
      tl.to(
        container.querySelectorAll('[data-parallax-depth="1"]'),
        { yPercent: 45, ease: 'none' },
        0
      );

      // Layer 2: Ambient Floating Orbs & Light Embers (Medium drift)
      tl.to(
        container.querySelectorAll('[data-parallax-depth="2"]'),
        { yPercent: 35, scale: 0.95, opacity: 0.35, ease: 'none' },
        0
      );

      // Layer 3: Main Identity Typography & Headline (Dynamic perspective shift)
      tl.to(
        container.querySelectorAll('[data-parallax-depth="3"]'),
        { yPercent: 20, ease: 'none' },
        0
      );

      // Layer 4: Foreground Glass Cards & Floating Pills (Fastest drift to create dramatic depth)
      tl.to(
        container.querySelectorAll('[data-parallax-depth="4"]'),
        { yPercent: -15, ease: 'none' },
        0
      );
    }, container);

    return () => {
      ctx.revert();
    };
  }, []);

  return (
    <div ref={containerRef} className={`relative overflow-hidden ${className}`}>
      {/* Layer 1: Atmospheric Background Grid & Coordinate Markers */}
      <div
        data-parallax-depth="1"
        className="pointer-events-none absolute inset-0 -top-20 h-[120%] opacity-40 select-none will-change-transform"
      >
        <div
          className="h-full w-full"
          style={{
            backgroundImage: `radial-gradient(var(--border-subtle) 1px, transparent 1px)`,
            backgroundSize: '36px 36px',
          }}
        />
        <div className="absolute top-12 left-8 font-mono text-[10px] text-text-muted tracking-widest uppercase">
          SYS.LOC // 20.2961° N, 85.8245° E • BHUBANESWAR
        </div>
        <div className="absolute top-12 right-8 font-mono text-[10px] text-text-muted tracking-widest uppercase">
          PERF // 100% CORE WEB VITALS • SSR/ISR
        </div>
      </div>

      {/* Layer 2: Radiant Orange Ember Light Orbs */}
      <div
        data-parallax-depth="2"
        className="pointer-events-none absolute inset-0 flex items-center justify-center will-change-transform"
      >
        <div className="h-[480px] w-[750px] rounded-full bg-orange-ember blur-[140px] opacity-25" />
        <div className="absolute -right-24 top-1/4 h-[350px] w-[350px] rounded-full bg-surface-elevated blur-[120px] opacity-40" />
      </div>

      {/* Layer 3 & 4: Content Container */}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
}
