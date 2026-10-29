/*
 * suraj-360 — photographic 360° turn of Suraj Dhal on a transparent background.
 *
 * Tuned for 60–120 Hz+ screens: all motion is time-based (same feel at any refresh rate),
 * each photo is pre-cut once into its own bitmap with the fade baked in, every frame is a
 * plain 1:1 copy into a canvas no bigger than the visible figure, and nothing is redrawn
 * unless the picture actually changes.
 *
 * mountSuraj360(el, canvas, sheet) attaches the turn to a host element and a canvas inside
 * it, and returns a player whose destroy() removes every listener, observer and bitmap.
 * Framing (CSS custom properties on the host):
 *   --fx    figure centre, fraction of width      (default .5)
 *   --fy    figure centre, fraction of height     (default .5)
 *   --fh    figure height, fraction of height     (default .96)
 *   --fade  soft fade at the bottom of the figure (default 18%)
 * Events on the host: "suraj360:ready" (first frame painted), "suraj360:rotate" (detail.degrees, 0–359).
 * The host carries a data-dragging attribute while it is being dragged.
 */

/** Sprite sheet layout: one photo per cell, left to right, then top to bottom. */
export const FRAMES = {
  cols: 8, fw: 835, fh: 1200,                       // sprite grid and frame size
  angles: [0, 28, 48, 62, 105, 118, 150, 180, 210, 232, 255, 285, 300, 315, 333],
  quick: [0],                                        // short dissolves next to the sharp front photo
};

const DEG_PER_PX = 0.5;     // drag sensitivity
const FRICTION_S = 0.28;    // a flick loses ~63% of its speed every 0.28 s
const STOP_SPEED = 45;      // deg/s: slower than this, a flick hands over to the settle spring
const SPRING = 13;          // rad/s, critically damped: settles onto the nearest real photo
const MAX_SPEED = 1100;     // deg/s cap for wild flicks
const INTRO_MS = 5200;
const QUICK_BLEND = 0.4;
const MAX_DPR = 2;

export type Suraj360Options = {
  /** 0–1: how much of each step between photos is a dissolve. */
  blend?: number;
  /** One slow full turn the first time it scrolls into view. Always skipped for reduced motion. */
  intro?: boolean;
};

export type Suraj360Player = {
  faceFront(): void;
  next(): void;
  prev(): void;
  readonly degrees: number;
  destroy(): void;
};

const n = FRAMES.angles.length;
const norm = (d: number) => ((d % 360) + 360) % 360;
const smooth = (t: number) => t * t * (3 - 2 * t);
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Which two photos to show for an angle, and how far the dissolve has got (0–1). */
function framesAt(deg: number, blend: number): [number, number, number] {
  const d = norm(deg), a = FRAMES.angles;
  let i = n - 1;
  for (let k = 0; k < n; k++) if (a[k] <= d) i = k;
  const j = (i + 1) % n;
  const a1 = j === 0 ? 360 : a[j];
  const t = (d - a[i]) / (a1 - a[i]);
  const b = FRAMES.quick.includes(i) || FRAMES.quick.includes(j) ? Math.min(blend, QUICK_BLEND) : blend;
  const lo = 0.5 - b / 2;
  const s = b <= 0 ? (t < 0.5 ? 0 : 1) : t <= lo ? 0 : t >= 1 - lo ? 1 : smooth((t - lo) / b);
  return [i, j, s];
}

/** Nearest angle (unwrapped, close to `deg`) at which a real photo sits exactly. */
function nearestPhoto(deg: number) {
  const base = Math.floor(deg / 360) * 360;
  let best = deg, bestD = Infinity;
  for (const a of FRAMES.angles) for (const k of [-360, 0, 360]) {
    const c = base + a + k, dd = Math.abs(c - deg);
    if (dd < bestD) { bestD = dd; best = c; }
  }
  return best;
}

/** Alpha mask that is solid down to the fade, then clears to the bottom of the photo. */
function fadeMask(c: CanvasRenderingContext2D, top: number, height: number, fade: number) {
  const grad = c.createLinearGradient(0, top, 0, top + height);
  grad.addColorStop(0, '#000');
  grad.addColorStop(Math.max(0, 1 - fade), '#000');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  return grad;
}

/**
 * Cut the sprite into one bitmap per photo at exactly the size it is drawn at,
 * with the bottom fade baked in, so every frame is a plain 1:1 copy.
 */
