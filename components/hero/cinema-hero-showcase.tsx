"use client";

import React, { useRef, useState, useEffect } from 'react';
import Image from 'next/image';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, useScroll } from 'framer-motion';
import { cn } from '@/lib/utils';
import ScrollDepthReveal from '../ui/scroll-depth-reveal';
import { SpecSheetLeft, SpecSheetRight, SpecSheetStrip } from './hero-spec-sheet';
import HeroModel360, { HERO_MODEL_SRC } from './hero-model-360';

// Depth layers behind the portrait, nearest first. The last one is a faint orange rim.
const PORTRAIT_DEPTH = [
  { z: 3, color: '#1C2028' },
  { z: 6, color: '#191C23' },
  { z: 9, color: '#16191F' },
  { z: 12, color: '#13161B' },
  { z: 15, color: '#111317' },
  { z: 18, color: '#0F1114' },
  { z: 21, color: '#0D0F12' },
  { z: 26, color: 'rgba(255, 120, 42, 0.32)', blur: 3 },
];

export default function CinemaHeroShowcase() {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  // 3D Parallax Mouse Physics
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const currentBackdrop = { bg: '#0A0C0F', glow: 'rgba(255, 120, 42, 0.22)' };

  // Studio Key Light Coordinates & Silhouette Shadow Offsets
  const [lightPos, setLightPos] = useState({ x: 500, y: 280 });
  const [shadowPos, setShadowPos] = useState({ sx: -18, sy: 8 });
  const [hasFinePointer, setHasFinePointer] = useState(false);
  const lastMoveRef = useRef<number>(Date.now());

  // Detect fine pointer for studio light cursor
  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
      setHasFinePointer(true);
    }
  }, []);

  // Studio Key Light idle orbit loop (Breathing studio light physics)
  useEffect(() => {
    if (reduceMotion) return;
    let animId: number;
    const loop = () => {
      const now = performance.now();
      const elapsed = Date.now() - lastMoveRef.current;
      const el = containerRef.current;
      if (el && elapsed > 2400) {
        const w = el.clientWidth || 1000;
        const h = el.clientHeight || 700;
        const t = now * 0.00065;
        const targetX = w * (0.5 + 0.28 * Math.cos(t));
        const targetY = h * (0.34 + 0.18 * Math.sin(t * 1.3));

        setLightPos((prev) => ({
          x: prev.x + (targetX - prev.x) * 0.04,
          y: prev.y + (targetY - prev.y) * 0.04,
        }));

        const dx = (targetX - w / 2) / (w / 2);
        const dy = (targetY - h / 2) / (h / 2);
        // Gentle idle sway so the portrait's 3D depth stays visible without a cursor.
        mouseX.set(0.2 * Math.cos(t));
        mouseY.set(0.08 * Math.sin(t * 1.3));
        setShadowPos({
          sx: -dx * 32,
          sy: -dy * 14 + 6,
        });
      }
      animId = requestAnimationFrame(loop);
    };
    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [reduceMotion, mouseX, mouseY]);

  // Smooth dampening springs
  const springConfig = { damping: 26, stiffness: 170, mass: 0.25 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  // Parallax layer depths (Background typography & specular glare only)
  const textTranslateX = useTransform(smoothX, [-0.5, 0.5], [-35, 35]);

  // 3D cutout tilt: the portrait pivots on its base like a standee.
  const portraitTiltY = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);
  const portraitTiltX = useTransform(smoothY, [-0.5, 0.5], [3.5, -3.5]);

  const glareX = useTransform(smoothX, [-0.5, 0.5], ['0%', '100%']);
  const glareY = useTransform(smoothY, [-0.5, 0.5], ['0%', '100%']);

  // Scroll Parallax Physics across viewport (Background layers)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  const scrollProgress = useSpring(scrollYProgress, springConfig);
  const portraitScale = useTransform(scrollProgress, [0, 1], [1, 1.03]);
  const portraitRotateX = useTransform(scrollProgress, [0, 1], [0, 1.25]);
  const portraitBlur = useTransform(scrollProgress, [0, 1], [0, 2]);
  const gridY = useTransform(scrollProgress, [0, 1], [0, -32]);
  const gridOpacity = useTransform(scrollProgress, [0, 1], [0.48, 0.72]);
  const silhouetteY = useTransform(scrollProgress, [0, 1], [0, -58]);
  const silhouetteOpacity = useTransform(scrollProgress, [0, 1], [0.42, 0.18]);
  const bloomScale = useTransform(scrollProgress, [0, 1], [0.82, 1.12]);
  const bloomOpacity = useTransform(scrollProgress, [0, 0.55, 1], [0.16, 0.26, 0.42]);
  const scrollMotion = (value: typeof silhouetteY) => (reduceMotion ? 0 : value);

  // Headline depth scroll: the headline lags the page at 0.75x, so the portrait (z-20)
  // slides in front of it on the way down and it rises back out from behind on the way up.
  const { scrollY } = useScroll();
  const headlineScroll = useSpring(scrollY, springConfig);
  const headlineY = useTransform(headlineScroll, [0, 560], [0, 420], { clamp: true });
  const headlineScale = useTransform(headlineScroll, [0, 560], [1, 0.94], { clamp: true });
  const headlineOpacity = useTransform(headlineScroll, [0, 560], [1, 0.4], { clamp: true });
  const sideY = useTransform(headlineScroll, [0, 560], [0, -36], { clamp: true });
  const portraitFilter = useTransform(portraitBlur, (value) => `blur(${reduceMotion ? 0 : value}px)`);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    lastMoveRef.current = Date.now();
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(x);
    mouseY.set(y);

    const lx = e.clientX - rect.left;
    const ly = e.clientY - rect.top;
    setLightPos({ x: lx, y: ly });

    const dx = x * 2;
    const dy = y * 2;
    setShadowPos({
      sx: -dx * 32,
      sy: -dy * 14 + 6,
    });
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <section
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ backgroundColor: currentBackdrop.bg }}
      className="relative w-full min-h-screen flex flex-col justify-between overflow-hidden border-b border-border-subtle perspective-[1600px] text-[#F4F0E8]"
    >
      {/* 2. CENTER STAGE: Full Viewport Mockup Stage (Edge-to-Edge Far Left to Far Right) */}
      <div
          className="relative flex-1 w-full flex flex-col justify-end items-center overflow-hidden min-h-[720px] pb-0 sm:min-h-[780px] md:min-h-[900px] lg:min-h-[980px]"
      >
        {/* Ambient Studio Key Light Wall Pool following (lightPos.x, lightPos.y) */}
        <div
          className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-300"
          style={{
            background: `radial-gradient(circle min(48vw, 680px) at ${lightPos.x}px ${lightPos.y}px, ${currentBackdrop.glow}, transparent 70%), radial-gradient(120% 80% at 50% 110%, rgba(0,0,0,0.32), transparent 60%)`,
          }}
          aria-hidden
        />

        {/* Contained Dot Matrix Background: the inset leaves the navbar its own breathing room. */}
        <motion.div
          className={cn(
            "pointer-events-none absolute inset-x-4 top-8 bottom-0 z-0 overflow-hidden border-y border-white/[0.08] sm:inset-x-6 lg:inset-x-10",
            "[background-size:14px_14px]",
            "[background-position:7px_7px]",
            "[background-image:radial-gradient(rgba(212,212,212,0.55)_0.85px,transparent_0.85px)]",
            "opacity-60",
            "will-change-transform"
          )}
          style={{
            y: scrollMotion(gridY),
            opacity: reduceMotion ? 0.6 : gridOpacity,
          }}
        />

        {/* Ambient Radial Vignette Mask */}
        <div className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center bg-surface [mask-image:radial-gradient(ellipse_at_center,transparent_25%,black)] dark:bg-[#0A0C0F]" />

        {/* Ambient Electric Orange Ember Glow Ribbon Across 100% of Screen */}
        <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-64 bg-gradient-to-r from-transparent via-orange-action/25 to-transparent blur-3xl z-0" />

        {/* Dynamic Specular Glare reacting to cursor coordinates */}
        <motion.div
          style={{
            background: `radial-gradient(circle 800px at ${glareX} ${glareY}, rgba(255, 255, 255, 0.07), transparent 75%)`,
          }}
          className="pointer-events-none absolute inset-0 z-40 transition-opacity duration-300"
        />

        {/* Ambient Diagonal Window / Gobo Shadows across the full width */}
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden opacity-30 select-none">
          <div
            className="absolute -inset-x-40 -top-60 h-[200%] w-[160%] -rotate-12"
            style={{
              background: `repeating-linear-gradient(
                90deg,
                transparent,
                transparent 160px,
                rgba(0, 0, 0, 0.45) 160px,
                rgba(0, 0, 0, 0.45) 280px
              )`,
            }}
          />
        </div>

        {/* Outer Top Specular Bevel Line */}
        <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-white/30 to-transparent z-40" />

        {/* A. Soft blur lift on page entry, inspired by 21st.dev's Soft Blur In. */}
        <motion.div
          initial={reduceMotion ? false : {
            opacity: 0,
            y: 170,
            scale: 0.985,
            filter: 'blur(14px)',
            rotateX: 5,
          }}
          animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)', rotateX: 0 }}
          transition={reduceMotion ? { duration: 0 } : { duration: 1.35, ease: [0.22, 1, 0.36, 1], delay: 0.08 }}
          style={{ transformPerspective: 1100, transformOrigin: '50% 60%' }}
          className="absolute inset-x-0 top-[4%] z-10 w-full px-4 text-center pointer-events-none sm:top-[5%]"
        >
          <motion.div
            style={{
              x: textTranslateX,
              y: reduceMotion ? 0 : headlineY,
              scale: reduceMotion ? 1 : headlineScale,
              opacity: reduceMotion ? 1 : headlineOpacity,
              transformStyle: 'preserve-3d',
            }}
            className="flex flex-col items-center justify-center"
          >
            <h1
              className="max-w-full text-balance font-sans text-[clamp(2rem,5.8vw,6.5rem)] font-black leading-[0.98] tracking-[-0.055em] text-text-primary/90 drop-shadow-[0_4px_32px_rgba(0,0,0,0.55)] [backface-visibility:hidden]"
            >
              Beyond the blueprint.
            </h1>
            <motion.p
              initial={reduceMotion ? false : { opacity: 0, y: 12, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={reduceMotion ? { duration: 0 } : { duration: 0.75, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="mt-3 max-w-xl text-balance text-sm font-medium text-text-secondary sm:text-base md:text-lg"
            >
              from early sketches to living, breathing digital systems.
            </motion.p>
          </motion.div>
        </motion.div>

        {/* Realistic Studio Wall Silhouette Shadow of Suraj — reacts dynamically to light angle */}
        <div
          className="absolute inset-x-0 bottom-0 flex items-end justify-center pointer-events-none z-10 transition-transform duration-150 ease-out"
          style={{
            transform: `translate3d(${shadowPos.sx}px, ${shadowPos.sy}px, 0)`,
          }}
          aria-hidden
        >
          <motion.div
            className="h-[420px] sm:h-[520px] md:h-[640px] lg:h-[720px] xl:h-[760px] w-auto aspect-[682/1024] blur-[14px] opacity-40 dark:opacity-60 scale-[1.03] origin-bottom"
            style={{
              y: scrollMotion(silhouetteY),
              opacity: reduceMotion ? 0.42 : silhouetteOpacity,
              willChange: reduceMotion ? 'auto' : 'transform, opacity',
              background: 'rgba(0, 0, 0, 0.75)',
              WebkitMaskImage: 'url("/assets/images/suraj-dhal-cutout-cropped.png")',
              WebkitMaskRepeat: 'no-repeat',
              WebkitMaskPosition: 'center bottom',
              WebkitMaskSize: 'contain',
              maskImage: 'url("/assets/images/suraj-dhal-cutout-cropped.png")',
              maskRepeat: 'no-repeat',
              maskPosition: 'center bottom',
              maskSize: 'contain',
            }}
          />
        </div>

        {/* Interactive Studio Key Light Reticle for fine desktop pointer */}
        {hasFinePointer && (
          <div
            className="pointer-events-none absolute z-30 transition-opacity duration-300"
            style={{
              left: `${lightPos.x}px`,
              top: `${lightPos.y}px`,
              transform: 'translate(-50%, -50%)',
            }}
            aria-hidden
          >
            <div className="relative flex items-center justify-center">
              <span className="h-3 w-3 rounded-full bg-white/70 shadow-[0_0_14px_4px_rgba(255,236,208,0.75)] animate-pulse" />
            </div>
          </div>
        )}

        {/* B. Foreground Hero Subject: Full Cutout Portrait of Suraj Dhal — Firmly Anchored & Stuck to the Bottom White Line */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 mx-auto flex w-full max-w-4xl items-end justify-center px-4 pb-0"
        >
          {/* Ambient Orange Ember Halo behind Suraj */}
          <motion.div
            className="absolute -inset-16 rounded-full bg-orange-action/35 blur-3xl pointer-events-none"
            style={{
              scale: reduceMotion ? 1 : bloomScale,
              opacity: reduceMotion ? 0.22 : bloomOpacity,
              willChange: reduceMotion ? 'auto' : 'transform, opacity',
            }}
          />

          {/* Full High-Definition Cutout Portrait, Anchored Directly at Ground Base Line */}
          <motion.div
            initial={reduceMotion ? false : {
              opacity: 0,
              scale: 0.985,
              filter: 'brightness(0.35) saturate(0.6)',
            }}
            animate={{ opacity: 1, scale: 1, filter: 'brightness(1) saturate(1)' }}
            transition={reduceMotion ? { duration: 0 } : { duration: 1.2, ease: [0.2, 0.8, 0.2, 1] }}
            className="relative flex w-full items-end justify-center self-end origin-bottom leading-none"
          >
            <motion.div
              style={{
                scale: reduceMotion ? 1 : portraitScale,
                rotateX: reduceMotion ? 0 : portraitRotateX,
                transformPerspective: 1000,
                transformOrigin: '50% 100%',
                filter: portraitFilter,
                willChange: reduceMotion ? 'auto' : 'transform, filter',
              }}
              className="flex items-end justify-center self-end origin-bottom leading-none"
            >
              {HERO_MODEL_SRC ? (
                <HeroModel360
                  src={HERO_MODEL_SRC}
                  posterSrc="/assets/images/suraj-dhal-cutout-cropped.png"
                  alt="Suraj Dhal — Business, Technology & Digital Growth"
                  className="h-[420px] sm:h-[520px] md:h-[640px] lg:h-[720px] xl:h-[760px] aspect-[4/5]"
                />
              ) : (
                <motion.div
                  style={{
                    rotateY: reduceMotion ? 0 : portraitTiltY,
                    rotateX: reduceMotion ? 0 : portraitTiltX,
                    transformPerspective: 1400,
                    transformStyle: 'preserve-3d',
                    transformOrigin: '50% 100%',
                    willChange: reduceMotion ? 'auto' : 'transform',
                  }}
                  className="relative flex items-end justify-center self-end leading-none"
                >
                  {/* Extruded body: stacked silhouettes give the cutout a solid edge when it turns. */}
                  {PORTRAIT_DEPTH.map((layer) => (
                    <span
                      key={layer.z}
                      aria-hidden
                      className="pointer-events-none absolute inset-0"
                      style={{
                        transform: `translateZ(${-layer.z}px)`,
                        background: layer.color,
                        filter: layer.blur ? `blur(${layer.blur}px)` : undefined,
                        WebkitMaskImage: 'url("/assets/images/suraj-dhal-cutout-cropped.png")',
                        WebkitMaskRepeat: 'no-repeat',
                        WebkitMaskPosition: 'center bottom',
                        WebkitMaskSize: 'contain',
                        maskImage: 'url("/assets/images/suraj-dhal-cutout-cropped.png")',
                        maskRepeat: 'no-repeat',
                        maskPosition: 'center bottom',
                        maskSize: 'contain',
                      }}
                    />
                  ))}
                <Image
                  src="/assets/images/suraj-dhal-cutout-cropped.png"
                  alt="Suraj Dhal — Business, Technology & Digital Growth"
                  width={682}
                  height={1024}
                  priority
                  style={{ transform: 'translateZ(0px)' }}
                  className="relative block h-[420px] sm:h-[520px] md:h-[640px] lg:h-[720px] xl:h-[760px] w-auto self-end object-contain object-bottom drop-shadow-[0_40px_90px_rgba(0,0,0,0.85)] select-none pointer-events-none"
                />
                </motion.div>
              )}
            </motion.div>
          </motion.div>
        </div>

        {/* C. Spec-sheet annotations in the side columns (xl+). Each column is ~22% of the stage. */}
        <motion.aside
          aria-label="About Suraj"
          style={{ y: reduceMotion ? 0 : sideY }}
          className="hidden xl:block absolute left-10 2xl:left-14 top-[38%] z-30 w-[17rem] 2xl:w-[19rem]"
        >
          <SpecSheetLeft />
        </motion.aside>
        <motion.aside
          aria-label="Record"
          style={{ y: reduceMotion ? 0 : sideY }}
          className="hidden xl:block absolute right-10 2xl:right-14 top-[38%] z-30 w-[17rem] 2xl:w-[19rem]"
        >
          <SpecSheetRight />
        </motion.aside>
      </div>

      {/* 3. Story, interests, and journey: grouped after the portrait for a clear reading sequence. */}
      <ScrollDepthReveal className="relative z-30 w-full">
      <footer className="relative w-full border-t border-border-subtle bg-surface/90 px-5 py-8 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] backdrop-blur-md sm:px-8 sm:py-10 lg:px-12 lg:py-12">
        <div className="mx-auto grid max-w-7xl gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1.45fr)_minmax(17rem,0.75fr)]">
          <SpecSheetStrip className="border-b border-border-subtle pb-8 lg:col-span-2 xl:hidden" />
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-orange-action sm:text-xs">
              The story so far
            </p>
            <p className="mt-3 max-w-3xl text-pretty text-sm font-medium leading-relaxed text-text-primary sm:text-base sm:leading-[1.75] lg:text-lg">
              Looking back, the best part of the journey hasn&apos;t just been having ideas—it&apos;s been outgrowing the old ones. What began as a fascination with business and storytelling quickly collided with technology, AI, and design. I don&apos;t just want to plan the strategy; I want to understand the philosophy behind it, build the engine, and watch it solve a real problem.
            </p>
          </div>

          <div className="lg:border-l lg:border-border-subtle lg:pl-8">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-orange-action sm:text-xs">
              At the intersection
            </p>
            <ul className="mt-3 flex flex-wrap gap-2" aria-label="Areas of interest">
              {['Business & Strategy', 'Tech & AI', 'Philosophy & Exploration'].map((interest) => (
                <li key={interest} className="rounded-full border border-border-subtle bg-surface-elevated/70 px-3 py-2 text-xs font-medium text-text-secondary sm:text-sm">
                  {interest}
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-border-subtle pt-6 lg:col-span-2">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="shrink-0">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-orange-action sm:text-xs">
                  The journey
                </p>
                <p className="mt-1 max-w-xs text-xs leading-relaxed text-text-muted sm:text-sm">
                  It all began with a curiosity to explore everything—and that curiosity is still taking me somewhere new.
                </p>
              </div>

              <ol className="grid gap-3 sm:flex sm:flex-1 sm:items-center sm:justify-end sm:gap-0" aria-label="The journey so far">
                {[
                  'Commerce background',
                  'Early career in digital marketing',
                  'Building for tech & AI-based systems',
                ].map((stage, index) => (
                  <li key={stage} className="flex items-center gap-3 sm:min-w-0 sm:flex-1 sm:justify-end sm:gap-2">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-orange-action/40 bg-orange-action/10 font-mono text-[10px] font-semibold text-orange-action">
                      0{index + 1}
                    </span>
                    <span className="max-w-[15rem] text-xs leading-snug text-text-secondary sm:text-right sm:text-[11px] lg:text-xs">
                      {stage}
                    </span>
                    {index < 2 && <span aria-hidden="true" className="hidden px-2 font-mono text-orange-action/70 sm:inline">→</span>}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </footer>
      </ScrollDepthReveal>
    </section>
  );
}
