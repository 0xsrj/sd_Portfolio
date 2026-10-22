import React from 'react';
import Link from 'next/link';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  subtitle?: string;
  className?: string;
  href?: string;
  variant?: 'default' | 'minimal' | 'badge';
}

export function LogoMark({ size = 32, className = '' }: { size?: number; className?: string }) {
  return (
    <div
      className={`relative flex items-center justify-center shrink-0 ${className}`}
      style={{ width: size, height: size }}
    >
      {/* Ambient Ember Glow behind the logo mark */}
      <div className="absolute inset-0 rounded-xl bg-orange-action/20 blur-md transition-all group-hover:bg-orange-action/35" />

      {/* Titanium Pro Vector Squircle Badge */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10 drop-shadow-sm transition-transform duration-300 group-hover:scale-105"
      >
        <defs>
          {/* Specular Rim Lighting Gradient */}
          <linearGradient id="specular-rim" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FFFFFF" stopOpacity="0.45" />
            <stop offset="0.4" stopColor="#FFFFFF" stopOpacity="0.08" />
            <stop offset="1" stopColor="#000000" stopOpacity="0.6" />
          </linearGradient>

          {/* Monogram Stroke Gradient */}
          <linearGradient id="monogram-grad" x1="6" y1="6" x2="34" y2="34" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FFFFFF" />
            <stop offset="0.55" stopColor="#E4E4E7" />
            <stop offset="1" stopColor="#A1A1AA" />
          </linearGradient>

          {/* Orange Ember Core Gradient */}
          <radialGradient id="ember-core" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFAA80" />
            <stop offset="60%" stopColor="#FF4F00" />
            <stop offset="100%" stopColor="#D93800" />
          </radialGradient>
        </defs>

        {/* Squircle Chassis */}
        <rect
          x="1"
          y="1"
          width="38"
          height="38"
          rx="11"
          className="fill-surface"
          stroke="url(#specular-rim)"
          strokeWidth="1.2"
        />

        {/* Subtle Inner Accent Grid Pattern */}
        <path
          d="M1 20H39 M20 1V39"
          stroke="currentColor"
          strokeOpacity="0.04"
          strokeWidth="1"
        />

        {/* Geometric "S" Curve Path */}
        <path
          d="M24 12.5H16.5C14.0147 12.5 12 14.5147 12 17C12 19.4853 14.0147 21.5 16.5 21.5H23.5C25.9853 21.5 28 23.5147 28 26C28 28.4853 25.9853 30.5 23.5 30.5H15"
          stroke="url(#monogram-grad)"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Geometric "D" Arc Segment */}
        <path
          d="M16 12.5V30.5 M16 12.5H22C26.4183 12.5 30 16.0817 30 20.5C30 24.9183 26.4183 28.5 22 28.5"
          stroke="url(#monogram-grad)"
          strokeWidth="2"
          strokeOpacity="0.35"
          strokeLinecap="round"
        />

        {/* Ultra Action Orange Apex Beacon (Suraj's Signature Flame) */}
        <circle
          cx="28"
          cy="12"
          r="3"
          fill="url(#ember-core)"
          className="drop-shadow-[0_0_6px_#FF4F00]"
        />
      </svg>
    </div>
  );
}

export default function Logo({
  size = 'md',
  showText = true,
  subtitle,
  className = '',
  href = '/',
  variant = 'default',
}: LogoProps) {
  const sizeMap = {
    sm: { icon: 26, text: 'text-xs', sub: 'text-[10px]' },
    md: { icon: 34, text: 'text-sm', sub: 'text-[11px]' },
    lg: { icon: 44, text: 'text-base', sub: 'text-xs' },
    xl: { icon: 56, text: 'text-xl', sub: 'text-xs' },
  };

  const currentSize = sizeMap[size];

  const content = (
    <div
      className={`group inline-flex items-center gap-3 transition-colors ${
        variant === 'badge'
          ? 'glass-panel rounded-full px-3.5 py-1.5 shadow-titanium-card hover:border-orange-action/40'
          : ''
      } ${className}`}
    >
      <LogoMark size={currentSize.icon} />

      {showText && (
        <div className="flex flex-col text-left leading-tight">
          <div className="flex items-center gap-1.5">
            <span className={`font-semibold tracking-tight text-text-primary group-hover:text-orange-action transition-colors ${currentSize.text}`}>
              Suraj Dhal
            </span>
            <span className="h-1 w-1 rounded-full bg-orange-action shadow-[0_0_4px_#FF4F00]" />
          </div>
          {subtitle ? (
            <span className={`text-text-muted transition-colors group-hover:text-text-secondary ${currentSize.sub}`}>
              {subtitle}
            </span>
          ) : (
            size !== 'sm' && (
              <span className={`text-text-muted transition-colors group-hover:text-text-secondary ${currentSize.sub}`}>
                surajdhal.com
              </span>
            )
          )}
        </div>
      )}
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="inline-flex focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-action rounded-xl">
        {content}
      </Link>
    );
  }

  return content;
}

/** Real Platform Brand Logos with Authentic Geometry & Color Schemes */
export function LinkedInIcon({ size = 16, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 8.76c.98 0 1.77-.79 1.77-1.77 0-.97-.79-1.77-1.77-1.77-.98 0-1.77.8-1.77 1.77 0 .98.79 1.77 1.77 1.77m1.4 9.74v-8.37H5.06v8.37h2.8z" />
    </svg>
  );
}

export function GitHubIcon({ size = 16, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
      />
    </svg>
  );
}

export function InstagramIcon({ size = 16, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
    </svg>
  );
}

export function WhatsAppIcon({ size = 16, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.711 2.598 2.664-.698c.969.586 1.761.882 2.796.882 3.183 0 5.768-2.587 5.769-5.766.001-3.182-2.585-5.769-5.769-5.769zm10.126 5.765c-.002 5.565-4.526 10.088-10.093 10.088-1.707 0-3.376-.434-4.856-1.258l-5.367 1.407 1.433-5.234c-.908-1.536-1.385-3.3-1.386-5.111.002-5.564 4.527-10.087 10.094-10.087 5.567.001 10.091 4.524 10.091 10.087zm-7.054 3.738c-.146.411-.741.777-1.218.847-.327.049-.757.08-2.18-.511-1.819-.754-2.996-2.607-3.087-2.727-.091-.12-1.74-2.316-1.74-4.416 0-2.1 1.096-3.132 1.485-3.558.389-.426.848-.533 1.131-.533.283 0 .566.002.813.014.261.013.608-.098.951.728.358.863 1.223 2.986 1.332 3.208.109.222.182.482.036.773-.146.291-.219.472-.437.728-.218.256-.459.571-.655.766-.219.219-.447.458-.192.896.255.438 1.134 1.868 2.433 3.025 1.671 1.488 3.08 1.949 3.518 2.167.438.218.692.182.947-.11.255-.292 1.092-1.275 1.383-1.713.291-.438.583-.365.983-.219.4.146 2.535 1.196 2.972 1.414.437.218.728.328.837.51.109.182.109 1.057-.037 1.468z" />
    </svg>
  );
}

export function XIcon({ size = 16, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}
