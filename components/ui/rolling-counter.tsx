"use client";

import React, { useEffect, useState, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { cn } from '@/lib/utils';

interface RollingCounterProps {
  value: number | string;
  prefix?: string;
  suffix?: string;
  className?: string;
  digitClassName?: string;
  delay?: number;
  autoReRoll?: boolean; // periodic subtle counting oscillation
}

const DIGIT_SEQUENCE = [
  0, 1, 2, 3, 4, 5, 6, 7, 8, 9,
  0, 1, 2, 3, 4, 5, 6, 7, 8, 9,
  0, 1, 2, 3, 4, 5, 6, 7, 8, 9
];

function SingleRollingDigit({
  digit,
  delay = 0,
  rollIndex = 0,
  className = ""
}: {
  digit: number;
  delay: number;
  rollIndex: number;
  className?: string;
}) {
  // Target position in the second block (10 + digit) or third block on re-rolls
  // This causes the strip to slide up and down with mechanical spring physics
  const targetIndex = 10 + (digit % 10);
  const totalItems = DIGIT_SEQUENCE.length;
  const targetY = -(targetIndex / totalItems) * 100;

  return (
    <span
      className={cn(
        "relative inline-block h-[1.15em] overflow-hidden align-baseline select-none",
        className
      )}
    >
      <motion.span
        key={rollIndex}
        initial={{ y: "0%" }}
        animate={{ y: `${targetY}%` }}
        transition={{
          type: "spring",
          stiffness: 85,
          damping: 14,
          mass: 0.8,
          delay: delay,
        }}
        className="inline-flex flex-col text-center"
        style={{ willChange: "transform" }}
      >
        {DIGIT_SEQUENCE.map((num, idx) => (
          <span
            key={idx}
            className="h-[1.15em] leading-[1.15em] flex items-center justify-center font-mono font-bold"
          >
            {num}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

export default function RollingCounter({
  value,
  prefix = "",
  suffix = "",
  className = "",
  digitClassName = "",
  delay = 0,
  autoReRoll = false,
}: RollingCounterProps) {
  const containerRef = useRef<HTMLSpanElement>(null);
  const isInView = useInView(containerRef, { once: false, margin: "-20px" });
  const [rollCount, setRollCount] = useState(0);

  // Parse value into string characters
  const rawString = String(value);

  // Trigger roll when scrolled into view
  useEffect(() => {
    if (isInView) {
      setRollCount((prev) => prev + 1);
    }
  }, [isInView]);

  // Optional subtle periodic odometer check
  useEffect(() => {
    if (!autoReRoll) return;
    const interval = setInterval(() => {
      setRollCount((prev) => prev + 1);
    }, 6000);
    return () => clearInterval(interval);
  }, [autoReRoll]);

  const handleMouseEnter = () => {
    setRollCount((prev) => prev + 1);
  };

  return (
    <span
      ref={containerRef}
      onMouseEnter={handleMouseEnter}
      title="Hover to roll numbers"
      className={cn(
        "inline-flex items-baseline font-mono tracking-tight cursor-pointer group/counter",
        className
      )}
    >
      {prefix && <span className="mr-0.5 select-none">{prefix}</span>}
      {rawString.split("").map((char, index) => {
        const isDigit = /\d/.test(char);
        if (isDigit) {
          const digit = parseInt(char, 10);
          return (
            <SingleRollingDigit
              key={`${index}-${char}`}
              digit={digit}
              delay={delay + index * 0.08}
              rollIndex={rollCount}
              className={digitClassName}
            />
          );
        }
        return (
          <span key={index} className="inline-block select-none align-baseline">
            {char}
          </span>
        );
      })}
      {suffix && (
        <span className="ml-0.5 select-none text-orange-action group-hover/counter:translate-y-[-2px] transition-transform duration-300">
          {suffix}
        </span>
      )}
    </span>
  );
}