async function sliceFrames(sheet: HTMLImageElement, w: number, h: number, fade: number, signal: AbortSignal) {
  const { cols, fw, fh } = FRAMES;
  const work = document.createElement('canvas');
  work.width = w; work.height = h;
  const c = work.getContext('2d');
  if (!c) return null;
  c.imageSmoothingQuality = 'high';
  const grad = fadeMask(c, 0, h, fade);
  const out: ImageBitmap[] = [];
  try {
    for (let i = 0; i < n; i++) {
      if (signal.aborted) throw signal.reason;
      c.globalCompositeOperation = 'copy';
      c.drawImage(sheet, (i % cols) * fw, Math.floor(i / cols) * fh, fw, fh, 0, 0, w, h);
      if (fade > 0) {
        c.globalCompositeOperation = 'destination-in';           // unbounded: must cover the whole frame
        c.fillStyle = grad;
        c.fillRect(0, 0, w, h);
      }
      out.push(await createImageBitmap(work));
      if (i % 4 === 3) await new Promise<void>((r) => setTimeout(r));   // stay responsive while preparing
    }
    return out;
  } catch {
    out.forEach((b) => b.close());
    return null;                                                  // fall back to drawing from the sheet
  }
}

const sheets = new Map<string, Promise<HTMLImageElement | null>>();

/** Fetch and decode a sprite sheet once per URL. Resolves to null when it is missing or broken. */
export function loadSuraj360Sheet(src: string) {
  let sheet = sheets.get(src);
  if (!sheet) {
    const img = new Image();
    img.decoding = 'async';
    img.src = src;
    sheet = img.decode().then(() => img, () => {
      sheets.delete(src);                                         // let a later mount try again
      return null;
    });
    sheets.set(src, sheet);
  }
  return sheet;
}

