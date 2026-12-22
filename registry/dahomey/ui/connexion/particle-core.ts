/*
 * The maths of the particle field, kept apart from React and the canvas so it can be tested:
 * where the dots live (islands drawn from a seed, or the bright pixels of a scene), how they
 * move (a spring home, a push away from the pointer, a slow drift, a shiver when someone types)
 * and when the loop is allowed to run at all.
 */

/** Where a dot wants to be, in CSS pixels of the field. */
export type ParticleTarget = {
  x: number;
  y: number;
  /** Radius in CSS pixels. */
  size: number;
  /** 0 to 1, before the field's own opacity. */
  alpha: number;
  /** Painted in the accent colour instead of the main one. */
  accent: boolean;
};

export type Particle = {
  /** Home. */
  ox: number;
  oy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  accent: boolean;
  phase: number;
  /** Per-dot spring multiplier, so a morph does not arrive in lockstep. */
  spring: number;
  /** 0 hidden, 1 fully painted. */
  appear: number;
  /** A surplus dot from a previous figure, fading out. */
  fading: boolean;
};

/** Small, fast, seedable PRNG (mulberry32): the same seed always draws the same islands. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Island = {
  cx: number;
  cy: number;
  r: number;
  /** Squash and rotation, so islands are not circles. */
  sx: number;
  rot: number;
  /** Coastline harmonics: [frequency, amplitude, phase]. */
  waves: [number, number, number][];
};

export type IslandOptions = {
  /** The same seed gives the same archipelago. */
  seed?: number;
  /** How many islands, 1 to 9. */
  islands?: number;
  /** Dot density, 0.4 to 2. */
  density?: number;
  /** Share of dots painted in the accent colour, 0 to 1. */
  accent?: number;
  /** Upper bound on the number of dots. */
  max?: number;
  /** Half-width in px of a column down the middle kept free of dots (a centred card sits there). */
  clearCenter?: number;
};

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** The islands of a seed, in a w × h field: one large island and smaller ones kept apart. */
export function makeIslands(w: number, h: number, seed = 7, count = 5, clearCenter = 0): Island[] {
  const rand = mulberry32(seed);
  const n = clamp(Math.round(count), 1, 9);
  const short = Math.min(w, h);
  const islands: Island[] = [];
  for (let i = 0; i < n; i++) {
    // The first island is the largest; the others are smaller, so the archipelago reads at a glance.
    const r = short * (i === 0 ? 0.21 + rand() * 0.05 : 0.09 + rand() * 0.08) * (n > 6 ? 0.82 : 1);
    let cx = 0;
    let cy = 0;
    // A few tries to keep islands from sitting on top of each other.
    for (let tries = 0; tries < 24; tries++) {
      cx = w * (0.16 + rand() * 0.68);
      cy = h * (0.16 + rand() * 0.68);
      // A clear middle column: islands go to the bands on either side, turn about.
      const band = w / 2 - clearCenter;
      if (clearCenter > 0 && band > 24) {
        const t = 0.15 + rand() * 0.7;
        cx = i % 2 === 0 ? band * t : w - band * t;
      }
      if (islands.every((o) => Math.hypot(o.cx - cx, o.cy - cy) > (o.r + r) * 0.8)) break;
    }
    islands.push({
      cx,
      cy,
      r,
      sx: 0.85 + rand() * 0.6,
      rot: rand() * Math.PI,
      waves: [
        [2, 0.08 + rand() * 0.12, rand() * Math.PI * 2],
        [3, 0.05 + rand() * 0.1, rand() * Math.PI * 2],
        [5, 0.03 + rand() * 0.06, rand() * Math.PI * 2],
      ],
    });
  }
  return islands;
}

/** How far inside the islands a point is: 1 at a centre, 0 on the coast, below 0 at sea. */
export function elevation(islands: Island[], x: number, y: number): number {
  let best = -Infinity;
  for (const isl of islands) {
    const dx = x - isl.cx;
    const dy = y - isl.cy;
    const cos = Math.cos(isl.rot);
    const sin = Math.sin(isl.rot);
    const lx = (dx * cos + dy * sin) / isl.sx;
    const ly = -dx * sin + dy * cos;
    const d = Math.hypot(lx, ly);
    const theta = Math.atan2(ly, lx);
    let coast = 1;
    for (const [f, a, p] of isl.waves) coast += a * Math.sin(f * theta + p);
    const m = 1 - d / (isl.r * coast);
    if (m > best) best = m;
  }
  return best;
}

