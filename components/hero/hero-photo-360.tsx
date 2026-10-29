"use client";

import React, { memo, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { FRAMES, loadSuraj360Sheet, mountSuraj360 } from './suraj-360';

/**
 * 360° hero portrait made from real photographs.
 *
 * A sprite sheet of photos taken all the way round Suraj turns on a canvas by drag, flick
 * or the arrow keys (see suraj-360.ts). The front photo is server-rendered as a plain image
 * for SEO and LCP. The sheet loads once the page is idle, and the canvas fades in over the
 * photo on its first frame. With data-saver on, or until the sheet exists, the photo alone
 * is the hero.
 *
 * The sheet lives at public/assets/images/suraj-360.webp. NEXT_PUBLIC_HERO_360_SRC can point
 * at another sheet with the same layout, or be set to "off" to fall back to the 2.5D cutout.
 */
const DEFAULT_HERO_360 = '/assets/images/suraj-360.webp';
const configured360 = process.env.NEXT_PUBLIC_HERO_360_SRC;
export const HERO_360_SRC = configured360 === 'off' ? null : configured360 || DEFAULT_HERO_360;

// Framing read by suraj-360.ts and mirrored by the still: the frame fills the element and
// stands on its bottom edge with no fade, so the hero's base line grounds the figure.
const FRAMING = {
  '--fx': '0.5',
  '--fy': '0.5',
  '--fh': '1',
  '--fade': '0%',
  aspectRatio: `${FRAMES.fw} / ${FRAMES.fh}`,
} as React.CSSProperties;

const FADE_MASK = 'linear-gradient(to bottom, #000 calc(100% - var(--fade, 18%)), transparent)';
const STILL_STYLE: React.CSSProperties = {
  left: 'calc(var(--fx, .5) * 100%)',
  top: 'calc((var(--fy, .5) - var(--fh, .96) / 2) * 100%)',
  height: 'calc(var(--fh, .96) * 100%)',
  transform: 'translateX(-50%)',
  WebkitMaskImage: FADE_MASK,
  maskImage: FADE_MASK,
};

type Props = {
  src: string;
  stillSrc: string;
  alt: string;
  className?: string;
};

function HeroPhoto360({ src, stillSrc, alt, className }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [sheet, setSheet] = useState<HTMLImageElement | null>(null);
  const [live, setLive] = useState(false);
  const [turned, setTurned] = useState(false);

  useEffect(() => {
    // Respect data-saver: the photo alone is the complete hero.
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (connection?.saveData) return;

    // The sheet is fetched once the main thread is idle, so the photo (the LCP element) and
    // hydration go first.
    let cancelled = false;
    const start = () => {
      loadSuraj360Sheet(src).then((img) => {
        if (!cancelled && img) setSheet(img);
      });
    };
    let idleHandle: number | undefined;
    let timeoutHandle: ReturnType<typeof setTimeout> | undefined;
    if (typeof window.requestIdleCallback === 'function') {
      idleHandle = window.requestIdleCallback(start, { timeout: 2500 });
    } else {
      timeoutHandle = setTimeout(start, 1200);
    }
    return () => {
      cancelled = true;
      if (idleHandle !== undefined) window.cancelIdleCallback(idleHandle);
      if (timeoutHandle) clearTimeout(timeoutHandle);
    };
  }, [src]);

  useEffect(() => {
    const el = rootRef.current;
    const canvas = canvasRef.current;
    if (!sheet || !el || !canvas) return;
    const onReady = () => setLive(true);
    el.addEventListener('suraj360:ready', onReady);
    const player = mountSuraj360(el, canvas, sheet);
    return () => {
      el.removeEventListener('suraj360:ready', onReady);
      player.destroy();
    };
  }, [sheet]);

  return (
    <div
      ref={rootRef}
      onPointerDown={() => setTurned(true)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') setTurned(true);
      }}
      style={FRAMING}
      className={cn(
        'group relative pointer-events-auto cursor-grab touch-pan-y select-none [-webkit-tap-highlight-color:transparent] data-[dragging]:cursor-grabbing',
        className,
      )}
    >
      {/* The photo and the canvas share one shadow, so the handover between them is invisible. */}
      <div className="pointer-events-none absolute inset-0 drop-shadow-[0_40px_90px_rgba(0,0,0,0.85)]">
        {/* Front photo: server-rendered for SEO and LCP, hidden once the canvas has faded in over it. */}
        <Image
          src={stillSrc}
          alt={alt}
          width={682}
          height={1024}
          priority
          style={STILL_STYLE}
          className={cn(
            'absolute block w-auto max-w-none select-none transition-[visibility] delay-300 duration-0 motion-reduce:delay-0',
            live && 'invisible',
          )}
        />
        {sheet && (
          <canvas
            ref={canvasRef}
            tabIndex={0}
            role="img"
            aria-label={`${alt}, photographed all the way round. Drag, or use the left and right arrow keys, to turn.`}
            className={cn(
              'absolute left-0 top-0 block rounded outline-none transition-opacity duration-300 motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-orange-action',
              live ? 'opacity-100' : 'opacity-0',
            )}
          />
        )}
      </div>

      <p
        aria-hidden
        className={cn(
          'pointer-events-none absolute bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border border-border-subtle bg-canvas/70 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-text-secondary backdrop-blur-md transition-opacity duration-500 group-hover:opacity-0',
          live && !turned ? 'opacity-100' : 'opacity-0',
        )}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-orange-action" />
        Drag to turn 360°
      </p>
    </div>
  );
}

// The hero re-renders on every pointer move for its light effects; the portrait has nothing to update.
export default memo(HeroPhoto360);
