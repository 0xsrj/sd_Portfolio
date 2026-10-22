"use client";

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import { LogoMark } from './logo';

const sections = [
  { id: 'skills-stack', label: 'Tools' },
  { id: 'bento-dashboard', label: 'Overview' },
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Work' },
  { id: 'contact', label: 'Contact' },
];

const routeLinks = [
  { href: '/', label: 'Home' },
  { href: '/sign-in', label: 'Sign in' },
  { href: '/vault', label: 'Private vault' },
];

const spring = { damping: 26, stiffness: 170, mass: 0.25 };

export default function SiteHeader() {
  const pathname = usePathname();
  const isHome = pathname === '/';
  const [compact, setCompact] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const drawerRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollY, scrollYProgress } = useScroll();
  const smoothProgress = useSpring(
    scrollYProgress,
    reduceMotion ? { damping: 1000, stiffness: 10000, mass: 0.01 } : spring,
  );
  const transition = reduceMotion ? { duration: 0 } : { type: 'spring' as const, ...spring };

  useMotionValueEvent(scrollY, 'change', (value) => setCompact(value > 36));

  useEffect(() => {
    if (!isHome) {
      setActiveSection('');
      return;
    }

    const targets = sections
      .map(({ id }) => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null);
    if (!targets.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActiveSection(visible.target.id);
      },
      { rootMargin: '-22% 0px -62% 0px', threshold: [0, 0.15, 0.35, 0.6] },
    );

    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [isHome, pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
      if (event.key !== 'Tab' || !drawerRef.current) return;
      const focusable = Array.from(
        drawerRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'),
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    closeButtonRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
      previousFocus?.focus();
    };
  }, [menuOpen]);

  const activeLabel = useMemo(
    () => sections.find((section) => section.id === activeSection)?.label ?? 'Home',
    [activeSection],
  );

  const sectionHref = (id: string) => (isHome ? `#${id}` : `/#${id}`);

  return (
    <>
      <header className="sticky top-0 z-50 h-[104px] w-full px-3 pt-3 pb-4 sm:px-6 sm:pt-4 sm:pb-5">
        <motion.div
          animate={{ height: compact ? 58 : 72, borderRadius: compact ? 22 : 28 }}
          transition={transition}
          className="absolute left-3 right-3 top-3 mx-auto flex max-w-7xl items-center justify-between border border-border-subtle bg-surface/90 px-3 shadow-titanium-card backdrop-blur-2xl sm:left-6 sm:right-6 sm:top-4 sm:px-5"
        >
          <Link
            href="/"
            aria-label="Suraj Dhal home"
            className="group flex shrink-0 items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-action"
          >
            <motion.span
              animate={{ scale: compact ? 0.9 : 1 }}
              transition={transition}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-border-subtle bg-surface-sunken"
            >
              <LogoMark size={25} />
            </motion.span>
            <span className="hidden min-[420px]:block">
              <span className="flex items-center gap-2 text-sm font-bold tracking-tight text-text-primary group-hover:text-orange-action">
                SURAJ DHAL
                <span className="h-1.5 w-1.5 rounded-full bg-orange-action shadow-[0_0_10px_var(--accent-orange)]" />
              </span>
              <motion.span
                animate={{ opacity: compact ? 0 : 1, height: compact ? 0 : 16 }}
                transition={transition}
                className="block overflow-hidden text-[10px] font-medium text-text-muted"
              >
                Business · Technology · Digital Growth
              </motion.span>
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
            {isHome ? (
              sections
                .filter(({ id }) => ['about', 'projects', 'contact'].includes(id))
                .map(({ id, label }) => (
                  <Link
                    key={id}
                    href={sectionHref(id)}
                    aria-current={activeSection === id ? 'location' : undefined}
                    className={`relative rounded-full px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-action ${
                      activeSection === id ? 'text-text-primary' : 'text-text-muted hover:text-text-primary'
                    }`}
                  >
                    {label}
                    {activeSection === id && (
                      <motion.span
                        layoutId="site-header-active"
                        className="absolute inset-0 -z-10 rounded-full border border-border-subtle bg-surface-elevated"
                        transition={transition}
                      />
                    )}
                  </Link>
                ))
            ) : (
              routeLinks.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  aria-current={pathname === href ? 'page' : undefined}
                  className={`rounded-full px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-action ${
                    pathname === href ? 'bg-surface-elevated text-text-primary' : 'text-text-muted hover:text-text-primary'
                  }`}
                >
                  {label}
                </Link>
              ))
            )}
          </nav>

          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-2 rounded-full border border-border-subtle bg-surface-sunken/70 px-3 py-2 text-[11px] font-mono text-text-secondary sm:flex">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange-action opacity-60 motion-reduce:animate-none" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-orange-action" />
              </span>
              <span className="font-semibold">Available</span>
              {isHome && compact && (
                <>
                  <span className="text-text-muted">/</span>
                  <motion.span
                    key={activeLabel}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={transition}
                    className="min-w-14 text-text-muted"
                  >
                    {activeLabel}
                  </motion.span>
                </>
              )}
            </div>
            <Link
              href="/sign-in"
              className="hidden rounded-full border border-orange-action/35 bg-orange-action/10 px-4 py-2 text-xs font-semibold text-orange-action transition-colors hover:bg-orange-action hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-action lg:inline-flex"
            >
              Sign in
            </Link>
            <button
              type="button"
              aria-expanded={menuOpen}
              aria-controls="site-navigation-drawer"
              onClick={() => setMenuOpen(true)}
              className="group inline-flex h-10 items-center gap-2 rounded-full border border-border-subtle bg-surface-elevated px-3.5 text-xs font-semibold text-text-primary transition-colors hover:border-orange-action/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-action active:scale-[0.97]"
            >
              <span aria-hidden="true" className="grid gap-[4px]">
                <motion.span animate={{ rotate: menuOpen ? 45 : 0, y: menuOpen ? 3 : 0 }} className="h-[2px] w-4 rounded-full bg-current" />
                <motion.span animate={{ opacity: menuOpen ? 0 : 1, scaleX: menuOpen ? 0 : 1 }} className="h-[2px] w-4 rounded-full bg-current" />
                <motion.span animate={{ rotate: menuOpen ? -45 : 0, y: menuOpen ? -3 : 0 }} className="h-[2px] w-4 rounded-full bg-current" />
              </span>
              <span className="hidden sm:inline">Menu</span>
            </button>
          </div>

          <motion.span
            aria-hidden="true"
            className="absolute inset-x-6 -bottom-px h-px origin-left bg-orange-action"
            style={{ scaleX: smoothProgress }}
          />
        </motion.div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <div className="fixed inset-0 z-[100] flex justify-end" role="presentation">
            <motion.button
              type="button"
              aria-label="Close navigation menu"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={transition}
              onClick={() => setMenuOpen(false)}
              className="absolute inset-0 cursor-default bg-black/70 backdrop-blur-sm"
            />
            <motion.aside
              id="site-navigation-drawer"
              aria-label="Site navigation"
              initial={{ x: '100%', opacity: 0.8 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: '100%', opacity: 0.8 }}
              transition={transition}
              ref={drawerRef}
              role="dialog"
              aria-modal="true"
              className="relative z-10 flex h-full w-full max-w-md flex-col justify-between overflow-y-auto border-l border-border-subtle bg-surface-elevated p-6 shadow-2xl sm:p-8"
            >
              <div>
                <div className="flex items-center justify-between border-b border-border-subtle pb-5">
                  <div className="flex items-center gap-3">
                    <LogoMark size={28} />
                    <div>
                      <p className="text-sm font-bold tracking-tight text-text-primary">SURAJ DHAL</p>
                      <p className="text-[10px] font-mono text-text-muted">{isHome ? 'Portfolio / Directory' : pathname}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMenuOpen(false)}
                    ref={closeButtonRef}
                    className="rounded-full border border-border-subtle px-3 py-2 text-xs font-semibold text-text-secondary hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-action"
                  >
                    Close <span aria-hidden="true">×</span>
                  </button>
                </div>

                <nav aria-label={isHome ? 'Homepage sections' : 'Pages'} className="mt-7">
                  <p className="mb-3 text-[10px] font-mono font-bold uppercase tracking-widest text-text-muted">
                    {isHome ? 'On this page' : 'Pages'}
                  </p>
                  <div className="grid gap-1.5">
                    {(isHome
                      ? sections.map(({ id, label }, index) => ({ href: sectionHref(id), label, number: String(index + 1).padStart(2, '0') }))
                      : routeLinks.map(({ href, label }, index) => ({ href, label, number: String(index + 1).padStart(2, '0') }))
                    ).map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMenuOpen(false)}
                        className="group flex items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold text-text-secondary transition-colors hover:bg-surface hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-action"
                      >
                        <span className="flex items-center gap-3">
                          <span className="font-mono text-[10px] text-orange-action">{item.number}</span>
                          {item.label}
                        </span>
                        <span aria-hidden="true" className="text-text-muted transition-transform group-hover:translate-x-1">↗</span>
                      </Link>
                    ))}
                  </div>
                </nav>

                <div className="mt-7 border-t border-border-subtle pt-6">
                  <p className="mb-3 text-[10px] font-mono font-bold uppercase tracking-widest text-text-muted">Access</p>
                  <Link
                    href="/sign-in"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-between rounded-xl border border-orange-action/30 bg-orange-action/10 px-4 py-3 text-sm font-semibold text-text-primary transition-colors hover:bg-orange-action hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-action"
                  >
                    Sign in <span className="text-[10px] font-mono opacity-70">GRAPH AUTH · PLANNED</span>
                  </Link>
                  <Link
                    href="/vault"
                    onClick={() => setMenuOpen(false)}
                    className="mt-2 flex items-center justify-between rounded-xl border border-border-subtle px-4 py-3 text-sm font-semibold text-text-secondary transition-colors hover:bg-surface hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-action"
                  >
                    Private vault <span className="text-[10px] font-mono text-text-muted">PROTOTYPE</span>
                  </Link>
                </div>
              </div>

              <p className="mt-8 border-t border-border-subtle pt-5 text-[10px] font-mono text-text-muted">
                Bhubaneswar · Odisha · India
              </p>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