const smooth = (e0: number, e1: number, x: number) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};

/**
 * The dots of an archipelago: dense at the heart of each island, thinning towards a ragged
 * coast, with faint contour bands, and a rare dust between islands.
 */
export function islandTargets(w: number, h: number, options: IslandOptions = {}): ParticleTarget[] {
  const { seed = 7, islands: count = 6, density = 1, accent = 0.14, max = 10000, clearCenter = 0 } = options;
  if (w < 2 || h < 2) return [];
  const rand = mulberry32(seed * 7919 + 13);
  const islands = makeIslands(w, h, seed, count, clearCenter);
  const step = Math.max(3, 4.6 / clamp(density, 0.4, 2));
  const out: ParticleTarget[] = [];
  for (let gy = step / 2; gy < h; gy += step) {
    for (let gx = step / 2; gx < w; gx += step) {
      const x = gx + (rand() - 0.5) * step * 0.9;
      const y = gy + (rand() - 0.5) * step * 0.9;
      if (clearCenter > 0) {
        // Thin out over 32 px towards the clear column, nothing inside it.
        const edge = Math.abs(x - w / 2) - clearCenter;
        if (edge < 0 || rand() > edge / 32) continue;
      }
      const m = elevation(islands, x, y);
      if (m > 0) {
        // Dense at the heart, thinning towards a ragged coast.
        if (rand() > 0.3 + 0.7 * smooth(0, 0.35, m)) continue;
        // Contour bands: elevation lines read as a map without drawing a single stroke.
        const band = 0.86 + 0.14 * Math.cos(m * 22);
        out.push({
          x,
          y,
          size: 0.85 + 0.8 * m + rand() * 0.25,
          alpha: Math.min(0.85, (0.32 + 0.58 * Math.pow(m, 0.6)) * band),
          accent: m > 0.2 && rand() < accent,
        });
      } else if (m > -0.12 ? rand() < 0.1 : rand() < 0.008) {
        // A fringe of spray along the coast, then a rare dust at sea.
        out.push({ x, y, size: 0.6 + rand() * 0.4, alpha: 0.18 + rand() * 0.16, accent: false });
      }
    }
  }
  if (out.length <= max) return out;
  // Too many for the budget: keep an even sample.
  const keep = max / out.length;
  return out.filter((_, i) => Math.floor(i * keep) !== Math.floor((i - 1) * keep));
}

/** Where a word goes in a scene, as shares of its image: centre x and y, cap height, widest line. */
export type SceneTextBox = { x: number; y: number; size: number; width: number };

/**
 * A scene for the field: an image read by brightness, the shape of field it is drawn for, and
 * optionally a word drawn in dots at a set place of the image.
 */
export type ParticleScene = {
  /** The image: a data URI, or a same-origin or CORS-enabled address. */
  src: string;
  /** The width / height of the field it is made for (see SCENE_ASPECTS). */
  aspect: number;
  /** The collection it belongs to, for galleries: "benin" (Benin and Vodoun culture) or "general". */
  group?: "benin" | "general" | (string & {});
  /** A word drawn in dots in the text box (the field's `text` replaces it). */
  text?: string;
  /** Where a word may go; a scene without one draws no word. */
  textBox?: SceneTextBox;
};

/** The usual formats of a scene, width / height. */
export const SCENE_ASPECTS = { square: 1, portrait: 4 / 5, tall: 2 / 3, story: 9 / 16, photo: 3 / 2, landscape: 16 / 9, banner: 3 } as const;
export type SceneFormat = keyof typeof SCENE_ASPECTS;

/** An image address or a scene, read the same way. */
export function asScene(src: string | ParticleScene | undefined): ParticleScene | undefined {
  if (!src) return undefined;
  return typeof src === "string" ? { src, aspect: 1 } : src;
}

/** A word as the field draws it: trimmed, upper case, at most 24 characters. */
export function sceneWord(text: string | undefined): string {
  return (text ?? "").trim().toUpperCase().slice(0, 24);
}

export type ImageFit = "contain" | "cover";
export type ImageAlign = "center" | "bottom";
export type Box = { x: number; y: number; w: number; h: number };

/**
 * Where an iw × ih image sits in a w × h field. `contain` keeps it whole at `scale` of the
 * field (a logo); `cover` fills the field and crops what overflows (a scene). `bottom` rests
 * it on the lower edge (a horizon).
 */
