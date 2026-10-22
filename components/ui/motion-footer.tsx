"use client";

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Logo, { LogoMark, LinkedInIcon, GitHubIcon, InstagramIcon, WhatsAppIcon, XIcon } from './logo';
import MagneticButton from './magnetic-button';

const marqueeItems = [
  'Growth Strategy',
  'Technical SEO Architecture',
  'Supabase Multi-Tenant RLS',
  'LLM Prompt Engineering',
  'Core Web Vitals 100%',
  'Apple Pro Glassmorphism',
  'Organic Search Funnels',
  'Bhubaneswar • Bengaluru',
];

export default function MotionFooter() {
  const footerRef = useRef<HTMLElement>(null);
  const marqueeRef = useRef<HTMLDivElement>(null);
  const bigTextRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    gsap.registerPlugin(ScrollTrigger);

    const footer = footerRef.current;
    if (!footer) return;

    const ctx = gsap.context(() => {
      // 1. Giant typography reveal and parallax expansion
      if (bigTextRef.current) {
        gsap.fromTo(
          bigTextRef.current,
          { y: 80, opacity: 0.15, scale: 0.94 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: footer,
              start: 'top 85%',
              end: 'bottom bottom',
              scrub: 1,
            },
          }
        );
      }

      // 2. Continuous horizontal marquee scroll scrubbed with page scroll
      if (marqueeRef.current) {
        gsap.to(marqueeRef.current, {
          xPercent: -35,
          ease: 'none',
          scrollTrigger: {
            trigger: footer,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.8,
          },
        });
      }
    }, footer);

    return () => {
      ctx.revert();
    };
  }, []);

  return (
    <footer
      ref={footerRef}
      id="contact"
      className="relative z-0 min-h-screen overflow-hidden bg-canvas text-text-primary pt-24 pb-12 flex flex-col justify-between selection:bg-orange-action selection:text-white"
    >
      {/* 1. Theme-Adaptive Animated Radiant Aurora Glow */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -bottom-40 left-1/2 h-[550px] w-[900px] -translate-x-1/2 rounded-full bg-orange-ember blur-[160px] opacity-25" />
        <div className="absolute top-1/4 -right-32 h-[400px] w-[400px] rounded-full bg-surface-elevated blur-[140px] opacity-35" />
        {/* Subtle grid pattern overlay */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `radial-gradient(var(--border-subtle) 1px, transparent 1px)`,
            backgroundSize: '32px 32px',
          }}
        />
      </div>

      {/* 2. Diagonal Scrolling Competency Marquee Ribbon */}
      <div className="relative z-10 w-full overflow-hidden border-y border-border-subtle/80 bg-surface/60 py-3.5 backdrop-blur-md -rotate-1 scale-105 my-8">
        <div
          ref={marqueeRef}
          className="flex whitespace-nowrap gap-8 text-xs font-semibold uppercase tracking-widest text-text-muted will-change-transform"
        >
          {[...marqueeItems, ...marqueeItems, ...marqueeItems].map((item, idx) => (
            <div key={idx} className="flex items-center gap-6">
              <span className="hover:text-orange-action transition-colors">{item}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-orange-action shadow-[0_0_6px_#FF4F00]" />
            </div>
          ))}
        </div>
      </div>

      {/* 3. Main Footer Interactive Hub */}
      <div className="relative z-10 mx-auto w-full max-w-5xl px-4 py-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-8 items-start">
          {/* Left Column: Brand Identity & Creator Profile */}
          <div className="lg:col-span-6 flex flex-col gap-5">
            <Logo size="xl" showText={true} subtitle="Digital Marketer & AI Systems Builder" />

            <p className="max-w-md text-sm leading-relaxed text-text-secondary">
              Bridging digital growth strategy with modern AI application architecture and crafting thoughtful web experiences.
            </p>

            {/* Credential Tags */}
            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
              <span className="glass-panel rounded-full px-3 py-1 font-medium text-text-secondary">
                ⚡ Certified Digital Marketer
              </span>
              <span className="glass-panel rounded-full px-3 py-1 font-medium text-orange-action font-semibold">
                📍 Bhubaneswar, Odisha
              </span>
            </div>
          </div>

          {/* Right Column: Magnetic CTA Buttons & Portals */}
          <div className="lg:col-span-6 flex flex-col items-start lg:items-end gap-6">
            <div className="text-left lg:text-right">
              <span className="text-[11px] font-semibold uppercase tracking-widest text-orange-action">
                Strategic Collaboration
              </span>
              <h3 className="mt-1 text-xl sm:text-2xl font-bold tracking-tight text-text-primary">
                Let&apos;s Build High-Value Systems.
              </h3>
            </div>

            {/* Interactive Magnetic Action Buttons */}
            <div className="flex flex-wrap items-center gap-3">
              <MagneticButton strength={0.4}>
                <a
                  href="mailto:contact@surajdhal.com"
                  className="group relative overflow-hidden inline-flex items-center gap-2 rounded-full bg-orange-action px-5 py-2.5 text-xs font-semibold text-white shadow-[0_0_20px_rgba(255,79,0,0.35)] hover:bg-orange-hover active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-action ring-offset-2 ring-offset-canvas transition-all"
                >
                  <span className="relative inline-flex flex-col overflow-hidden h-[1.3em]">
                    <span className="transition-transform duration-300 ease-out group-hover:-translate-y-full">Start a Conversation ↗</span>
                    <span className="absolute inset-0 transition-transform duration-300 ease-out translate-y-full group-hover:translate-y-0 text-white font-bold">
                      Start a Conversation ↗
                    </span>
                  </span>
                </a>
              </MagneticButton>

              <MagneticButton strength={0.3}>
                <Link
                  href="/sign-in"
                  className="glass-panel inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold text-text-primary hover:border-orange-action/50 active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-action ring-offset-2 ring-offset-canvas transition-all shadow-titanium-card shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)]"
                >
                  <span className="h-2 w-2 rounded-full bg-orange-action animate-pulse" />
                  <span>Community Sign In</span>
                </Link>
              </MagneticButton>

              <MagneticButton strength={0.3}>
                <Link
                  href="/vault"
                  className="glass-panel inline-flex items-center gap-1.5 rounded-full px-3.5 py-2.5 text-xs font-medium text-text-muted hover:text-orange-action hover:border-orange-action/40 active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-action ring-offset-2 ring-offset-canvas transition-all"
                >
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  <span>Vault</span>
                </Link>
              </MagneticButton>
            </div>

            {/* Real Platform Brand Logos & Direct Connections */}
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              {[
                {
                  name: 'LinkedIn',
                  href: 'https://linkedin.com',
                  icon: <LinkedInIcon size={14} className="text-[#0A66C2] transition-transform duration-300 group-hover:scale-110" />,
                  borderHover: 'hover:border-[#0A66C2]/50',
                },
                {
                  name: 'GitHub',
                  href: 'https://github.com',
                  icon: <GitHubIcon size={14} className="text-text-primary transition-transform duration-300 group-hover:scale-110" />,
                  borderHover: 'hover:border-text-primary/50',
                },
                {
                  name: 'Instagram',
                  href: 'https://instagram.com',
                  icon: <InstagramIcon size={14} className="text-[#E4405F] transition-transform duration-300 group-hover:scale-110" />,
                  borderHover: 'hover:border-[#E4405F]/50',
                },
                {
                  name: 'WhatsApp',
                  href: 'https://wa.me/',
                  icon: <WhatsAppIcon size={14} className="text-[#25D366] transition-transform duration-300 group-hover:scale-110" />,
                  borderHover: 'hover:border-[#25D366]/50',
                },
                {
                  name: 'X',
                  href: 'https://x.com',
                  icon: <XIcon size={13} className="text-text-primary transition-transform duration-300 group-hover:scale-110" />,
                  borderHover: 'hover:border-text-primary/50',
                },
              ].map((social) => (
                <MagneticButton key={social.name} strength={0.25}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`group glass-panel flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold text-text-secondary hover:text-text-primary active:scale-[0.95] focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-action ${social.borderHover} transition-all shadow-sm shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)]`}
                  >
                    {social.icon}
                    <span>{social.name}</span>
                  </a>
                </MagneticButton>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 4. Giant Masked Architectural Typography ("SURAJ DHAL") */}
      <div className="relative z-10 w-full select-none overflow-hidden text-center py-6">
        <h2
          ref={bigTextRef}
          className="text-[clamp(3.5rem,14vw,11.5rem)] font-black tracking-tighter uppercase leading-none will-change-transform"
          style={{
            background: 'linear-gradient(180deg, var(--text-primary) 0%, var(--border-subtle) 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          Suraj Dhal
        </h2>
      </div>

      {/* 5. Sub-Footer Telemetry & System Status */}
      <div className="relative z-10 mx-auto w-full max-w-5xl px-4 pt-6 border-t border-border-subtle/60 flex flex-col items-center justify-between gap-4 text-xs text-text-muted sm:flex-row">
        <div className="flex items-center gap-3">
          <LogoMark size={22} />
          <p>© {new Date().getFullYear()} Surajdhal.com.</p>
        </div>

        <div className="flex items-center gap-5">
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-text-secondary">Core Web Vitals Optimal (100)</span>
          </span>
          <span className="text-border-subtle">|</span>
          <span className="font-mono text-[11px] text-text-muted">AEO/SERP Verified</span>
        </div>
      </div>
    </footer>
  );
}
