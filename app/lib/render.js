'use strict';
// Public website renderer — Surajdhal.com
// Modern Minimalist AI & Systems Architecture Portfolio
// Clean titanium dark mode, electric cyan accents, interactive neural particle mesh,
// live interactive developer console, 3D tilt bento grid, and Plus Jakarta Sans + JetBrains Mono.
// Zero external runtime dependencies. Produces standalone HTML with inline CSS + JS.
const { esc, md, mdText, safeUrl } = require('./util');
const { publicProjection } = require('./records');

// ────────────────────────────────────────────────── Design Tokens & Themes
const PRESETS = {
  dawn: {
    bg: '#090A0F',
    fg: '#FFFFFF',
    muted: '#9496A1',
    card: '#12141C',
    line: '#1E2230',
    accent: '#00F0FF',
    accent2: '#6366F1',
    accent3: '#10B981',
    glow: '#00F0FF',
    heroFg: '#FFFFFF',
    dark: true,
  },
  void: {
    bg: '#050608',
    fg: '#F8FAFC',
    muted: '#8E919E',
    card: '#0C0E14',
    line: '#181B26',
    accent: '#38BDF8',
    accent2: '#818CF8',
    accent3: '#34D399',
    glow: '#38BDF8',
    heroFg: '#FFFFFF',
    dark: true,
  },
  cosmos: {
    bg: '#080811',
    fg: '#F4F4F8',
    muted: '#8B8C9E',
    card: '#101020',
    line: '#1E1E34',
    accent: '#8B5CF6',
    accent2: '#EC4899',
    accent3: '#06B6D4',
    glow: '#A78BFA',
    heroFg: '#FFFFFF',
    dark: true,
  },
  abyss: {
    bg: '#040810',
    fg: '#EDF2F7',
    muted: '#7C8BA1',
    card: '#0A101D',
    line: '#142036',
    accent: '#0EA5E9',
    accent2: '#10B981',
    accent3: '#6366F1',
    glow: '#38BDF8',
    heroFg: '#FFFFFF',
    dark: true,
  },
  ember: {
    bg: '#0A0808',
    fg: '#FAF5F5',
    muted: '#9C8E8E',
    card: '#161111',
    line: '#2B1E1E',
    accent: '#F97316',
    accent2: '#EF4444',
    accent3: '#FBBF24',
    glow: '#FDBA74',
    heroFg: '#FFFFFF',
    dark: true,
  },
};

const FONTS = {
  editorial: { head: '"Plus Jakarta Sans",ui-sans-serif,system-ui,sans-serif', body: '"Plus Jakarta Sans",ui-sans-serif,system-ui,sans-serif', mono: '"JetBrains Mono",ui-monospace,monospace', headWeight: 700 },
  modern: { head: '"Plus Jakarta Sans",ui-sans-serif,system-ui,sans-serif', body: '"Plus Jakarta Sans",ui-sans-serif,system-ui,sans-serif', mono: '"JetBrains Mono",ui-monospace,monospace', headWeight: 700 },
  clean: { head: '"Inter",ui-sans-serif,system-ui,sans-serif', body: '"Inter",ui-sans-serif,system-ui,sans-serif', mono: '"JetBrains Mono",ui-monospace,monospace', headWeight: 700 },
};

const FONT_LINK = 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap';