export function mountSuraj360(
  el: HTMLElement,
  canvas: HTMLCanvasElement,
  sheet: HTMLImageElement,
  options: Suraj360Options = {},
): Suraj360Player {
  const context = canvas.getContext('2d', { alpha: true });
  if (!context) return { faceFront() {}, next() {}, prev() {}, degrees: 0, destroy() {} };
  const ctx: CanvasRenderingContext2D = context;
  const blend = Math.max(0, Math.min(1, options.blend ?? 0.9));
  const lifetime = new AbortController();
  const { signal } = lifetime;

  if (process.env.NODE_ENV !== 'production') {
    const w = FRAMES.cols * FRAMES.fw, h = Math.ceil(n / FRAMES.cols) * FRAMES.fh;
    if (sheet.naturalWidth !== w || sheet.naturalHeight !== h) {
      console.warn(`suraj-360: expected a ${w}×${h} sprite sheet, got ${sheet.naturalWidth}×${sheet.naturalHeight} (${sheet.src}).`);
    }
  }

  // ---- state: degrees and degrees per second ----
  let theta = 0, vel = 0, target = 0;
  let mode: 'idle' | 'drag' | 'coast' | 'spring' | 'tween' = 'idle';
  let tween: { from: number; to: number; t0: number; ms: number; curve: (t: number) => number } | null = null;
  let raf = 0, lastT = 0, visible = true, interacted = false;

  // ---- layout: the canvas covers only the visible part of the figure ----
  // Its backing store never exceeds the photos' own resolution (1200 px tall), so
  // every draw is a 1:1 copy; on large retina screens the compositor does the final stretch.
  let bw = 0, bh = 0;              // bitmap size (device px, capped at native)
  let cw = 0, ch = 0, ox = 0, oy = 0, fade = 0.18;
  let sheetFade: CanvasGradient | null = null;   // the fade, for frames drawn straight from the sheet
  let bitmaps: ImageBitmap[] | null = null, sliced = '', slicing = false;
  let sliceTimer: ReturnType<typeof setTimeout> | undefined;
  let last = '';

  function layout() {
    const W = el.clientWidth, H = el.clientHeight;
    if (!W || !H) return false;
    const cs = getComputedStyle(el);
    const num = (p: string, d: number) => { const v = parseFloat(cs.getPropertyValue(p)); return Number.isFinite(v) ? v : d; };
    const fx = num('--fx', 0.5), fy = num('--fy', 0.5), fh = num('--fh', 0.96);
    fade = Math.max(0, Math.min(0.9, num('--fade', 18) / 100));
    const h = fh * H, w = h * FRAMES.fw / FRAMES.fh;
    const x = fx * W - w / 2, y = fy * H - h / 2;
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    bh = Math.max(1, Math.min(FRAMES.fh, Math.round(h * dpr)));
    bw = Math.max(1, Math.round(bh * FRAMES.fw / FRAMES.fh));
    const k = bh / h;                                   // bitmap px per CSS px
    const vx0 = Math.max(0, x), vy0 = Math.max(0, y);   // crop to the container
    const vx1 = Math.min(W, x + w), vy1 = Math.min(H, y + h);
    if (vx1 <= vx0 || vy1 <= vy0) return false;
    cw = Math.max(1, Math.round((vx1 - vx0) * k));
    ch = Math.max(1, Math.round((vy1 - vy0) * k));
    ox = Math.round((x - vx0) * k);                      // where the photo starts inside the canvas
    oy = Math.round((y - vy0) * k);
    canvas.width = cw; canvas.height = ch;
    Object.assign(canvas.style, {
      left: vx0 + 'px', top: vy0 + 'px', width: (vx1 - vx0) + 'px', height: (vy1 - vy0) + 'px',
    });
    sheetFade = fade > 0 ? fadeMask(ctx, oy, bh, fade) : null;
    last = '';
    return true;
  }

  function scheduleSlice() {
    clearTimeout(sliceTimer);
    if (`${bw}x${bh}@${fade}` === sliced) return;
    sliceTimer = setTimeout(async () => {
      if (slicing) return;                               // the slice in flight re-checks the size when it lands
      slicing = true;
      const [w, h, f] = [bw, bh, fade];
      const fresh = await sliceFrames(sheet, w, h, f, signal);
      slicing = false;
      if (signal.aborted) { fresh?.forEach((b) => b.close()); return; }
      if (!fresh) return;
      const old = bitmaps;
      bitmaps = fresh; sliced = `${w}x${h}@${f}`; last = '';
      draw();
      old?.forEach((b) => b.close());
      if (sliced !== `${bw}x${bh}@${fade}`) scheduleSlice();   // size changed while we worked
    }, bitmaps ? 180 : 0);
  }

  // ---- drawing: at most once per animation frame, and only when the picture changes ----
  function drawPhoto(i: number, alpha: number, add: boolean) {
    ctx.globalAlpha = alpha;
    ctx.globalCompositeOperation = add ? 'lighter' : 'source-over';
    if (bitmaps && bitmaps[i].height === bh) ctx.drawImage(bitmaps[i], ox, oy);   // 1:1 copy
    else if (bitmaps) ctx.drawImage(bitmaps[i], ox, oy, bw, bh);                // mid-resize
    else ctx.drawImage(sheet, (i % FRAMES.cols) * FRAMES.fw, Math.floor(i / FRAMES.cols) * FRAMES.fh,
      FRAMES.fw, FRAMES.fh, ox, oy, bw, bh);
  }
  let shownDeg = -1, painted = false;
  function draw() {
    const [i, j, s] = framesAt(theta, blend);
    const q = Math.round(s * 255);                 // 256 dissolve steps are invisible-smooth
    const key = q === 0 ? `${i}` : q === 255 ? `${j}` : `${i}|${j}|${q}`;
    if (key !== last && cw) {
      last = key;
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, cw, ch);
      if (q === 0) drawPhoto(i, 1, false);
      else if (q === 255) drawPhoto(j, 1, false);
      else { drawPhoto(i, 1 - q / 255, false); drawPhoto(j, q / 255, true); }   // 'lighter' = exact cross-dissolve
      if (!bitmaps && sheetFade) {                 // the sheet has no fade baked in, so apply it here
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'destination-in';
        ctx.fillStyle = sheetFade;
        ctx.fillRect(0, 0, cw, ch);
      }
      if (!painted) {
        painted = true;
        el.dispatchEvent(new CustomEvent('suraj360:ready'));
      }
    }
    const deg = Math.round(norm(theta)) % 360;
    if (deg !== shownDeg) {
      shownDeg = deg;
      el.dispatchEvent(new CustomEvent('suraj360:rotate', { detail: { degrees: deg } }));
    }
  }

  // ---- motion: time-based, so 60, 90, 120 and 144 Hz screens all feel the same ----
  function tick(now: number) {
    raf = 0;
    const dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 1 / 120;
    lastT = now;
    if (mode === 'tween' && tween) {
      const p = Math.min(1, (now - tween.t0) / tween.ms);
      theta = tween.from + (tween.to - tween.from) * tween.curve(p);
      if (p >= 1) { mode = 'idle'; vel = 0; }
    } else if (mode === 'coast') {
      theta += vel * dt;
      vel *= Math.exp(-dt / FRICTION_S);
      if (Math.abs(vel) < STOP_SPEED) { target = nearestPhoto(theta + vel * FRICTION_S); mode = 'spring'; }
    } else if (mode === 'spring') {
      const x0 = theta - target, e = Math.exp(-SPRING * dt), k = (vel + SPRING * x0) * dt;   // exact step
      theta = target + (x0 + k) * e;
      vel = (vel - SPRING * k) * e;
      if (Math.abs(theta - target) < 0.02 && Math.abs(vel) < 0.5) { theta = target; vel = 0; mode = 'idle'; }
    }
    draw();
    if (mode !== 'idle' && mode !== 'drag' && visible) raf = requestAnimationFrame(tick);
    else lastT = 0;
  }
  const wake = () => { if (!raf && visible && !signal.aborted) raf = requestAnimationFrame(tick); };
  const springTo = (deg: number) => { target = deg; mode = 'spring'; wake(); };
  const tweenTo = (deg: number, ms: number, curve = easeInOut) => {
    tween = { from: theta, to: deg, t0: performance.now(), ms, curve }; mode = 'tween'; vel = 0; wake();
  };

  // ---- input ----
  let px = 0, samples: { t: number; a: number }[] = [];
  el.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (e.target instanceof Element && e.target.closest('a, button, input, select, textarea, label, [data-no-drag]')) return;
    interacted = true; mode = 'drag'; vel = 0; tween = null;
    px = e.clientX; samples = [{ t: e.timeStamp, a: theta }];
    el.setPointerCapture(e.pointerId);
    el.toggleAttribute('data-dragging', true);
  }, { signal });
  el.addEventListener('pointermove', (e) => {
    if (mode !== 'drag') return;
    const list = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : [];
    for (const ev of list.length ? list : [e]) {          // every sample a 120–1000 Hz input reports
      theta += (ev.clientX - px) * DEG_PER_PX;
      px = ev.clientX;
      samples.push({ t: ev.timeStamp, a: theta });
    }
    const cutoff = e.timeStamp - 120;
    while (samples.length > 2 && samples[0].t < cutoff) samples.shift();
    wake();
  }, { signal });
  const release = (e: PointerEvent) => {
    if (mode !== 'drag') return;
    el.toggleAttribute('data-dragging', false);
    const lastS = samples[samples.length - 1], firstS = samples[0];
    const span = (lastS.t - firstS.t) / 1000;
    const fresh = e.type !== 'pointercancel' && e.timeStamp - lastS.t < 90 && span > 0.012;
    vel = fresh ? Math.max(-MAX_SPEED, Math.min(MAX_SPEED, (lastS.a - firstS.a) / span)) : 0;
    if (Math.abs(vel) > STOP_SPEED) { mode = 'coast'; wake(); }
    else springTo(nearestPhoto(theta));
  };
  el.addEventListener('pointerup', release, { signal });
  el.addEventListener('pointercancel', release, { signal });
  el.addEventListener('lostpointercapture', release, { signal });

  const step = (dir: 1 | -1) => {
    const from = nearestPhoto(mode === 'spring' ? target : theta);
    const idx = FRAMES.angles.indexOf(norm(Math.round(from)));
    let delta = FRAMES.angles[(idx + dir + n) % n] - FRAMES.angles[idx];
    if (dir > 0 && delta <= 0) delta += 360;
    if (dir < 0 && delta >= 0) delta -= 360;
    springTo(from + delta);
  };
  canvas.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault(); interacted = true;
    step(e.key === 'ArrowRight' ? 1 : -1);
  }, { signal });

  // ---- size, pixel ratio, visibility ----
  const relayout = () => { if (layout()) { scheduleSlice(); draw(); } };
  const resize = new ResizeObserver(relayout);
  resize.observe(el);
  const watchDpr = () => {
    const mq = matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`);
    mq.addEventListener('change', () => { relayout(); watchDpr(); }, { once: true, signal });
  };
  watchDpr();
  const onScreen = new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
    if (visible && mode !== 'idle' && mode !== 'drag') wake();
  });
  onScreen.observe(el);
  document.addEventListener('visibilitychange', () => { lastT = 0; if (!document.hidden) wake(); }, { signal });

  // ---- one slow turn the first time it is seen ----
  let introTimer: ReturnType<typeof setTimeout> | undefined;
  let intro: IntersectionObserver | undefined;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (options.intro !== false && !calm) {
    intro = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      intro?.disconnect();
      introTimer = setTimeout(() => { if (!interacted) tweenTo(theta + 360, INTRO_MS); }, 900);
    }, { threshold: 0.4 });
    intro.observe(el);
  }

  relayout();

  return {
    faceFront() {
      interacted = true;
      const to = Math.round(theta / 360) * 360;
      tweenTo(to, 320 + Math.abs(to - theta) * 2.4);
    },
    next() { interacted = true; step(1); },
    prev() { interacted = true; step(-1); },
    get degrees() { return Math.round(norm(theta)) % 360; },
    destroy() {
      lifetime.abort();
      resize.disconnect();
      onScreen.disconnect();
      intro?.disconnect();
      clearTimeout(sliceTimer);
      clearTimeout(introTimer);
      if (raf) cancelAnimationFrame(raf);
      raf = 0; mode = 'idle';
      el.toggleAttribute('data-dragging', false);
      bitmaps?.forEach((b) => b.close());
      bitmaps = null;
    },
  };
}