export function fitBox(iw: number, ih: number, w: number, h: number, o: { fit?: ImageFit; scale?: number; align?: ImageAlign } = {}): Box {
  const { fit = "contain", scale = 1, align = "center" } = o;
  const ratio = iw / ih;
  let bw: number;
  let bh: number;
  if (fit === "cover") {
    if (ratio > w / h) {
      bh = h * scale;
      bw = bh * ratio;
    } else {
      bw = w * scale;
      bh = bw / ratio;
    }
  } else {
    bw = w * scale;
    bh = bw / ratio;
    if (bh > h * scale) {
      bh = h * scale;
      bw = bh * ratio;
    }
  }
  return { x: (w - bw) / 2, y: align === "bottom" ? h - bh : (h - bh) / 2, w: bw, h: bh };
}

export type ImageOptions = {
  /** Brightness under which a pixel gives no dot, 0 to 255. */
  threshold?: number;
  /** Read dark pixels instead of light ones (a dark logo on a transparent ground). */
  invert?: boolean;
  /** Share of dots painted in the accent colour, 0 to 1. */
  accent?: number;
  seed?: number;
  /** Dot size multiplier. */
  dot?: number;
  /** The field: dots outside it are dropped, and those near its edges fade (see `fade`). */
  field?: { w: number; h: number };
  /** How far in from the field's edges the dots fade out, 0 (none) to 1 (a quarter of the short side). */
  fade?: number;
  /** Leave the bottom edge sharp (an image resting on it). */
  keepBottom?: boolean;
  /** Upper bound on the number of dots. */
  max?: number;
  /**
   * Stretch the brightness so the brightest part of the image reads as white: a stippled
   * image sampled small averages to grey, and would otherwise lose its dots.
   */
  normalize?: boolean;
  /** Smallest and largest dot radius in CSS px, for the darkest and the brightest kept pixel. */
  radius?: [number, number];
  /** A box of the field kept free of dots (a card laid over it), with a soft edge in px. */
  hole?: Box & { soft: number };
  /** Lifts the mid tones (below 1) so a dim figure keeps its body: brightness ** gamma. */
  gamma?: number;
  /** How far a dot may stray from its sample, as a share of the spacing: breaks the grid. */
  jitter?: number;
};

/** The brightness (0 to 255) that `share` of the lit pixels stay under. */
export function brightPercentile(data: Uint8ClampedArray, share = 0.995, invert = false): number {
  const hist = new Uint32Array(256);
  let lit = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue;
    const raw = Math.round((data[i] + data[i + 1] + data[i + 2]) / 3);
    const v = invert ? 255 - raw : raw;
    if (v < 8) continue;
    hist[v]++;
    lit++;
  }
  if (!lit) return 255;
  let seen = 0;
  for (let v = 8; v < 256; v++) {
    seen += hist[v];
    if (seen >= lit * share) return v;
  }
  return 255;
}

/**
 * The dots of an image, read by brightness: every pixel above the threshold may become a dot,
 * the brightest always, mid tones less and less often, so the figure keeps its light and shade
 * as a density of dots. Bright dots are larger and more opaque. `data` is the RGBA of an
 * sw × sh sample of the image drawn into `box` (CSS pixels of the field).
 */
export function imageTargets(data: Uint8ClampedArray, sw: number, sh: number, box: Box, options: ImageOptions = {}): ParticleTarget[] {
  const { threshold = 30, invert = false, accent = 0, seed = 7, dot = 1, field, fade = 0, keepBottom = false, max = 24000, normalize = true, gamma = 0.7, jitter = 0.7, radius = [0.6, 1.2], hole } = options;
  const rand = mulberry32(seed);
  const gain = normalize ? 255 / Math.max(64, brightPercentile(data, 0.995, invert)) : 1;
  const cw = box.w / sw;
  const ch = box.h / sh;
  const margin = field ? clamp(fade, 0, 1) * Math.min(field.w, field.h) * 0.25 : 0;
  const out: ParticleTarget[] = [];
  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      const i = (y * sw + x) * 4;
      if (data[i + 3] < 128) continue;
      const raw = (data[i] + data[i + 1] + data[i + 2]) / 3;
      const lum = Math.pow(Math.min(255, (invert ? 255 - raw : raw) * gain) / 255, gamma);
      if (lum * 255 < threshold) continue;
      // Density follows the light, like a print: the highlights are solid, the shadows thin out.
      const keep = Math.min(1, 0.35 + lum);
      if (keep < 1 && rand() >= keep) continue;
      const px = box.x + x * cw + cw / 2 + (jitter ? (rand() - 0.5) * cw * jitter : 0);
      const py = box.y + y * ch + ch / 2 + (jitter ? (rand() - 0.5) * ch * jitter : 0);
      let alpha = 0.2 + lum * 0.8;
      if (field) {
        if (px < 0 || py < 0 || px > field.w || py > field.h) continue;
        if (margin > 0) {
          const edge = Math.min(px, field.w - px, py, keepBottom ? Infinity : field.h - py);
          alpha *= smooth(0, margin, edge);
          if (alpha < 0.03) continue;
        }
      }
      if (hole) {
        alpha *= holeFade(hole, px, py);
        if (alpha < 0.03) continue;
      }
      out.push({ x: px, y: py, size: dot * (radius[0] + lum * (radius[1] - radius[0])), alpha, accent: accent > 0 && rand() < accent });
    }
  }
  if (out.length <= max) return out;
  const k = max / out.length;
  return out.filter((_, i) => Math.floor(i * k) !== Math.floor((i - 1) * k));
}

