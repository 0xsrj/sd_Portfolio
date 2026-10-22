'use client';

import { useRef, type ReactNode } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { cn } from '@/lib/utils';

const revealSpring = { damping: 32, stiffness: 78, mass: 0.7 };

export default function ScrollDepthReveal({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const targetRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ['start 108%', 'start 32%'],
  });
  const progress = useSpring(scrollYProgress, revealSpring);

  const opacity = useTransform(progress, [0, 0.5, 1], [0.24, 0.68, 1]);
  const y = useTransform(progress, [0, 1], [128, 0]);
  const z = useTransform(progress, [0, 1], [-150, 0]);
  const scale = useTransform(progress, [0, 1], [0.9, 1]);
  const rotateX = useTransform(progress, [0, 1], [9, 0]);
  const blur = useTransform(progress, [0, 1], [24, 0]);
  const filter = useTransform(blur, (value) => `blur(${reduceMotion ? 0 : value}px)`);

  const style = reduceMotion
    ? { opacity: 1, y: 0, z: 0, scale: 1, rotateX: 0, filter: 'none' }
    : { opacity, y, z, scale, rotateX, filter };

  return (
    <div ref={targetRef} className={cn('relative [perspective:1400px]', className)}>
      <motion.div
        style={{
          ...style,
          transformPerspective: 1400,
          transformOrigin: 'center top',
          backfaceVisibility: 'hidden',
        }}
        className="relative"
      >
        {children}
      </motion.div>
    </div>
  );
}
