import type { Config } from 'tailwindcss';

// Tailwind passes either a number ("0.5" from `/50`) or a CSS variable such as
// "var(--tw-bg-opacity)" for classes without a modifier. Number() on the variable
// yields NaN and an invalid colour, so non-numeric values go through calc().
const withOpacity = (token: string) => ({ opacityValue }: { opacityValue?: string }) => {
  if (opacityValue === undefined) return `var(${token})`;
  const numeric = Number(opacityValue);
  const percent = Number.isNaN(numeric) ? `calc(${opacityValue} * 100%)` : `${numeric * 100}%`;
  return `color-mix(in srgb, var(${token}) ${percent}, transparent)`;
};

const config = {
  darkMode: ['class', '[data-theme="dark"]'],
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        canvas: {
          DEFAULT: 'var(--bg-canvas)',
          subtle: withOpacity('--bg-canvas-subtle'),
        },
        surface: {
          DEFAULT: withOpacity('--bg-surface'),
          elevated: withOpacity('--bg-surface-elevated'),
          sunken: withOpacity('--bg-surface-sunken'),
        },
        glass: {
          DEFAULT: withOpacity('--bg-glass'),
          heavy: withOpacity('--bg-glass-heavy'),
        },
        text: {
          primary: withOpacity('--text-primary'),
          secondary: withOpacity('--text-secondary'),
          muted: withOpacity('--text-muted'),
          inverse: withOpacity('--text-inverse'),
        },
        orange: {
          action: withOpacity('--accent-orange'),
          hover: withOpacity('--accent-orange-hover'),
          soft: withOpacity('--accent-orange-soft'),
          ember: withOpacity('--accent-ember-glow'),
          subtle: withOpacity('--accent-ember-subtle'),
        },
        border: {
          subtle: withOpacity('--border-subtle'),
          hover: withOpacity('--border-hover'),
          specular: withOpacity('--border-specular'),
          contrast: withOpacity('--border-mix-contrast'),
        },
        mix: {
          bg: withOpacity('--mix-anchor-bg'),
          border: withOpacity('--mix-anchor-border'),
          text: withOpacity('--mix-anchor-text'),
          muted: withOpacity('--mix-anchor-muted'),
        },
        palette: {
          obsidian: 'var(--palette-obsidian)',
          graphite: 'var(--palette-graphite)',
          ivory: 'var(--palette-ivory)',
          steel: 'var(--palette-steel)',
          electricOrange: 'var(--palette-electric-orange)',
          midnightBlue: 'var(--palette-midnight-blue)',
          oxblood: 'var(--palette-oxblood)',
        },
      },
      fontFamily: {
        poppins: ['var(--font-poppins)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'specular-top': 'inset 0 1px 0 0 var(--border-specular)',
        'ember-glow': '0 0 25px var(--accent-ember-glow)',
        'titanium-card': '0 8px 32px 0 rgba(0, 0, 0, 0.36)',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'marquee-reverse': {
          '0%': { transform: 'translateX(-50%)' },
          '100%': { transform: 'translateX(0%)' },
        },
        'marquee-ltr': {
          '0%': { transform: 'translate3d(-50%, 0, 0)' },
          '100%': { transform: 'translate3d(0%, 0, 0)' },
        },
      },
      animation: {
        marquee: 'marquee 35s linear infinite',
        'marquee-mid': 'marquee 22s linear infinite',
        'marquee-reverse': 'marquee-reverse 35s linear infinite',
        'marquee-reverse-mid': 'marquee-reverse 26s linear infinite',
        'marquee-ltr': 'marquee-ltr 28s linear infinite',
      },
    },
  },
  plugins: [],
} as unknown as Config;

export default config;