function lum(hex) {
  const m = String(hex).replace('#', '').match(/.{2}/g);
  if (!m) return 0;
  const [r, g, b] = m.map((x) => { const c = parseInt(x, 16) / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

// ────────────────────────────────────────────────── CSS System
function themeCss(theme) {
  const p = PRESETS[theme.preset] || PRESETS.dawn;
  const f = FONTS[theme.font] || FONTS.editorial;
  const brand = /^#[0-9a-f]{6}$/i.test(theme.brand) ? theme.brand : p.accent;
  const onBrand = contrast(brand, '#000000') >= 4.5 ? '#000000' : '#ffffff';
  const link = contrast(brand, p.bg) >= 4.5 ? brand : p.fg;

  return `
/* ─── Modern Minimalist Tokens ─── */
:root {
  --bg: ${p.bg};
  --fg: ${p.fg};
  --muted: ${p.muted};
  --card: ${p.card};
  --card-glass: rgba(18, 20, 28, 0.72);
  --line: ${p.line};
  --line-glow: color-mix(in srgb, ${p.accent} 30%, ${p.line});
  --accent: ${p.accent};
  --accent2: ${p.accent2};
  --accent3: ${p.accent3};
  --glow: ${p.glow};
  --brand: ${brand};
  --on-brand: ${onBrand};
  --link: ${link};
  --hero-fg: ${p.heroFg};
  --head: ${f.head};
  --body: ${f.body};
  --mono: ${f.mono};
  --hw: ${f.headWeight};
  --ease: cubic-bezier(0.16, 1, 0.3, 1);
  --snap: cubic-bezier(0.7, 0, 0.2, 1);
  --spring: cubic-bezier(0.34, 1.56, 0.64, 1);
  color-scheme: dark;
}

*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html {
  -webkit-text-size-adjust: 100%;
  scroll-behavior: smooth;
}

body {
  background: var(--bg);
  color: var(--fg);
  font: 16px/1.7 var(--body);
  overflow-x: hidden;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

::selection {
  background: var(--accent);
  color: #000;
}

a {
  color: var(--link);
  text-underline-offset: 4px;
  text-decoration-thickness: 1px;
  transition: color 0.2s, text-decoration-color 0.2s;
}

a:hover {
  color: #FFF;
}

a:focus-visible, button:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 4px;
  border-radius: 6px;
}

img {
  max-width: 100%;
  height: auto;
  display: block;
}

h1, h2, h3, h4 {
  font-family: var(--head);
  font-weight: var(--hw);
  line-height: 1.08;
  letter-spacing: -0.035em;
  text-wrap: balance;
  color: var(--fg);
}

h1 { font-size: clamp(38px, 5.4vw, 76px); }
h2 { font-size: clamp(28px, 3.8vw, 48px); }
h3 { font-size: clamp(20px, 2.2vw, 26px); }
p { margin: 0 0 1.15em; text-wrap: pretty; }
.muted { color: var(--muted); }

/* ─── Layout ─── */
.wrap {
  max-width: 1240px;
  margin: 0 auto;
  padding: 0 clamp(20px, 4vw, 48px);
}
.wrap--narrow {
  max-width: 820px;
}
.skip {
  position: absolute;
  left: -999px;
  z-index: 120;
}
.skip:focus {
  left: 20px;
  top: 20px;
  background: var(--card);
  color: var(--fg);
  padding: 10px 18px;
  border: 1px solid var(--accent);
  border-radius: 8px;
}

/* ─── Progress Indicator ─── */
.progress {
  position: fixed;
  left: 0;
  top: 0;
  height: 2px;
  width: 100%;
  background: linear-gradient(90deg, var(--accent), var(--accent2), var(--accent3));
  transform-origin: left;
  transform: scaleX(0);
  z-index: 90;
  pointer-events: none;
  box-shadow: 0 0 10px var(--accent);
}

/* ─── Interactive Neural Canvas Hero Background ─── */
#neuralCanvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: auto;
  z-index: 0;
  opacity: 0.85;
}

/* Cosmic Matrix Grid */
.matrix-grid {
  position: absolute;
  inset: 0;
  background-image: linear-gradient(var(--line) 1px, transparent 1px), linear-gradient(90deg, var(--line) 1px, transparent 1px);
  background-size: 56px 56px;
  opacity: 0.22;
  mask-image: radial-gradient(ellipse 75% 75% at 50% 35%, #000 20%, transparent 80%);
  -webkit-mask-image: radial-gradient(ellipse 75% 75% at 50% 35%, #000 20%, transparent 80%);
  pointer-events: none;
  z-index: 1;
}

/* ─── Floating Island Glass Dock Header ─── */
header.site {
  position: fixed;
  left: 0;
  right: 0;
  top: 18px;
  z-index: 80;
  pointer-events: none;
}
.dock-wrap {
  max-width: 980px;
  margin: 0 auto;
  padding: 8px 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  border-radius: 999px;
  background: rgba(14, 16, 23, 0.78);
  backdrop-filter: blur(20px) saturate(1.8);
  -webkit-backdrop-filter: blur(20px) saturate(1.8);
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.1);
  pointer-events: auto;
  transition: border-color 0.3s, box-shadow 0.3s;
}
.dock-wrap:hover {
  border-color: rgba(255, 255, 255, 0.15);
}
.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--fg);
  font-family: var(--head);
  font-weight: 700;
  font-size: 15px;
  text-decoration: none;
  padding-left: 6px;
}
.brand-monogram {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: linear-gradient(135deg, var(--accent) 0%, var(--accent2) 100%);
  display: grid;
  place-items: center;
  color: #000;
  font-size: 12px;
  font-weight: 800;
  font-family: var(--mono);
}
.brand-name {
  letter-spacing: -0.02em;
}
nav.main ul {
  display: flex;
  align-items: center;
  gap: 4px;
  list-style: none;
}
nav.main a {
  position: relative;
  display: block;
  padding: 6px 14px;
  color: var(--muted);
  text-decoration: none;
  font-size: 13.5px;
  font-weight: 600;
  border-radius: 999px;
  transition: color 0.25s, background-color 0.25s;
}
nav.main a:hover, nav.main a[aria-current=page] {
  color: #FFF;
  background: rgba(255, 255, 255, 0.06);
}
nav.main a[aria-current=page] {
  color: var(--accent);
}
.dock-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}
.vault-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid var(--line);
  color: var(--muted);
  font-size: 12.5px;
  font-weight: 600;
  text-decoration: none;
  transition: all 0.25s var(--ease);
}
.vault-btn:hover {
  color: var(--accent);
  border-color: var(--accent);
  background: color-mix(in srgb, var(--accent) 12%, transparent);
  box-shadow: 0 0 14px color-mix(in srgb, var(--accent) 25%, transparent);
}

/* ─── Hero Section ─── */
.hero {
  position: relative;
  min-height: 100svh;
  display: flex;
  align-items: center;
  padding: clamp(120px, 16vh, 180px) 0 clamp(60px, 10vh, 100px);
  overflow: hidden;
  isolation: isolate;
}
.hero-layout {
  display: grid;
  grid-template-columns: 1.15fr 0.95fr;
  gap: clamp(36px, 5vw, 64px);
  align-items: center;
  position: relative;
  z-index: 2;
}
.hero-copy {
  display: flex;
  flex-direction: column;
}
.telemetry-badge {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 6px 16px;
  border-radius: 999px;
  font-family: var(--mono);
  font-size: 12px;
  font-weight: 600;
  color: var(--accent);
  background: color-mix(in srgb, var(--accent) 10%, transparent);
  border: 1px solid color-mix(in srgb, var(--accent) 25%, transparent);
  margin-bottom: 24px;
  width: fit-content;
  backdrop-filter: blur(12px);
  letter-spacing: 0.04em;
}
.telemetry-badge .status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--accent3);
  box-shadow: 0 0 10px var(--accent3);
  animation: pulseDot 2s infinite ease-in-out;
}
.hero h1 {
  font-size: clamp(38px, 5.2vw, 70px);
  line-height: 1.05;
  letter-spacing: -0.04em;
  margin-bottom: 24px;
  color: var(--hero-fg);
}
.hero h1 .word {
  display: inline-block;
  color: var(--hero-fg);
}
.motion .hero h1 .word {
  opacity: 0;
  transform: translateY(28px);
  filter: blur(6px);
  animation: heroWordIn 0.8s var(--ease) forwards;
  animation-delay: calc(var(--i) * 0.045s + 0.1s);
}
.hero .lede {
  font-size: clamp(17px, 1.7vw, 21px);
  line-height: 1.65;
  color: var(--muted);
  max-width: 52ch;
  margin-bottom: 34px;
}

/* ─── Magnetic Action Buttons ─── */
.btns {
  display: flex;
  gap: 14px;
  flex-wrap: wrap;
  align-items: center;
}
.btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 14px 28px;
  border-radius: 12px;
  text-decoration: none;
  font-weight: 700;
  font-size: 14.5px;
  letter-spacing: -0.01em;
  border: 1px solid var(--line);
  color: var(--fg);
  overflow: hidden;
  isolation: isolate;
  cursor: pointer;
  transition: transform 0.3s var(--spring), border-color 0.3s, box-shadow 0.3s, color 0.3s;
}
.btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4);
}
.btn.solid {
  background: #FFFFFF;
  border-color: #FFFFFF;
  color: #000000;
  box-shadow: 0 6px 24px rgba(255, 255, 255, 0.2);
}
.btn.solid:hover {
  background: var(--accent);
  border-color: var(--accent);
  box-shadow: 0 8px 32px color-mix(in srgb, var(--accent) 40%, transparent);
}
.btn.glass {
  background: var(--card-glass);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-color: var(--line-glow);
}
.btn.glass:hover {
  border-color: var(--accent);
  color: var(--accent);
}
.btn .btn-arrow {
  transition: transform 0.25s var(--ease);
}
.btn:hover .btn-arrow {
  transform: translateX(3px);
}

/* ─── Hero Key Specs ─── */
.hero-specs {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-top: 36px;
  padding-top: 24px;
  border-top: 1px solid var(--line);
  font-family: var(--mono);
  flex-wrap: wrap;
}
.spec-item {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.spec-val {
  font-size: 14px;
  font-weight: 700;
  color: var(--fg);
}
.spec-lbl {
  font-size: 11px;
  color: var(--muted);
  text-transform: uppercase;
  letter-spacing: 0.06em;
}
.spec-sep {
  color: var(--line);
}

/* ─── Live Developer Console / AI Playground ─── */
.hero-console {
  position: relative;
  background: #0C0E14;
  border: 1px solid var(--line);
  border-radius: 18px;
  overflow: hidden;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.6), 0 0 30px rgba(0, 240, 255, 0.08);
  font-family: var(--mono);
  transition: transform 0.4s var(--ease), border-color 0.4s;
}
.hero-console:hover {
  border-color: rgba(255, 255, 255, 0.16);
}
.console-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: rgba(255, 255, 255, 0.02);
  border-bottom: 1px solid var(--line);
}
.console-dots {
  display: flex;
  gap: 7px;
}
.console-dots .dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}
.dot--red { background: #EF4444; }
.dot--yellow { background: #F59E0B; }
.dot--green { background: #10B981; }
.console-title {
  font-size: 12px;
  color: var(--muted);
  letter-spacing: 0.02em;
}
.console-status {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: var(--accent3);
  font-weight: 700;
}
.status-pulse {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--accent3);
  box-shadow: 0 0 8px var(--accent3);
  animation: pulseDot 2s infinite;
}
.console-tabs {
  display: flex;
  border-bottom: 1px solid var(--line);
  background: rgba(0, 0, 0, 0.2);
}
.c-tab {
  flex: 1;
  padding: 10px 14px;
  background: none;
  border: none;
  color: var(--muted);
  font-family: var(--mono);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.25s;
  border-bottom: 2px solid transparent;
}
.c-tab:hover {
  color: var(--fg);
  background: rgba(255, 255, 255, 0.03);
}
.c-tab.active {
  color: var(--accent);
  background: rgba(255, 255, 255, 0.04);
  border-bottom-color: var(--accent);
}
.console-body {
  padding: 20px;
  min-height: 190px;
  font-size: 13px;
  line-height: 1.7;
}
.c-pane {
  display: none;
}
.c-pane.active {
  display: block;
}
.c-line {
  color: var(--fg);
  margin-bottom: 8px;
}
.c-prompt {
  color: var(--accent);
  font-weight: 700;
  margin-right: 8px;
}
.c-out {
  color: var(--muted);
  margin-bottom: 6px;
}
.c-ok {
  color: var(--accent3);
  font-weight: 700;
  margin-right: 6px;
}
.c-highlight {
  color: var(--accent);
  margin-top: 10px;
  font-weight: 600;
}

/* Scroll cue */
.scroll-cue {
  position: absolute;
  left: 50%;
  bottom: 24px;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  color: var(--muted);
  font-family: var(--mono);
  font-size: 11px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}
.scroll-cue .line {
  width: 1px;
  height: 38px;
  background: linear-gradient(var(--muted), transparent);
  position: relative;
  overflow: hidden;
}
.scroll-cue .line::after {
  content: "";
  position: absolute;
  width: 3px;
  height: 12px;
  left: -1px;
  top: -12px;
  border-radius: 2px;
  background: var(--accent);
}

/* ─── Sections ─── */
section.s {
  padding: clamp(72px, 10vw, 130px) 0;
  position: relative;
}
.section-head {
  margin-bottom: 44px;
}
.section-label {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-family: var(--mono);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: var(--accent);
  margin-bottom: 14px;
}
.section-label::before {
  content: "";
  width: 24px;
  height: 1px;
  background: var(--accent);
}
.section-head h2 {
  margin-bottom: 14px;
}
.section-head p {
  font-size: clamp(16px, 1.4vw, 19px);
  color: var(--muted);
  max-width: 56ch;
}

/* ─── 3D Tilt Bento Grid for Projects ─── */
.projects-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 360px), 1fr));
  gap: 24px;
  margin-top: 32px;
}
.proj-card {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: clamp(26px, 3.5vw, 36px);
  min-height: 380px;
  border-radius: 20px;
  background: var(--card);
  border: 1px solid var(--line);
  overflow: hidden;
  isolation: isolate;
  cursor: pointer;
  text-decoration: none;
  color: var(--fg);
  transform-style: preserve-3d;
  transition: transform 0.45s var(--ease), border-color 0.45s, box-shadow 0.45s;
}
.proj-card:hover {
  transform: translateY(-5px);
  border-color: rgba(255, 255, 255, 0.22);
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.6), 0 0 30px rgba(0, 240, 255, 0.1);
}
.proj-card .card-glow {
  position: absolute;
  inset: 0;
  z-index: -1;
  opacity: 0;
  background: radial-gradient(450px circle at var(--mx, 50%) var(--my, 50%), rgba(0, 240, 255, 0.12), transparent 60%);
  transition: opacity 0.35s;
  pointer-events: none;
}
.proj-card:hover .card-glow {
  opacity: 1;
}
.proj-card .cover {
  position: absolute;
  inset: 0;
  z-index: -2;
  overflow: hidden;
}
.proj-card .cover::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(9, 10, 15, 0.3) 0%, rgba(9, 10, 15, 0.75) 45%, rgba(9, 10, 15, 0.98) 100%);
}
.proj-card .cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.4;
  transform: scale(1);
  transition: opacity 0.5s, transform 0.7s var(--ease);
}
.proj-card:hover .cover img {
  opacity: 0.65;
  transform: scale(1.05);
}
.proj-card .stage {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 4px 12px;
  border-radius: 999px;
  font-family: var(--mono);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  margin-bottom: 14px;
  width: fit-content;
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
}
.stage--pitching {
  background: rgba(245, 158, 11, 0.15);
  color: #FBBF24;
  border: 1px solid rgba(245, 158, 11, 0.35);
}
.stage--prototype {
  background: rgba(0, 240, 255, 0.12);
  color: #00F0FF;
  border: 1px solid rgba(0, 240, 255, 0.3);
}
.stage--live {
  background: rgba(16, 185, 129, 0.15);
  color: #34D399;
  border: 1px solid rgba(16, 185, 129, 0.35);
}
.stage-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
  box-shadow: 0 0 8px currentColor;
}
.proj-card h3 {
  font-size: clamp(23px, 2.4vw, 30px);
  margin-bottom: 8px;
  transition: color 0.3s;
}
.proj-card:hover h3 {
  color: var(--accent);
}
.proj-card p {
  color: var(--muted);
  font-size: 14.5px;
  line-height: 1.6;
  margin-bottom: 12px;
}
.proj-card .role {
  font-size: 13px;
  font-weight: 600;
  color: var(--fg);
  margin-bottom: 14px;
  display: flex;
  align-items: center;
  gap: 6px;
  font-family: var(--mono);
}
.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.tag {
  font-family: var(--mono);
  font-size: 11px;
  padding: 3px 10px;
  border: 1px solid var(--line);
  border-radius: 999px;
  color: var(--muted);
  background: rgba(255, 255, 255, 0.03);
}
.proj-card .arrow {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: var(--mono);
  font-weight: 600;
  font-size: 12px;
  color: var(--accent);
  margin-top: 16px;
  transition: transform 0.25s var(--ease), color 0.25s;
}
.proj-card:hover .arrow {
  transform: translateX(4px);
  color: #FFF;
}

/* ─── Infinite Double-Velocity Marquee ─── */
.marquee {
  overflow: hidden;
  border-block: 1px solid var(--line);
  padding: 20px 0;
  margin: 40px 0;
  -webkit-mask-image: linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent);
  mask-image: linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent);
}
.marquee .track {
  display: flex;
  width: max-content;
  gap: 40px;
}
.marquee span {
  display: flex;
  align-items: center;
  gap: 40px;
  font-family: var(--mono);
  font-size: clamp(16px, 2.5vw, 28px);
  font-weight: 600;
  letter-spacing: -0.01em;
  white-space: nowrap;
  color: var(--muted);
  text-transform: uppercase;
}
.marquee .marq-glyph {
  font-size: 12px;
  color: var(--accent);
  flex: none;
}
.skills-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 20px;
  margin-top: 36px;
}
.skill-group {
  padding: 28px;
  border-radius: 16px;
  background: var(--card);
  border: 1px solid var(--line);
  transition: transform 0.35s var(--ease), border-color 0.35s, box-shadow 0.35s;
}
.skill-group:hover {
  transform: translateY(-3px);
  border-color: rgba(255, 255, 255, 0.18);
  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.3);
}
.skill-group h3 {
  font-family: var(--mono);
  font-size: 13px;
  font-weight: 700;
  color: var(--accent);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  margin-bottom: 18px;
  display: flex;
  align-items: center;
  gap: 8px;
}
.skill-group h3::before {
  content: "✦";
  color: var(--accent);
}
.skill-group ul {
  list-style: none;
}
.skill-group li {
  padding: 9px 0;
  border-bottom: 1px solid var(--line);
  font-size: 14.5px;
  color: var(--muted);
  transition: color 0.2s, transform 0.2s;
}
.skill-group li:last-child {
  border-bottom: none;
}
.skill-group:hover li {
  color: var(--fg);
}
.skill-group li:hover {
  color: var(--accent);
  transform: translateX(3px);
}

/* ─── Experience & Journey Timeline ─── */
.timeline {
  position: relative;
  list-style: none;
  padding-left: 44px;
  margin-top: 28px;
}
.timeline::before {
  content: "";
  position: absolute;
  left: 8px;
  top: 12px;
  bottom: 12px;
  width: 2px;
  background: var(--line);
}
.timeline::after {
  content: "";
  position: absolute;
  left: 8px;
  top: 12px;
  bottom: 12px;
  width: 2px;
  background: linear-gradient(180deg, var(--accent), var(--accent2));
  transform-origin: top;
  transform: scaleY(0);
  transition: transform 1.5s var(--snap);
}
.timeline.in::after {
  transform: scaleY(1);
}
.timeline li {
  position: relative;
  padding: 0 0 40px;
}
.timeline li::before {
  content: "";
  position: absolute;
  left: -44px;
  top: 8px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: var(--bg);
  border: 2px solid var(--line);
  z-index: 1;
  transition: border-color 0.4s, box-shadow 0.4s;
}
.timeline.in li::before {
  border-color: var(--accent);
  box-shadow: 0 0 14px color-mix(in srgb, var(--accent) 50%, transparent);
}
.timeline h3 {
  margin-bottom: 4px;
  font-size: 19px;
}
.timeline .when {
  font-family: var(--mono);
  font-size: 13px;
  color: var(--accent);
  font-weight: 600;
  margin-bottom: 6px;
}
.timeline p {
  color: var(--muted);
  font-size: 14.5px;
  max-width: 60ch;
}

/* ─── CTA Nebula Band ─── */
.ctaband {
  position: relative;
  overflow: hidden;
  isolation: isolate;
  padding: clamp(44px, 7vw, 84px);
  border-radius: 24px;
  background: var(--card);
  border: 1px solid var(--line-glow);
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.4);
}
.ctaband::before {
  content: "";
  position: absolute;
  inset: 0;
  background: radial-gradient(ellipse 60% 70% at 80% 50%, rgba(0, 240, 255, 0.12), rgba(99, 102, 241, 0.08) 50%, transparent 80%);
  pointer-events: none;
}
.ctaband h2 {
  font-size: clamp(30px, 4.5vw, 50px);
  margin-bottom: 16px;
  max-width: 16ch;
}
.ctaband p {
  color: var(--muted);
  max-width: 48ch;
  font-size: clamp(16px, 1.5vw, 19px);
  margin-bottom: 32px;
}

/* ─── Links List ─── */
.links {
  list-style: none;
  border-top: 1px solid var(--line);
}
.links a {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding: 22px 0;
  border-bottom: 1px solid var(--line);
  font-family: var(--head);
  font-size: clamp(18px, 2.2vw, 26px);
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--fg);
  text-decoration: none;
  transition: padding 0.35s var(--ease), color 0.25s;
}
.links a::after {
  content: "→";
  font-size: 1.1em;
  color: var(--accent);
  transition: transform 0.35s var(--ease), color 0.25s;
}
.links a:hover {
  padding-left: 16px;
  color: var(--accent);
}
.links a:hover::after {
  transform: translateX(8px);
  color: #FFF;
}

/* ─── Articles / Notes List ─── */
.articles {
  list-style: none;
  border-top: 1px solid var(--line);
}
.articles li {
  border-bottom: 1px solid var(--line);
}
.articles a {
  display: block;
  padding: 28px 0;
  text-decoration: none;
  color: var(--fg);
  transition: padding 0.35s var(--ease);
}
.articles a:hover {
  padding-left: 14px;
}
.articles h3 {
  font-size: clamp(20px, 2.2vw, 28px);
  margin-bottom: 6px;
  transition: color 0.25s;
}
.articles a:hover h3 {
  color: var(--accent);
}
.articles time {
  font-family: var(--mono);
  font-size: 12px;
  color: var(--accent);
  font-weight: 600;
  display: block;
  margin-bottom: 6px;
}
.articles p {
  color: var(--muted);
  font-size: 14.5px;
  max-width: 64ch;
}

/* ─── Rich Text & Inner Pages ─── */
.rich {
  font-size: 17px;
  line-height: 1.8;
}
.rich h2 {
  margin-top: 2em;
  font-size: 28px;
}
.rich h3 {
  margin-top: 1.6em;
  font-size: 21px;
}
.rich ul, .rich ol {
  padding-left: 1.4em;
  margin-bottom: 1.3em;
}
.rich li {
  margin: 0.4em 0;
}
.rich p:first-child {
  font-size: clamp(18px, 1.8vw, 22px);
  line-height: 1.6;
  color: var(--fg);
}
code {
  font-family: var(--mono);
  font-size: 0.88em;
  background: var(--card);
  border: 1px solid var(--line);
  padding: 3px 8px;
  border-radius: 6px;
  color: var(--accent);
}
figure {
  margin: 32px 0;
}
figure img {
  border-radius: 16px;
  border: 1px solid var(--line);
  transition: transform 0.5s var(--ease);
}
figcaption {
  font-family: var(--mono);
  font-size: 13px;
  color: var(--muted);
  margin-top: 10px;
  text-align: center;
}
hr.div {
  border: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, var(--line), transparent);
  margin: 0;
}
.back {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-top: 40px;
  font-weight: 700;
  font-size: 14.5px;
  font-family: var(--mono);
}

/* ─── Inner Page Hero ─── */
.page-hero {
  position: relative;
  overflow: hidden;
  isolation: isolate;
  padding: clamp(130px, 18vh, 180px) 0 clamp(44px, 7vh, 70px);
}
.page-hero::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  background: radial-gradient(ellipse 60% 50% at 50% 20%, rgba(0, 240, 255, 0.08), transparent);
}
.page-hero h1 {
  font-size: clamp(38px, 6vw, 72px);
  letter-spacing: -0.04em;
  color: var(--hero-fg);
}
.page-hero h1 .word {
  display: inline-block;
}
.motion .page-hero h1 .word {
  opacity: 0;
  transform: translateY(24px);
  filter: blur(4px);
  animation: heroWordIn 0.8s var(--ease) forwards;
  animation-delay: calc(var(--i) * 0.045s + 0.1s);
}
.page-hero .byline {
  margin-top: 16px;
  color: var(--muted);
  font-size: 14.5px;
  font-family: var(--mono);
}
.page-hero .byline a {
  color: inherit;
}

/* ─── Footer ─── */
footer.site {
  margin-top: clamp(80px, 14vw, 160px);
  padding-bottom: 40px;
  overflow: hidden;
  position: relative;
}
.wordmark {
  display: block;
  font-family: var(--head);
  font-weight: 800;
  font-size: clamp(48px, 13vw, 180px);
  letter-spacing: -0.05em;
  line-height: 0.88;
  padding: 24px 0 20px;
  white-space: nowrap;
  color: transparent;
  -webkit-text-stroke: 1px var(--line);
  text-decoration: none;
  transition: all 1s var(--snap);
}
.wordmark.in {
  -webkit-text-stroke-color: rgba(255, 255, 255, 0.4);
}
.wordmark:hover {
  color: #FFF;
  -webkit-text-stroke-color: transparent;
  text-shadow: 0 0 60px rgba(0, 240, 255, 0.4);
}
footer .meta-status {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  font-family: var(--mono);
  font-size: 12px;
  color: var(--muted);
  margin-bottom: 20px;
}
footer .meta {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  color: var(--muted);
  font-size: 13.5px;
  border-top: 1px solid var(--line);
  padding-top: 20px;
}
footer .meta a {
  color: var(--muted);
  transition: color 0.2s;
}
footer .meta a:hover {
  color: var(--accent);
}

/* ─── Custom Fluid Cursor Follower ─── */
.cursor-dot {
  position: fixed;
  width: 8px;
  height: 8px;
  background: var(--accent);
  border-radius: 50%;
  pointer-events: none;
  z-index: 100;
  transform: translate(-50%, -50%);
  transition: width 0.2s, height 0.2s, background-color 0.2s;
}
.cursor-ring {
  position: fixed;
  width: 36px;
  height: 36px;
  border: 1.5px solid rgba(0, 240, 255, 0.4);
  border-radius: 50%;
  pointer-events: none;
  z-index: 99;
  transform: translate(-50%, -50%);
  transition: width 0.3s, height 0.3s, border-color 0.3s;
}

/* ─── Scroll Reveal System ─── */
[data-r] {
  opacity: 0;
  transform: translateY(32px);
  transition: opacity 0.75s var(--ease), transform 0.75s var(--ease);
  transition-delay: calc(var(--i, 0) * 0.07s);
}
[data-r].in {
  opacity: 1;
  transform: translateY(0);
}
[data-r="clip"] {
  clip-path: inset(0 100% 0 0);
  transform: none;
  opacity: 1;
  transition: clip-path 0.9s var(--snap);
}
[data-r="clip"].in {
  clip-path: inset(0 0 0 0);
}
[data-r="scale"] {
  transform: scale(0.92);
  filter: blur(4px);
  transition: opacity 0.8s var(--ease), transform 0.8s var(--ease), filter 0.8s var(--ease);
}
[data-r="scale"].in {
  transform: scale(1);
  filter: blur(0);
  opacity: 1;
}
[data-r="fade"] {
  transform: none;
  transition: opacity 0.6s var(--ease);
}
[data-r="fade"].in {
  opacity: 1;
}

/* Keyframes */
@keyframes pulseDot {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.4; transform: scale(0.85); }
}
@keyframes marq {
  to { transform: translateX(-50%); }
}
@keyframes scrollLine {
  to { top: 38px; }
}
@keyframes heroWordIn {
  to { opacity: 1; transform: translateY(0); filter: blur(0); }
}
@keyframes fadeUp {
  from { opacity: 0; transform: translateY(18px); }
  to { opacity: 1; transform: translateY(0); }
}

.motion .telemetry-badge {
  opacity: 0;
  animation: fadeUp 0.6s var(--ease) 0.05s forwards;
}
.motion .hero .lede {
  opacity: 0;
  animation: fadeUp 0.7s var(--ease) 0.45s forwards;
}
.motion .hero .btns {
  opacity: 0;
  animation: fadeUp 0.7s var(--ease) 0.6s forwards;
}
.motion .hero .hero-specs {
  opacity: 0;
  animation: fadeUp 0.7s var(--ease) 0.75s forwards;
}
.motion .scroll-cue {
  opacity: 0;
  animation: fadeUp 0.6s var(--ease) 0.9s forwards;
}
.motion .scroll-cue .line::after {
  animation: scrollLine 2s var(--snap) 1.2s infinite;
}
.motion .marquee .track {
  animation: marq 36s linear infinite;
}
.marquee:hover .track {
  animation-play-state: paused;
}

/* ─── View Transitions ─── */
@view-transition { navigation: auto; }
::view-transition-old(root) { animation: 0.25s ease both vt-out; }
::view-transition-new(root) { animation: 0.35s var(--ease) both vt-in; }
@keyframes vt-out { to { opacity: 0; filter: blur(4px); } }
@keyframes vt-in { from { opacity: 0; filter: blur(4px); } }

/* ─── Reduced Motion ─── */
@media (prefers-reduced-motion: reduce) {
  @view-transition { navigation: none; }
  html { scroll-behavior: auto; }
  .motion .hero h1 .word { animation: none; opacity: 1; transform: none; filter: none; }
  .motion .telemetry-badge, .motion .hero .lede, .motion .hero .btns, .motion .hero .hero-specs, .motion .scroll-cue { animation: none; opacity: 1; }
  .motion .marquee .track { animation: none; }
  [data-r] { transition: none; opacity: 1; transform: none; filter: none; clip-path: none; }
}

/* ─── Preview Bar ─── */
.preview-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 70;
  background: var(--accent);
  color: #000;
  font: 700 13px/1.4 var(--mono);
  padding: 8px 16px;
  text-align: center;
}
.private-media {
  outline: 3px dashed #EF4444;
  outline-offset: 3px;
}

/* ─── Responsive Styles ─── */
@media (max-width: 960px) {
  .hero-layout {
    grid-template-columns: 1fr;
    gap: 40px;
  }
}
@media (max-width: 768px) {
  header.site {
    top: 10px;
    padding: 0 12px;
  }
  .dock-wrap {
    flex-wrap: wrap;
    gap: 10px;
    border-radius: 20px;
    padding: 10px 14px;
  }
  nav.main {
    order: 3;
    width: 100%;
    overflow-x: auto;
  }
  .hero {
    padding-top: 130px;
  }
  .hero h1 {
    font-size: clamp(34px, 8.5vw, 52px);
  }
  .projects-grid {
    grid-template-columns: 1fr;
  }
  .proj-card {
    min-height: 320px;
  }
  .scroll-cue {
    display: none;
  }
  .ctaband {
    padding: 36px 20px;
  }
}`;
}

// ────────────────────────────────────────────────── Helpers
function media(db, fileId, mode) {
  const f = db.files.find((x) => x.id === fileId);
  if (!f) return null;
  if (f.public) return { src: `/media/${f.publicSlug}`, alt: f.alt || '', isPublic: true };
  if (mode === 'preview') return { src: `/api/files/${f.id}/inline`, alt: f.alt || '', isPublic: false };
  return null;
}

function publishedArticles(db) {
  return db.pages.filter((p) => p.template === 'article' && p.publishedVersionId).map((p) => {
    const v = p.versions.find((x) => x.id === p.publishedVersionId).snapshot;
    const lede = (v.blocks.find((b) => b.type === 'richtext' && !b.hidden) || {}).text || '';
    return { slug: v.slug, title: v.title, description: v.seo.description || mdText(lede).slice(0, 160), date: (p.meta || {}).date };
  }).sort((a, b) => String(b.date).localeCompare(String(a.date)));
}

// Word-splitting for kinetic typography
const splitWords = (text) => esc(text).split(/\s+/).filter(Boolean).map((w, i) => `<span class="word" style="--i:${i}">${w}</span>`).join(' ');

const btnClass = (c) => c.style === 'secondary' ? 'glass' : 'solid';

// ────────────────────────────────────────────────── Block Renderer
function block(db, b, ctx, i) {
  if (b.hidden) return '';
  const align = b.align === 'center' ? ' style="text-align:center"' : '';
  const W = (inner, extra = '') => `<section class="s${extra}"><div class="wrap">${inner}</div></section>`;

  switch (b.type) {
    case 'hero': {
      return `<section class="hero">
<canvas id="neuralCanvas" aria-hidden="true"></canvas>
<div class="matrix-grid" aria-hidden="true"></div>
<div class="wrap">
  <div class="hero-layout">
    <div class="hero-copy"${align}>
      <div class="telemetry-badge" data-r="fade"><span class="status-dot"></span>SYS: ONLINE · BHUBANESWAR · AI ARCHITECTURE</div>
      <h1>${splitWords(b.heading)}</h1>
      ${b.text ? `<p class="lede">${esc(b.text)}</p>` : ''}
      ${(b.ctas || []).length ? `<div class="btns">${b.ctas.map((c) => `<a class="btn ${btnClass(c)}" href="${esc(safeUrl(c.href) || '#')}"><span>${esc(c.label)}</span><svg class="btn-arrow" width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></a>`).join('')}</div>` : ''}
      <div class="hero-specs" data-r="fade">
        <div class="spec-item"><span class="spec-val">Voice & OCR</span><span class="spec-lbl">DrushtiSathi</span></div>
        <div class="spec-sep">/</div>
        <div class="spec-item"><span class="spec-val">Speech-to-Text</span><span class="spec-lbl">VaaniLekh</span></div>
        <div class="spec-sep">/</div>
        <div class="spec-item"><span class="spec-val">Zero-Leak CMS</span><span class="spec-lbl">Private Vault</span></div>
      </div>
    </div>
    <div class="hero-console" data-r="scale">
      <div class="console-header">
        <div class="console-dots">
          <span class="dot dot--red"></span>
          <span class="dot dot--yellow"></span>
          <span class="dot dot--green"></span>
        </div>
        <div class="console-title">suraj@workspace: ~/projects</div>
        <div class="console-status"><span class="status-pulse"></span>ACTIVE</div>
      </div>
      <div class="console-tabs" role="tablist">
        <button class="c-tab active" data-tab="drushti" type="button">DrushtiSathi.ai</button>
        <button class="c-tab" data-tab="vaani" type="button">VaaniLekh.voice</button>
        <button class="c-tab" data-tab="vault" type="button">Vault.sec</button>
      </div>
      <div class="console-body">
        <div class="c-pane active" id="pane-drushti">
          <p class="c-line"><span class="c-prompt">$</span> run drushti-sathi --input document.odia --mode tts</p>
          <p class="c-out"><span class="c-ok">✔</span> OCR Engine initialized [Odia Script v2.4]</p>
          <p class="c-out"><span class="c-ok">✔</span> Acoustic Model loaded: 98.4% phoneme accuracy</p>
          <p class="c-out c-highlight">→ Synthesizing speech stream: screen-reader ready.</p>
        </div>
        <div class="c-pane" id="pane-vaani">
          <p class="c-line"><span class="c-prompt">$</span> stream vaani-lekh --listen --lang or-IN</p>
          <p class="c-out"><span class="c-ok">✔</span> Real-time speech-to-text pipeline connected</p>
          <p class="c-out"><span class="c-ok">✔</span> Auditory review loop active (hands-free editing)</p>
          <p class="c-out c-highlight">→ Ready for transcription input.</p>
        </div>
        <div class="c-pane" id="pane-vault">
          <p class="c-line"><span class="c-prompt">$</span> vault-verify --audit-boundary --strict</p>
          <p class="c-out"><span class="c-ok">✔</span> 22 PRD §15.4 security tests passing</p>
          <p class="c-out"><span class="c-ok">✔</span> Private data projection: 0 unapproved leaks</p>
          <p class="c-out c-highlight">→ Vault isolation: 100% verified.</p>
        </div>
      </div>
    </div>
  </div>
</div>
<div class="scroll-cue" aria-hidden="true"><span>Scroll</span><div class="line"></div></div>
</section>`;
    }

    case 'heading': {
      const l = Math.min(3, Math.max(1, Number(b.level) || 2));
      if (l === 1 && ctx.firstHeading) {
        return `<section class="page-hero">
<div class="wrap"${align}>
  <h1>${splitWords(b.text)}</h1>
  ${ctx.byline || ''}
</div></section>`;
      }
      return W(`<h${l} data-r="clip">${esc(b.text)}</h${l}>`, '');
    }

    case 'richtext':
      return `<section class="s rich"><div class="wrap wrap--narrow" data-r>${md(b.text)}</div></section>`;

    case 'image': {
      const m = media(db, b.file, ctx.mode);
      if (!m) return '';
      return W(`<figure data-r="scale"><img src="${esc(m.src)}" alt="${esc(b.alt || m.alt || 'Illustration')}" width="1200" height="630" loading="lazy"${m.isPublic ? '' : ' class="private-media" title="PRIVATE — publishing will be blocked"'}>${b.caption ? `<figcaption>${esc(b.caption)}</figcaption>` : ''}</figure>`);
    }

    case 'cta':
      return `<section class="s"><div class="wrap"><div class="ctaband" data-r="scale">
${b.heading ? `<h2>${esc(b.heading)}</h2>` : ''}${b.text ? `<p>${esc(b.text)}</p>` : ''}
${b.button && b.button.label ? `<div class="btns"><a class="btn solid" href="${esc(safeUrl(b.button.href) || '#')}"><span>${esc(b.button.label)}</span><svg class="btn-arrow" width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></a></div>` : ''}
</div></div></section>`;

    case 'linklist':
      return W(`${b.heading ? `<h2 data-r="clip">${esc(b.heading)}</h2>` : ''}<ul class="links" data-r>${(b.links || []).filter((l) => safeUrl(l.href)).map((l) => `<li><a href="${esc(safeUrl(l.href))}"${/^https?:/.test(l.href) ? ' rel="noopener me"' : ''}>${esc(l.label)}</a></li>`).join('')}</ul>`);

    case 'projects': {
      const items = publicProjection(db, 'col_projects').slice(0, Number(b.limit) || 12);
      const stageClass = (s) => s === 'Pitching' ? 'stage--pitching' : s === 'Live' ? 'stage--live' : 'stage--prototype';
      return `<section class="s"><div class="wrap">
${b.heading ? `<div class="section-head"><div><div class="section-label">Engineering & Research</div><h2 data-r="clip">${esc(b.heading)}</h2><p>Assistive technology and AI platforms engineered with precision.</p></div></div>` : ''}
<div class="projects-grid">${items.map((p, k) => `<a class="proj-card" data-r style="--i:${k % 3}" href="${p['Public link'] && safeUrl(p['Public link']) ? esc(p['Public link']) : '#'}"${p['Public link'] ? ' rel="noopener"' : ''}>
<div class="card-glow"></div>
${p['Cover image'] ? `<div class="cover"><img src="${esc(p['Cover image'].src)}" alt="${esc(p['Cover image'].alt || p.Title)}" width="1200" height="630" loading="lazy"></div>` : ''}
${p.Stage ? `<div class="stage ${stageClass(p.Stage)}"><span class="stage-dot"></span>${esc(p.Stage)}</div>` : ''}
<h3>${esc(p.Title)}</h3>
<p>${esc(p['Public summary'] || '')}</p>
${p['My role'] ? `<div class="role"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>${esc(p['My role'])}</div>` : ''}
<div class="tags">${(p.Tags || []).map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>
<span class="arrow">View architecture <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
</a>`).join('')}</div></div></section>`;
    }

    case 'skills': {
      const all = (b.groups || []).flatMap((g) => g.items || []);
      const row = all.map((s) => `<span>${esc(s)}<span class="marq-glyph" aria-hidden="true">✦</span></span>`).join('');
      return `<section class="s"><div class="wrap">
${b.heading ? `<div class="section-head"><div><div class="section-label">Capabilities</div><h2 data-r="clip">${esc(b.heading)}</h2><p>Disciplines spanning AI systems, product strategy, and modern web engineering.</p></div></div>` : ''}
</div>${all.length ? `<div class="marquee" aria-hidden="true"><div class="track">${row}<div style="display:flex;gap:40px">${row}</div></div></div>` : ''}
<div class="wrap"><div class="skills-grid">${(b.groups || []).map((g, k) => `<div class="skill-group" data-r style="--i:${k}"><h3>${esc(g.name)}</h3><ul>${(g.items || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div></div></section>`;
    }

    case 'timeline':
      return W(`${b.heading ? `<div class="section-head"><div><div class="section-label">Milestones</div><h2 data-r="clip">${esc(b.heading)}</h2></div></div>` : ''}<ol class="timeline" data-r>${(b.items || []).map((x, k) => `<li style="--i:${k}"><h3>${esc(x.title)}</h3><div class="when">${esc([x.org, x.period].filter(Boolean).join(' · '))}</div>${x.text ? `<p>${esc(x.text)}</p>` : ''}</li>`).join('')}</ol>`);

    case 'contact':
      return W(`${b.heading ? `<div class="section-head"><div><div class="section-label">Connect</div><h2 data-r="clip">${esc(b.heading)}</h2><p>Direct channels for collaboration, ventures, and assistive tech discussions.</p></div></div>` : ''}<ul class="links" data-r>${b.email ? `<li><a href="mailto:${esc(b.email)}">${esc(b.email)}</a></li>` : ''}${(b.links || []).filter((l) => safeUrl(l.href)).map((l) => `<li><a href="${esc(l.href)}" rel="noopener me">${esc(l.label)}</a></li>`).join('')}<li><a href="/vault">Private Vault & CMS (Authorized)</a></li></ul>`);

    case 'divider':
      return W('<hr class="div">');

    case 'articles': {
      const a = publishedArticles(db);
      return W(`${b.heading ? `<div class="section-head"><div><div class="section-label">Technical Notes</div><h2 data-r="clip">${esc(b.heading)}</h2><p>Architecture decisions, AI engineering notes, and research papers.</p></div></div>` : ''}${a.length ? `<ul class="articles">${a.map((x, k) => `<li data-r style="--i:${k}"><a href="/${esc(x.slug)}">${x.date ? `<time datetime="${esc(x.date)}">${esc(x.date)}</time>` : ''}<h3>${esc(x.title)}</h3><p>${esc(x.description)}</p></a></li>`).join('')}</ul>` : '<p style="color:var(--muted)">No notes published yet.</p>'}`);
    }

    default:
      return '';
  }
}

// ────────────────────────────────────────────────── JSON-LD
function jsonLd(db, snap, site, url, page) {
  const base = site.canonicalDomain.replace(/\/$/, '');
  const person = {
    '@type': 'Person',
    '@id': `${base}/#person`,
    name: site.person.name,
    jobTitle: site.person.jobTitle || 'Developer, Designer, AI Specialist',
    url: base + '/',
    address: site.person.location ? { '@type': 'PostalAddress', addressLocality: site.person.location.split(',')[0].trim(), addressCountry: 'IN' } : undefined,
    sameAs: (site.person.sameAs || []).length ? site.person.sameAs : undefined,
  };
  const graph = [];
  if (snap.slug === '') {
    graph.push({ '@type': 'WebSite', '@id': `${base}/#website`, url: base + '/', name: site.title, inLanguage: site.language, publisher: { '@id': `${base}/#person` } }, person);
  } else if (snap.slug === 'about') {
    graph.push({ '@type': 'ProfilePage', url, name: snap.seo.title || snap.title, mainEntity: person });
  } else if (page && page.template === 'article') {
    graph.push({ '@type': 'BlogPosting', headline: snap.title, url, datePublished: (page.meta || {}).date, author: { '@id': `${base}/#person`, '@type': 'Person', name: site.person.name } });
  } else {
    graph.push({ '@type': 'WebPage', url, name: snap.seo.title || snap.title });
  }
  if (snap.slug) {
    const parts = snap.slug.split('/');
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: base + '/' },
        ...parts.map((p, i) => ({ '@type': 'ListItem', position: i + 2, name: i === parts.length - 1 ? snap.title : p, item: `${base}/${parts.slice(0, i + 1).join('/')}` })),
      ],
    });
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
}

// ────────────────────────────────────────────────── Client JavaScript
const HEAD_JS = `(function(){var d=document.documentElement,r=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;d.classList.add('js');if(!r){d.classList.add('motion')}})();`;

const BODY_JS = `(function(){
var d=document.documentElement,motion=d.classList.contains('motion'),fine=matchMedia('(pointer:fine)').matches;

/* ── IntersectionObserver Reveals ── */
var io='IntersectionObserver'in window?new IntersectionObserver(function(es){
  es.forEach(function(e){
    if(e.isIntersecting){
      e.target.classList.add('in');
      io.unobserve(e.target);
    }
  });
},{rootMargin:'0px 0px -8% 0px'}):null;
document.querySelectorAll('[data-r],.wordmark,.timeline').forEach(function(el){
  if(!motion||!io)el.classList.add('in');else io.observe(el);
});

/* ── Scroll progress bar ── */
var bar=document.querySelector('.progress'),ticking=false;
function onScroll(){
  ticking=false;
  var y=window.scrollY,max=d.scrollHeight-innerHeight;
  if(bar)bar.style.transform='scaleX('+(max>0?Math.min(1,y/max):0)+')';
}
addEventListener('scroll',function(){
  if(!ticking){ticking=true;requestAnimationFrame(onScroll);}
},{passive:true});
onScroll();

/* ── Interactive Terminal Tabs ── */
document.querySelectorAll('.c-tab').forEach(function(tab){
  tab.addEventListener('click',function(){
    var target=tab.getAttribute('data-tab');
    document.querySelectorAll('.c-tab').forEach(function(t){t.classList.remove('active')});
    document.querySelectorAll('.c-pane').forEach(function(p){p.classList.remove('active')});
    tab.classList.add('active');
    var pane=document.getElementById('pane-'+target);
    if(pane)pane.classList.add('active');
  });
});

if(!motion)return;

/* ── Interactive Neural Particle Wave Canvas ── */
var cvs=document.getElementById('neuralCanvas');
if(cvs&&cvs.getContext){
  var ctx=cvs.getContext('2d'),w=0,h=0,pts=[],mouse={x:-9999,y:-9999,radius:160};
  function resize(){
    w=cvs.width=cvs.parentElement.offsetWidth;
    h=cvs.height=cvs.parentElement.offsetHeight;
    pts=[];
    var count=Math.min(75,Math.floor(w*h/18000));
    for(var i=0;i<count;i++){
      pts.push({
        x:Math.random()*w,
        y:Math.random()*h,
        vx:(Math.random()-0.5)*0.8,
        vy:(Math.random()-0.5)*0.8,
        r:Math.random()*2+1.2,
        baseR:Math.random()*2+1.2
      });
    }
  }
  resize();
  addEventListener('resize',resize);
  if(fine){
    cvs.parentElement.addEventListener('pointermove',function(e){
      var r=cvs.getBoundingClientRect();
      mouse.x=e.clientX-r.left;
      mouse.y=e.clientY-r.top;
    });
    cvs.parentElement.addEventListener('pointerleave',function(){
      mouse.x=-9999;
      mouse.y=-9999;
    });
  }
  function animate(){
    ctx.clearRect(0,0,w,h);
    for(var i=0;i<pts.length;i++){
      var p=pts[i];
      p.x+=p.vx;p.y+=p.vy;
      if(p.x<0||p.x>w)p.vx*=-1;
      if(p.y<0||p.y>h)p.vy*=-1;
      var dx=mouse.x-p.x,dy=mouse.y-p.y,dist=Math.sqrt(dx*dx+dy*dy);
      if(dist<mouse.radius){
        var force=(mouse.radius-dist)/mouse.radius;
        p.x-=dx*force*0.06;
        p.y-=dy*force*0.06;
        p.r=p.baseR*(1+force*1.5);
      }else{
        p.r=p.baseR;
      }
      ctx.beginPath();
      ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
      ctx.fillStyle='rgba(0, 240, 255, 0.65)';
      ctx.fill();
      for(var j=i+1;j<pts.length;j++){
        var p2=pts[j],d2=Math.hypot(p.x-p2.x,p.y-p2.y);
        if(d2<110){
          ctx.beginPath();
          ctx.moveTo(p.x,p.y);
          ctx.lineTo(p2.x,p2.y);
          ctx.strokeStyle='rgba(0, 240, 255, '+(1-d2/110)*0.25+')';
          ctx.lineWidth=0.75;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(animate);
  }
  animate();
}

/* ── 3D Gyroscope Bento Tilt & Spotlight ── */
document.querySelectorAll('.proj-card,.skill-group').forEach(function(c){
  c.addEventListener('pointermove',function(e){
    var r=c.getBoundingClientRect();
    var nx=(e.clientX-r.left)/r.width-0.5;
    var ny=(e.clientY-r.top)/r.height-0.5;
    c.style.setProperty('--mx',((nx+0.5)*100).toFixed(1)+'%');
    c.style.setProperty('--my',((ny+0.5)*100).toFixed(1)+'%');
    if(fine&&c.classList.contains('proj-card')){
      c.style.transform='perspective(1000px) rotateX('+(-ny*10).toFixed(1)+'deg) rotateY('+(nx*10).toFixed(1)+'deg) translateY(-4px)';
    }
  });
  c.addEventListener('pointerleave',function(){
    if(c.classList.contains('proj-card'))c.style.transform='';
  });
});

/* ── Magnetic Action Buttons ── */
if(fine){
  document.querySelectorAll('.btn,.dock-wrap a').forEach(function(b){
    b.addEventListener('pointermove',function(e){
      var r=b.getBoundingClientRect();
      var x=(e.clientX-r.left-r.width/2)*0.16;
      var y=(e.clientY-r.top-r.height/2)*0.22;
      b.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px)';
    });
    b.addEventListener('pointerleave',function(){
      b.style.transform='';
    });
  });
}

/* ── Custom Fluid Dual-Ring Cursor Follower ── */
if(fine){
  var dot=document.createElement('div');dot.className='cursor-dot';
  var ring=document.createElement('div');ring.className='cursor-ring';
  document.body.appendChild(dot);document.body.appendChild(ring);
  var mx=-100,my=-100,rx=-100,ry=-100;
  addEventListener('pointermove',function(e){
    mx=e.clientX;my=e.clientY;
    dot.style.transform='translate('+mx+'px,'+my+'px)';
  });
  (function tickCursor(){
    rx+=(mx-rx)*0.18;ry+=(my-ry)*0.18;
    ring.style.transform='translate('+rx.toFixed(1)+'px,'+ry.toFixed(1)+'px)';
    requestAnimationFrame(tickCursor);
  })();
  document.querySelectorAll('a,button,.proj-card,.c-tab').forEach(function(el){
    el.addEventListener('pointerenter',function(){
      ring.style.width='56px';ring.style.height='56px';ring.style.borderColor='rgba(0,240,255,0.8)';
    });
    el.addEventListener('pointerleave',function(){
      ring.style.width='36px';ring.style.height='36px';ring.style.borderColor='rgba(0,240,255,0.4)';
    });
  });
}
})();`;

// ────────────────────────────────────────────────── Page Assembly
function renderPage(db, { snap, site, page, mode = 'public', status = 200 }) {
  const base = site.canonicalDomain.replace(/\/$/, '');
  const pathName = '/' + (snap.slug || '');
  const canonical = snap.seo.canonical || base + (snap.slug ? pathName : '/');
  const title = snap.seo.title || `${snap.title} — ${site.title}`;
  const og = media(db, snap.seo.ogImage || site.socialImage, 'public');
  const nav = site.nav.map((n) => `<li><a href="${esc(safeUrl(n.href) || '#')}"${n.href === pathName || (n.href !== '/' && pathName.startsWith(n.href + '/')) ? ' aria-current="page"' : ''}>${esc(n.label)}</a></li>`).join('');
  const visible = snap.blocks.filter((b) => !b.hidden);
  const isArticle = page && page.template === 'article';
  const ctx = { site, mode, firstHeading: false, byline: '' };

  const body = visible.map((b, i) => {
    ctx.firstHeading = i === 0 && b.type === 'heading';
    ctx.byline = ctx.firstHeading && isArticle ? `<p class="byline">By ${esc(site.person.name)}${page.meta && page.meta.date ? `, <time datetime="${esc(page.meta.date)}">${esc(page.meta.date)}</time>` : ''}</p>` : '';
    return block(db, b, ctx, i);
  }).join('\n') + (isArticle ? '<div class="wrap"><a class="back" href="/notes">← Back to technical notes</a></div>' : '');

  const robots = mode === 'preview' || snap.seo.noindex ? '<meta name="robots" content="noindex,nofollow">' : '';
  const p = PRESETS[site.theme.preset] || PRESETS.dawn;

  return `<!doctype html>
<html lang="${esc(site.language || 'en')}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
${snap.seo.description ? `<meta name="description" content="${esc(snap.seo.description)}">` : ''}
<link rel="canonical" href="${esc(canonical)}">
${robots}
<meta name="theme-color" content="${esc(p.bg)}">
<meta property="og:type" content="${isArticle ? 'article' : 'website'}">
<meta property="og:title" content="${esc(snap.seo.title || snap.title)}">
${snap.seo.description ? `<meta property="og:description" content="${esc(snap.seo.description)}">` : ''}
<meta property="og:url" content="${esc(canonical)}">
${og ? `<meta property="og:image" content="${esc(base + og.src)}"><meta name="twitter:card" content="summary_large_image">` : ''}
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="${p.bg}"/><circle cx="16" cy="16" r="9" fill="none" stroke="${p.accent}" stroke-width="2"/><circle cx="16" cy="16" r="2.5" fill="${p.accent}"/></svg>`)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FONT_LINK}">
<script>${HEAD_JS}</script>
<style>${themeCss(site.theme)}</style>
<script type="application/ld+json">${jsonLd(db, snap, site, canonical, page)}</script>
</head>
<body>
<div class="progress" aria-hidden="true"></div>
${mode === 'preview' ? '<div class="preview-bar" role="status">PREVIEW — this draft is not public. Publish from the CMS when ready.</div>' : ''}
<a class="skip" href="#content">Skip to content</a>
<header class="site">
  <div class="dock-wrap">
    <a class="brand" href="/" aria-label="${esc(site.title)} — Home">
      <div class="brand-monogram">SD</div>
      <span class="brand-name">${esc(site.title)}</span>
    </a>
    <nav class="main" aria-label="Main Navigation">
      <ul>${nav}</ul>
    </nav>
    <div class="dock-actions">
      <a class="vault-btn" href="/vault" title="Authorized Private Vault">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
        <span>Vault</span>
      </a>
    </div>
  </div>
</header>
<main id="content">${body}</main>
<footer class="site">
  <div class="wrap">
    <a class="wordmark" href="/" aria-label="${esc(site.title)} — Home">${esc(site.person.name || site.title)}</a>
    <div class="meta-status">
      <span>LAT 20.2961° N · LON 85.8245° E · BHUBANESWAR, INDIA</span>
      <span>● SYSTEM: ALL SERVICES OPERATIONAL</span>
    </div>
    <div class="meta">
      <span>${esc(site.footer.text)}</span>
      <span>${(site.footer.links || []).map((l) => `<a href="${esc(safeUrl(l.href) || '#')}">${esc(l.label)}</a>`).join(' · ')}</span>
    </div>
  </div>
</footer>
<script>${BODY_JS}</script>
</body>
</html>`;
}

function render404(db, site) {
  return renderPage(db, {
    snap: {
      slug: '404',
      title: 'Not found',
      seo: { title: `Page not found — ${site.title}`, description: 'The requested resource could not be located.', noindex: true },
      blocks: [
        { type: 'heading', text: '404 — System Not Found', level: 1 },
        { type: 'richtext', text: 'The requested address does not map to any published route. [Return to homepage](/).' },
      ],
    },
    site,
    page: null,
    mode: 'public',
  });
}

module.exports = { renderPage, render404, themeCss, contrast, PRESETS, publishedArticles };
