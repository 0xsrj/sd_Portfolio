"use client";

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/utils';

/**
 * 360° hero character.
 *
 * The 3D model (GLB) was generated from the portrait, so it is convincing from the
 * sides and back but soft on facial detail. The real photo therefore stays in front:
 * it is layered over the model and crossfades out as the character turns away from
 * the camera, then back in when the character returns to face front.
 *
 * Camera framing is locked so the model's 1-unit height stands on the element's bottom
 * edge like the bottom-anchored photo. At the front angle only the photo is visible; the
 * model fades in as the character turns, so the two never show misaligned edges at rest.
 *
 * The model is on by default. NEXT_PUBLIC_HERO_MODEL_SRC can point at another GLB, or be
 * set to "off" to fall back to the 2.5D cutout portrait.
 */
const DEFAULT_HERO_MODEL = '/assets/models/suraj-dhal.glb';
const configuredModel = process.env.NEXT_PUBLIC_HERO_MODEL_SRC;
export const HERO_MODEL_SRC = configuredModel === 'off' ? null : configuredModel || DEFAULT_HERO_MODEL;

// Camera distance 2.45m with the target raised to D·tan(12°) keeps the model's base on the
// bottom edge while leaving ~4% headroom, so it never frames larger than the photo.
const RADIUS = '2.45m';
const TARGET = '0m 0.521m 0m';
const FRONT_ORBIT = `0deg 90deg ${RADIUS}`;
const PHOTO_SOLID_DEG = 6; // photo fully visible inside this angle
const PHOTO_GONE_DEG = 30; // photo fully hidden beyond this angle
const MODEL_HIDDEN_DEG = 2; // model fully hidden inside this angle (photo only)
const MODEL_SOLID_DEG = 14; // model fully visible beyond this angle
const RETURN_AFTER_MS = 1600;

type ModelViewerElement = HTMLElement & {
  cameraOrbit: string;
  interpolationDecay: number;
  loaded: boolean;
  getCameraOrbit: () => { theta: number; phi: number; radius: number };
};

type Props = {
  src: string;
  posterSrc: string;
  alt: string;
  className?: string;
};

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export default function HeroModel360({ src, posterSrc, alt, className }: Props) {
  const [ready, setReady] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const viewerRef = useRef<ModelViewerElement | null>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    let cancelled = false;
    // Respect data-saver: the photo alone is the complete hero.
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (connection?.saveData) return;

    // The web component touches window/WebGL, so it is only loaded in the browser, and only
    // once the main thread is idle so the photo (the LCP element) and hydration go first.
    const start = () => {
      import('@google/model-viewer').then(() => {
        if (!cancelled) setReady(true);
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
  }, []);

  useEffect(() => {
    const viewer = viewerRef.current;
    if (!ready || !viewer) return;

    let returnTimer: ReturnType<typeof setTimeout> | undefined;
    const timers: ReturnType<typeof setTimeout>[] = [];

    const syncPhoto = () => {
      const photo = photoRef.current;
      if (!photo || !viewer.loaded) return;
      const theta = viewer.getCameraOrbit().theta;
      const deg = Math.abs(((((theta * 180) / Math.PI) % 360) + 540) % 360 - 180);
      photo.style.opacity = String(1 - smoothstep(PHOTO_SOLID_DEG, PHOTO_GONE_DEG, deg));
      viewer.style.opacity = String(smoothstep(MODEL_HIDDEN_DEG, MODEL_SOLID_DEG, deg));
    };

    // Return to the nearest front-facing angle, so a multi-turn spin doesn't unwind.
    const returnToFront = () => {
      const turns = Math.round(viewer.getCameraOrbit().theta / (2 * Math.PI));
      viewer.cameraOrbit = `${turns * 360}deg 90deg ${RADIUS}`;
    };

    const onCameraChange = (event: Event) => {
      syncPhoto();
      const source = (event as CustomEvent<{ source?: string }>).detail?.source;
      if (source === 'user-interaction') {
        if (returnTimer) clearTimeout(returnTimer);
        returnTimer = setTimeout(returnToFront, RETURN_AFTER_MS);
      }
    };

    const onLoad = () => {
      setLoaded(true);
      syncPhoto();
      if (reduceMotion) return;
      // One full turntable spin on load so visitors can tell the portrait is a 3D character.
      // It passes the soft-detail three-quarter angles quickly and ends facing front.
      timers.push(setTimeout(() => {
        viewer.interpolationDecay = 420; // slower easing just for the reveal spin
        viewer.cameraOrbit = `-360deg 90deg ${RADIUS}`;
      }, 1600));
      timers.push(setTimeout(() => { viewer.interpolationDecay = 140; }, 5200));
    };

    viewer.addEventListener('camera-change', onCameraChange);
    viewer.addEventListener('load', onLoad);
    if (viewer.loaded) onLoad();
    return () => {
      viewer.removeEventListener('camera-change', onCameraChange);
      viewer.removeEventListener('load', onLoad);
      if (returnTimer) clearTimeout(returnTimer);
      timers.forEach(clearTimeout);
    };
  }, [ready, reduceMotion]);

  return (
    <div className={cn('group relative pointer-events-auto', className)}>
      <model-viewer
        ref={viewerRef as React.Ref<HTMLElement>}
        src={ready ? src : undefined}
        alt={alt}
        camera-controls=""
        disable-zoom=""
        disable-pan=""
        disable-tap=""
        touch-action="pan-y"
        interaction-prompt="none"
        camera-target={TARGET}
        camera-orbit={FRONT_ORBIT}
        min-camera-orbit={`-Infinity 82deg ${RADIUS}`}
        max-camera-orbit={`Infinity 98deg ${RADIUS}`}
        field-of-view="24deg"
        min-field-of-view="24deg"
        max-field-of-view="24deg"
        interpolation-decay="140"
        environment-image="neutral"
        tone-mapping="neutral"
        exposure="0.82"
        shadow-intensity="0"
        loading="eager"
        className="block h-full w-full bg-transparent outline-none focus-visible:ring-2 focus-visible:ring-orange-action"
        style={{ opacity: 0, ['--poster-color' as string]: 'transparent', ['--progress-bar-height' as string]: '0px' }}
      />

      {/* Real photo in front. Server-rendered for SEO and LCP; fades as the character turns. */}
      <div
        ref={photoRef}
        className="pointer-events-none absolute inset-0 flex items-end justify-center"
        style={{ opacity: 1, willChange: 'opacity' }}
      >
        <Image
          src={posterSrc}
          alt={alt}
          width={682}
          height={1024}
          priority
          className="block h-full w-auto object-contain object-bottom drop-shadow-[0_40px_90px_rgba(0,0,0,0.85)] select-none"
        />
      </div>

      <p
        aria-hidden
        className={cn(
          'pointer-events-none absolute bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border border-border-subtle bg-canvas/70 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-text-secondary backdrop-blur-md transition-opacity duration-500 group-hover:opacity-0',
          loaded ? 'opacity-100' : 'opacity-0',
        )}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-orange-action" />
        Drag to turn 360°
      </p>
    </div>
  );
}