/** 0 inside a hole, rising to 1 at `soft` px outside it. */
export function holeFade(hole: Box & { soft: number }, x: number, y: number): number {
  const dx = Math.max(hole.x - x, 0, x - (hole.x + hole.w));
  const dy = Math.max(hole.y - y, 0, y - (hole.y + hole.h));
  if (hole.soft <= 0) return dx > 0 || dy > 0 ? 1 : 0;
  return smooth(0, hole.soft, Math.hypot(dx, dy));
}

/**
 * How finely to sample a field: the spacing between samples, the dot radii and a dot budget,
 * from small canvases (under 400 px, mostly still: 1.2 px apart, 0.4 to 0.7 px dots, 12 000
 * dots) to large panels (900 px and more: 2.25 px apart, 0.6 to 1.2 px dots, 14 000 dots).
 */
export function sampling(w: number, h: number): { spacing: number; radius: [number, number]; budget: number } {
  const t = clamp((Math.max(w, h) - 400) / 500, 0, 1);
  const mix = (a: number, b: number) => a + (b - a) * t;
  return { spacing: mix(1.2, 2.25), radius: [mix(0.4, 0.6), mix(0.7, 1.2)], budget: Math.round(mix(12000, 14000)) };
}

/** A short, stable name for a figure (an image's address or the islands), for data attributes. */
export function figureKey(src?: string): string {
  if (!src) return "islands";
  let h = 5381;
  for (let i = 0; i < src.length; i++) h = (Math.imul(h, 33) ^ src.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

/** Fisher–Yates order, so a morph does not sweep across the field in raster order. */
function shuffled(n: number, rand: () => number): number[] {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const jitter = (rand: () => number) => 0.85 + rand() * 0.3;

/** Fresh dots, a little scattered around their homes so the figure gathers in (0: already home). */
export function spawn(targets: ParticleTarget[], rand: () => number = Math.random, scatter = 24): Particle[] {
  return targets.map((t) => ({
    ox: t.x,
    oy: t.y,
    x: t.x + (rand() - 0.5) * scatter,
    y: t.y + (rand() - 0.5) * scatter,
    vx: 0,
    vy: 0,
    size: t.size,
    alpha: t.alpha,
    accent: t.accent,
    phase: rand() * Math.PI * 2,
    spring: jitter(rand),
    appear: scatter === 0 ? 1 : 0,
    fading: false,
  }));
}

/**
 * Re-homes the dots onto a new figure: matched dots travel, surplus ones fade where they are,
 * missing ones appear on a small ring around their new home.
 */
export function morph(particles: Particle[], targets: ParticleTarget[], rand: () => number = Math.random): Particle[] {
  const n = particles.length;
  const m = targets.length;
  const po = shuffled(n, rand);
  const to = shuffled(m, rand);
  const matched = Math.min(n, m);
  const next = particles.slice();
  for (let k = 0; k < matched; k++) {
    const p = next[po[k]];
    const t = targets[to[k]];
    p.ox = t.x;
    p.oy = t.y;
    p.size = t.size;
    p.alpha = t.alpha;
    p.accent = t.accent;
    p.fading = false;
    p.spring = jitter(rand);
  }
  for (let k = matched; k < n; k++) next[po[k]].fading = true;
  for (let k = matched; k < m; k++) {
    const t = targets[to[k]];
    const angle = rand() * Math.PI * 2;
    const dist = 12 + rand() * 28;
    next.push({ ox: t.x, oy: t.y, x: t.x + Math.cos(angle) * dist, y: t.y + Math.sin(angle) * dist, vx: 0, vy: 0, size: t.size, alpha: t.alpha, accent: t.accent, phase: rand() * Math.PI * 2, spring: jitter(rand), appear: 0, fading: false });
  }
  return next;
}

/** Puts every dot at home, fully painted, and drops the fading ones: the still frame of reduced motion. */
export function settle(particles: Particle[]): Particle[] {
  const kept = particles.filter((p) => !p.fading);
  for (const p of kept) {
    p.x = p.ox;
    p.y = p.oy;
    p.vx = 0;
    p.vy = 0;
    p.appear = 1;
  }
  return kept;
}

export type StepOptions = {
  time: number;
  pointer: { x: number; y: number; active: boolean };
  /** How hard the pointer pushes; 0 switches it off. */
  force: number;
  /** Radius of the push in CSS pixels. */
  radius: number;
  spring: number;
  damping: number;
  /** Current typing energy, 0 to about 1.35. */
  impulse: number;
  /** Centre of the ripple a keystroke sends through the field. */
  center: { x: number; y: number };
  rand?: () => number;
};

/** One frame of motion, in place. Returns the dots still alive (faded surplus dots are dropped). */
export function step(particles: Particle[], o: StepOptions): Particle[] {
  const rand = o.rand ?? Math.random;
  const r2 = o.radius * o.radius;
  const boost = 1 + o.impulse * 10;
  let w = 0;
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    const s = o.spring * p.spring;
    p.vx += (p.ox - p.x) * s;
    p.vy += (p.oy - p.y) * s;
    if (o.pointer.active && o.force > 0) {
      const dx = p.x - o.pointer.x;
      const dy = p.y - o.pointer.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < r2 && d2 > 1e-4) {
        const d = Math.sqrt(d2);
        const f = (1 - d / o.radius) * o.force * 0.04;
        p.vx += (dx / d) * f;
        p.vy += (dy / d) * f;
      }
    }
    p.vx += Math.sin(o.time * 0.8 + p.phase) * 0.004 * boost;
    p.vy += Math.cos(o.time * 0.9 + p.phase) * 0.02 * boost;
    if (o.impulse > 1e-4) {
      p.vx += (rand() - 0.5) * o.impulse * 1.4;
      p.vy += (rand() - 0.5) * o.impulse * 1.4;
      const rx = p.x - o.center.x;
      const ry = p.y - o.center.y;
      const rd = Math.hypot(rx, ry) + 0.5;
      const ripple = (o.impulse * 11) / rd;
      p.vx += (rx / rd) * ripple * 0.018;
      p.vy += (ry / rd) * ripple * 0.018;
    }
    p.vx *= o.damping;
    p.vy *= o.damping;
    p.x += p.vx;
    p.y += p.vy;
    p.appear += ((p.fading ? 0 : 1) - p.appear) * 0.08;
    if (p.fading && p.appear < 0.02) continue;
    particles[w++] = p;
  }
  particles.length = w;
  return particles;
}

/* ---------- typing and submit energy ---------- */

export const IMPULSE_TYPE = 0.14;
export const IMPULSE_CAP = 1.35;
export const IMPULSE_DECAY = 0.93;

/** Adds energy to an impulse ref (a keystroke, a pick). */
export function bumpImpulse(ref: { current: number }, amount = IMPULSE_TYPE): void {
  ref.current = Math.min(ref.current + amount, IMPULSE_CAP);
}

/** A keystroke that types something (not Tab, Escape, a shortcut or a held key) adds a little. */
export function bumpFromKey(ref: { current: number }, e: Pick<KeyboardEvent, "repeat" | "metaKey" | "ctrlKey" | "altKey" | "key">): void {
  if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === "Tab" || e.key === "Escape") return;
  bumpImpulse(ref);
}

/** A sent form: a strong beat, then a softer one 120 ms later. */
export function pulseImpulse(ref: { current: number }): void {
  bumpImpulse(ref, 0.52);
  setTimeout(() => bumpImpulse(ref, 0.2), 120);
}

/** The loop runs only when motion is allowed, the tab is visible and the field is on screen. */
export function shouldAnimate(s: { reduced: boolean; hidden: boolean; inView: boolean; paused?: boolean }): boolean {
  return !s.reduced && !s.hidden && s.inView && !s.paused;
}
