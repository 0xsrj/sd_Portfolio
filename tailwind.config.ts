import type { Config } from 'tailwindcss';

const config: Config = {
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
          subtle: 'var(--bg-canvas-subtle)',
        },
        surface: {
          DEFAULT: 'var(--bg-surface)',
          elevated: 'var(--bg-surface-elevated)',
          sunken: 'var(--bg-surface-sunken)',
        },
        glass: {
          DEFAULT: 'var(--bg-glass)',
          heavy: 'var(--bg-glass-heavy)',
        },
        text: {
          primary: 'var(--text-primary)',
          secondary: 'var(--text-secondary)',
          muted: 'var(--text-muted)',
          inverse: 'var(--text-inverse)',
        },
        orange: {
          action: 'var(--accent-orange)',
          hover: 'var(--accent-orange-hover)',
          soft: 'var(--accent-orange-soft)',
          ember: 'var(--accent-ember-glow)',
          subtle: 'var(--accent-ember-subtle)',
        },
        border: {
          subtle: 'var(--border-subtle)',
          hover: 'var(--border-hover)',
          specular: 'var(--border-specular)',
          contrast: 'var(--border-mix-contrast)',
        },
        mix: {
          bg: 'var(--mix-anchor-bg)',
          border: 'var(--mix-anchor-border)',
          text: 'var(--mix-anchor-text)',
          muted: 'var(--mix-anchor-muted)',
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
};

export default config;
