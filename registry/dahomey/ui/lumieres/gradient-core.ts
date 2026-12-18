/*
 * The gradient toolkit behind every Dahomey gradient: a small gradient model (linear, radial,
 * conic, mesh), colour maths in OKLab, CSS / Tailwind / JSX output, JSON import and export,
 * harmonious random palettes and palette extraction from an image. Pure functions, no DOM.
 */

/* ------------------------------------------------------------------ model */

export type GradientKind = "linear" | "radial" | "conic" | "mesh";

/** One colour stop: a CSS colour and its place along the gradient, 0 to 100. */
export type GradientStop = { color: string; at: number };

/** One colour point of a mesh, placed in percent of the frame (-50 to 150: it may sit outside). */
export type MeshPoint = { color: string; x: number; y: number };

export type Gradient = {
  kind: GradientKind;
  /** Direction of a linear gradient, start of a conic one, in degrees (0 = towards the top). */
  angle: number;
  /** Linear, radial and conic gradients: 2 to 8 stops. */
  stops: GradientStop[];
  /** Mesh: 2 to 8 points. */
  points: MeshPoint[];
  /** Centre of a radial or conic gradient, in percent. */
  center: { x: number; y: number };
  /** Shape of a radial gradient. */
  shape: "circle" | "ellipse";
};

export const MIN_COLORS = 2;
export const MAX_COLORS = 8;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const round = (v: number, digits = 1) => {
  const f = 10 ** digits;
  return Math.round(v * f) / f;
};

/** A gradient with every field present and in range: stops sorted, at most 8 colours, angle in [0, 360). */
export function normalizeGradient(input: Partial<Gradient> & { kind?: GradientKind }): Gradient {
  const kind: GradientKind = input.kind && ["linear", "radial", "conic", "mesh"].includes(input.kind) ? input.kind : "linear";
  const stops = (input.stops ?? [])
    .filter((s) => s && typeof s.color === "string" && s.color.trim())
    .slice(0, MAX_COLORS)
    .map((s) => ({ color: s.color.trim(), at: round(clamp(Number.isFinite(s.at) ? s.at : 0, 0, 100)) }))
    .sort((a, b) => a.at - b.at);
  const points = (input.points ?? [])
    .filter((p) => p && typeof p.color === "string" && p.color.trim())
    .slice(0, MAX_COLORS)
    // A point may sit outside the frame: its colour then enters from the edge, like light.
    .map((p) => ({ color: p.color.trim(), x: round(clamp(Number.isFinite(p.x) ? p.x : 50, -50, 150)), y: round(clamp(Number.isFinite(p.y) ? p.y : 50, -50, 150)) }));
  const angle = (((Number.isFinite(input.angle) ? (input.angle as number) : 180) % 360) + 360) % 360;
  const cx = Number(input.center?.x ?? 50);
  const cy = Number(input.center?.y ?? 50);
  const center = { x: round(clamp(Number.isFinite(cx) ? cx : 50, 0, 100)), y: round(clamp(Number.isFinite(cy) ? cy : 50, 0, 100)) };
  return { kind, angle: round(angle), stops, points, center, shape: input.shape === "circle" ? "circle" : "ellipse" };
}

/** The colours of a gradient, in order: its stops, or its mesh points. */
export function gradientColors(g: Gradient): string[] {
  return g.kind === "mesh" ? g.points.map((p) => p.color) : g.stops.map((s) => s.color);
}

/** Stops spread evenly over 0..100. */
export function evenStops(colors: string[]): GradientStop[] {
  const n = colors.length;
  return colors.map((color, i) => ({ color, at: n === 1 ? 0 : round((i / (n - 1)) * 100) }));
}

/* ------------------------------------------------------------- colour maths */

export type Rgb = [number, number, number];
export type Oklab = [number, number, number];

const HEX = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;

/** Whether a string is a #rgb or #rrggbb colour. */
export function isHex(value: string): boolean {
  return HEX.test(value.trim());
}

/** `#rgb` or `#rrggbb` → [r, g, b] in 0..1; null when it is not a hex colour. */
export function hexToRgb(hex: string): Rgb | null {
  const m = hex.trim().match(HEX);
  if (!m) return null;
  let h = m[1];
  if (h.length === 3) h = h.replace(/./g, (c) => c + c);
  const n = parseInt(h, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export function rgbToHex([r, g, b]: Rgb): string {
  return `#${[r, g, b]
    .map((c) =>
      Math.round(clamp(c, 0, 1) * 255)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGamma = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.sign(c) * Math.abs(c) ** (1 / 2.4) - 0.055);

/** sRGB (0..1) → OKLab. */
export function rgbToOklab([r, g, b]: Rgb): Oklab {
  const R = toLinear(r);
  const G = toLinear(g);
  const B = toLinear(b);
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

/** OKLab → linear sRGB, unclipped. */
function oklabToLinear([L, a, b]: Oklab): Rgb {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
}

/** OKLab → sRGB (0..1), clipped. */
export function oklabToRgb(lab: Oklab): Rgb {
  const [r, g, b] = oklabToLinear(lab);
  return [clamp(toGamma(r), 0, 1), clamp(toGamma(g), 0, 1), clamp(toGamma(b), 0, 1)];
}

export function hexToOklab(hex: string): Oklab | null {
  const rgb = hexToRgb(hex);
  return rgb ? rgbToOklab(rgb) : null;
}

export function oklabToHex(lab: Oklab): string {
  return rgbToHex(oklabToRgb(lab));
}

const inGamut = (lab: Oklab) => oklabToLinear(lab).every((c) => c >= -0.0005 && c <= 1.0005);

/**
 * OKLCH (L 0..1, C, H in degrees) → `#rrggbb`. Out-of-gamut colours keep their lightness and hue and
 * lose chroma until they fit, so vivid hues never clip into a different colour.
 */
export function oklch(L: number, C: number, H: number): string {
  const h = (H * Math.PI) / 180;
  const at = (c: number): Oklab => [L, c * Math.cos(h), c * Math.sin(h)];
  if (inGamut(at(C))) return oklabToHex(at(C));
  let lo = 0;
  let hi = C;
  for (let i = 0; i < 18; i++) {
    const mid = (lo + hi) / 2;
    if (inGamut(at(mid))) lo = mid;
    else hi = mid;
  }
  return oklabToHex(at(lo));
}

/** `#rrggbb` → [L, C, H]. */
export function hexToOklch(hex: string): [number, number, number] | null {
  const lab = hexToOklab(hex);
  if (!lab) return null;
  const [L, a, b] = lab;
  const C = Math.hypot(a, b);
  const H = C < 1e-4 ? 0 : ((((Math.atan2(b, a) * 180) / Math.PI) % 360) + 360) % 360;
  return [L, C, H];
}

/** The colour between two hex colours at t (0..1), mixed in OKLab. */
export function mixOklab(a: string, b: string, t: number): string {
  const A = hexToOklab(a);
  const B = hexToOklab(b);
  if (!A || !B) return t < 0.5 ? a : b;
  return oklabToHex([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]);
}

/** Distance between two hex colours in OKLab (0 = same, about 0.02 = barely visible). */
export function deltaE(a: string, b: string): number {
  const A = hexToOklab(a);
  const B = hexToOklab(b);
  if (!A || !B) return 0;
  return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]);
}

/** WCAG relative luminance of a hex colour (0..1). */
export function luminance(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0;
  const [r, g, b] = rgb.map(toLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** The average colour of a list (in OKLab), for a fallback background. */
export function averageColor(colors: string[]): string {
  const labs = colors.map(hexToOklab).filter((x): x is Oklab => x !== null);
  if (!labs.length) return colors[0] ?? "#000000";
  const sum = labs.reduce<Oklab>((s, c) => [s[0] + c[0], s[1] + c[1], s[2] + c[2]], [0, 0, 0]);
  return oklabToHex([sum[0] / labs.length, sum[1] / labs.length, sum[2] / labs.length]);
}

/** Whether text on these colours reads better dark (true) or light (false). */
export function prefersDarkText(colors: string[]): boolean {
  const L = luminance(averageColor(colors));
  return (L + 0.05) / 0.05 >= 1.05 / (L + 0.05);
}

/* ----------------------------------------------------------- CSS output */

/**
 * Stops with a midpoint mixed in OKLab wherever the browser's sRGB interpolation would turn
 * muddy (blue to yellow through grey). Two levels deep, so wide hue jumps stay clean in every browser.
 */
export function smoothStops(stops: GradientStop[], depth = 2): GradientStop[] {
  if (depth === 0) return stops;
  const out: GradientStop[] = [];
  let added = false;
  for (let i = 0; i < stops.length; i++) {
    out.push(stops[i]);
    const next = stops[i + 1];
    if (!next || !isHex(stops[i].color) || !isHex(next.color) || next.at - stops[i].at < 4) continue;
    const a = hexToRgb(stops[i].color)!;
    const b = hexToRgb(next.color)!;
    const srgbMid = rgbToHex([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
    const labMid = mixOklab(stops[i].color, next.color, 0.5);
    if (deltaE(srgbMid, labMid) > 0.025) {
      out.push({ color: labMid, at: round((stops[i].at + next.at) / 2) });
      added = true;
    }
  }
  return added ? smoothStops(out, depth - 1) : out;
}

const stopList = (stops: GradientStop[]) => stops.map((s) => `${s.color} ${round(s.at)}%`).join(", ");

/** A colour at some strength over nothing (works for var() too). */
const fade = (color: string, pct: number) => (pct >= 100 ? color : pct <= 0 ? "transparent" : `color-mix(in oklab, ${color} ${pct}%, transparent)`);

/**
 * A mesh as stacked radial layers: each point is a soft, wide pool of colour whose strength eases
 * out (100 %, 62 %, 26 %, 0), so no pool has an edge. The first point is the ground colour.
 */
export function meshLayers(points: MeshPoint[], spread = 70): string {
  if (!points.length) return "transparent";
  const pool = (p: MeshPoint, size: number) =>
    `radial-gradient(in oklab ${size}% ${round(size * 1.15)}% at ${round(p.x)}% ${round(p.y)}%, ${p.color} 0%, ${fade(p.color, 62)} 28%, ${fade(p.color, 26)} 58%, transparent 100%)`;
  return [...points.slice(1).map((p) => pool(p, spread)), pool(points[0], spread + 20)].join(", ");
}

export type CssOptions = {
  /** Interpolate in OKLab (`in oklab`, modern browsers). false: sRGB with OKLab midpoints added. */
  oklab?: boolean;
};

/** The `background` value of a gradient. Mesh: soft radial pools over its first colour. */
export function gradientCss(input: Gradient, { oklab = true }: CssOptions = {}): string {
  const g = normalizeGradient(input);
  const stops = oklab ? g.stops : smoothStops(g.stops);
  const space = oklab ? "in oklab " : "";
  switch (g.kind) {
    case "linear":
      return `linear-gradient(${space}${round(g.angle)}deg, ${stopList(stops)})`;
    case "radial":
      return `radial-gradient(${space}${g.shape} at ${g.center.x}% ${g.center.y}%, ${stopList(stops)})`;
    case "conic":
      return `conic-gradient(${space}from ${round(g.angle)}deg at ${g.center.x}% ${g.center.y}%, ${stopList(stops)})`;
    case "mesh":
      return `${meshLayers(g.points)}, ${g.points[0]?.color ?? "transparent"}`;
  }
}

/**
 * A CSS declaration block: a plain colour, then an sRGB version (OKLab midpoints added) for older
 * browsers, then the OKLab version that wins where it is understood.
 */
export function gradientDeclaration(g: Gradient): string {
  const colors = gradientColors(g).filter(isHex);
  const fallback = colors.length ? averageColor(colors) : gradientColors(g)[0];
  const lines = [`background-color: ${fallback};`];
  if (g.kind !== "mesh") lines.push(`background: ${gradientCss(g, { oklab: false })};`);
  lines.push(`background: ${gradientCss(g)};`);
  return lines.join("\n");
}

/** Tailwind CSS v4 classes that paint the gradient (arbitrary values, spaces as underscores). */
export function gradientTailwind(g: Gradient, options?: CssOptions): string {
  const n = normalizeGradient(g);
  const tw = (v: string) => v.replace(/\s*,\s*/g, ",").replace(/\s+/g, "_");
  if (n.kind === "mesh") return `bg-[${tw(n.points[0]?.color ?? "transparent")}] bg-[${tw(meshLayers(n.points))}]`;
  return `bg-[${tw(gradientCss(n, options))}]`;
}

/** A React element that paints the gradient, ready to paste. */
export function gradientJsx(g: Gradient, options?: CssOptions): string {
  return `<div\n  aria-hidden\n  className="absolute inset-0"\n  style={{ background: ${JSON.stringify(gradientCss(g, options))} }}\n/>`;
}

/* ----------------------------------------------------------- JSON */

export const GRADIENT_JSON_FORMAT = "dahomey-gradient";
export const GRADIENT_JSON_VERSION = 1;

/** The gradient as a JSON document (format, version, name, gradient), pretty-printed. */
export function gradientToJson(g: Gradient, name?: string): string {
  const n = normalizeGradient(g);
  const body: Record<string, unknown> = { kind: n.kind, angle: n.angle };
  if (n.kind === "mesh") body.points = n.points;
  else body.stops = n.stops;
  if (n.kind === "radial" || n.kind === "conic") body.center = n.center;
  if (n.kind === "radial") body.shape = n.shape;
  return JSON.stringify({ format: GRADIENT_JSON_FORMAT, version: GRADIENT_JSON_VERSION, ...(name ? { name } : {}), gradient: body }, null, 2);
}

export type ParseResult = { ok: true; gradient: Gradient; name?: string } | { ok: false; error: string };

const SAFE_COLOR = /^(#[0-9a-f]{3}|#[0-9a-f]{6}|#[0-9a-f]{8}|var\(--[a-z0-9-]+\)|(rgb|hsl|oklch|oklab)a?\([0-9.,%\s/-]+\)|[a-z]+)$/i;

/** Whether a colour string is safe to put in CSS: a hex, a var(--name), a colour function of numbers, a keyword. */
export function isSafeColor(value: string): boolean {
  return value.length < 64 && SAFE_COLOR.test(value.trim());
}

/** Reads a gradient JSON (as written by gradientToJson, or a bare gradient object) and checks it. */
export function parseGradientJson(text: string): ParseResult {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false, error: "invalid-json" };
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) return { ok: false, error: "not-an-object" };
  const doc = data as Record<string, unknown>;
  const raw = (doc.gradient && typeof doc.gradient === "object" ? doc.gradient : doc) as Record<string, unknown>;
  const kind = raw.kind;
  if (kind !== "linear" && kind !== "radial" && kind !== "conic" && kind !== "mesh") return { ok: false, error: "unknown-kind" };
  const list = (kind === "mesh" ? raw.points : raw.stops) as unknown;
  if (!Array.isArray(list)) return { ok: false, error: kind === "mesh" ? "missing-points" : "missing-stops" };
  if (list.length < MIN_COLORS || list.length > MAX_COLORS) return { ok: false, error: "color-count" };
  for (const item of list) {
    const color = item && typeof item === "object" ? (item as { color?: unknown }).color : undefined;
    if (typeof color !== "string" || !isSafeColor(color)) return { ok: false, error: "bad-color" };
  }
  const gradient = normalizeGradient({
    kind,
    angle: typeof raw.angle === "number" ? raw.angle : undefined,
    stops: kind === "mesh" ? [] : (list as GradientStop[]).map((s) => ({ color: s.color, at: Number(s.at) })),
    points: kind === "mesh" ? (list as MeshPoint[]).map((p) => ({ color: p.color, x: Number(p.x), y: Number(p.y) })) : [],
    center: raw.center && typeof raw.center === "object" ? (raw.center as Gradient["center"]) : undefined,
    shape: raw.shape === "circle" ? "circle" : "ellipse",
  });
  const name = typeof doc.name === "string" ? doc.name.slice(0, 80) : undefined;
  return name ? { ok: true, gradient, name } : { ok: true, gradient };
}

/* ----------------------------------------------------------- random and palettes */

/** A small seeded random generator (mulberry32): the same seed gives the same sequence. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0 || 0x9e3779b9;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type HarmonyRule = "analogous" | "complementary" | "triadic" | "split" | "monochrome";
export const HARMONY_RULES: HarmonyRule[] = ["analogous", "complementary", "triadic", "split", "monochrome"];

/** Hue offsets of each rule around a base hue, in the order the colours are drawn. */
const HARMONY_HUES: Record<HarmonyRule, number[]> = {
  analogous: [0, 24, 48, -24, 72, -48, 96, -72],
  complementary: [0, 180, 20, 200, -20, 160, 40, 220],
  triadic: [0, 120, 240, 20, 140, 260, 40, 160],
  split: [0, 150, 210, 18, 168, 228, -18, 192],
  monochrome: [0, 0, 0, 0, 0, 0, 0, 0],
};

/**
 * Colours that belong together: a base hue from the seed, the rule's hue offsets, and a lightness
 * ramp that alternates so neighbours never sit at the same value. Chroma stays moderate (vivid,
 * never neon) and is pulled back into sRGB without shifting the hue.
 */
export function harmonious(rule: HarmonyRule, count: number, seed: number, { dark = false }: { dark?: boolean } = {}): string[] {
  const rand = seededRandom(seed);
  const n = clamp(Math.round(count), MIN_COLORS, MAX_COLORS);
  const base = rand() * 360;
  // Calm by default: moderate chroma, close lightness, never neon.
  const chroma = 0.05 + rand() * 0.06;
  const lights = dark ? [0.22, 0.34, 0.18, 0.28, 0.4, 0.2, 0.31, 0.25] : [0.93, 0.84, 0.96, 0.88, 0.8, 0.94, 0.86, 0.97];
  const jitter = () => (rand() - 0.5) * 10;
  return Array.from({ length: n }, (_, i) => {
    const hue = base + HARMONY_HUES[rule][i] + jitter();
    const L = rule === "monochrome" ? (dark ? 0.16 : 0.78) + (i / Math.max(1, n - 1)) * (dark ? 0.24 : 0.2) : lights[i] + (rand() - 0.5) * 0.02;
    // The first colour leads; the others are quieter, so one mass carries the colour.
    const C = (rule === "monochrome" ? chroma * (0.5 + 0.5 * Math.sin((i / n) * Math.PI)) : chroma * (i === 0 ? 1.15 : 0.55 + rand() * 0.3)) * (dark ? 1 : 0.8);
    return oklch(L, C, hue);
  });
}

/** A pleasant spread of n mesh points for a seed: a golden-angle spiral, nudged a little. */
export function meshLayout(n: number, seed = 1): { x: number; y: number }[] {
  const rand = seededRandom(seed);
  const turn = rand() * Math.PI * 2;
  return Array.from({ length: n }, (_, i) => {
    const r = n === 1 ? 0 : 0.18 + 0.32 * Math.sqrt((i + 0.5) / n);
    const a = turn + i * 2.39996323;
    return {
      x: round(clamp(50 + Math.cos(a) * r * 100 + (rand() - 0.5) * 8, 4, 96)),
      y: round(clamp(50 + Math.sin(a) * r * 100 + (rand() - 0.5) * 8, 4, 96)),
    };
  });
}

/** A gradient of a given kind from a list of colours (a palette, a theme, an extraction). */
export function gradientFromColors(colors: string[], kind: GradientKind, { angle = 135, seed = 1 }: { angle?: number; seed?: number } = {}): Gradient {
  const list = colors.slice(0, MAX_COLORS);
  while (list.length < MIN_COLORS) list.push(list[list.length - 1] ?? "#888888");
  if (kind === "mesh") {
    const spots = meshLayout(list.length, seed);
    return normalizeGradient({ kind, angle, points: list.map((color, i) => ({ color, ...spots[i] })) });
  }
  // A conic gradient closes on its first colour, so the seam disappears.
  const ring = kind === "conic" ? [...list.slice(0, MAX_COLORS - 1), list[0]] : list;
  return normalizeGradient({ kind, angle: kind === "conic" ? 0 : angle, stops: evenStops(ring) });
}

/**
 * The main colours of an image (RGBA bytes, as from getImageData): k-means in OKLab on a sample of
 * pixels, seeded so the same image gives the same palette. Ordered from light to dark; transparent
 * pixels are skipped.
 */
export function extractPalette(rgba: ArrayLike<number>, k = 5, seed = 7): string[] {
  const samples: Oklab[] = [];
  const total = Math.floor(rgba.length / 4);
  const step = Math.max(1, Math.floor(total / 4000));
  for (let i = 0; i < total; i += step) {
    if (rgba[i * 4 + 3] < 128) continue;
    samples.push(rgbToOklab([rgba[i * 4] / 255, rgba[i * 4 + 1] / 255, rgba[i * 4 + 2] / 255]));
  }
  if (!samples.length) return [];
  const rand = seededRandom(seed);
  const K = Math.min(clamp(Math.round(k), 1, MAX_COLORS), samples.length);
  const d2 = (a: Oklab, b: Oklab) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
  // k-means++ start: each next centre far from the ones already picked.
  const centres: Oklab[] = [samples[Math.floor(rand() * samples.length)]];
  while (centres.length < K) {
    const dist = samples.map((s) => Math.min(...centres.map((c) => d2(s, c))));
    const sum = dist.reduce((a, b) => a + b, 0);
    if (sum === 0) break;
    let pick = rand() * sum;
    let idx = 0;
    while (pick > dist[idx] && idx < dist.length - 1) pick -= dist[idx++];
    centres.push(samples[idx]);
  }
  const counts: number[] = new Array(centres.length).fill(0);
  for (let iter = 0; iter < 12; iter++) {
    const acc = centres.map<Oklab>(() => [0, 0, 0]);
    counts.fill(0);
    for (const s of samples) {
      let best = 0;
      let bd = Infinity;
      for (let j = 0; j < centres.length; j++) {
        const d = d2(s, centres[j]);
        if (d < bd) {
          bd = d;
          best = j;
        }
      }
      acc[best][0] += s[0];
      acc[best][1] += s[1];
      acc[best][2] += s[2];
      counts[best]++;
    }
    for (let j = 0; j < centres.length; j++) if (counts[j]) centres[j] = [acc[j][0] / counts[j], acc[j][1] / counts[j], acc[j][2] / counts[j]];
  }
  return centres
    .map((c, j) => ({ c, n: counts[j] }))
    .filter((x) => x.n > 0)
    .sort((a, b) => b.c[0] - a.c[0])
    .map((x) => oklabToHex(x.c));
}

/* ----------------------------------------------------------- mesh sampling */

/** The exponent of the mesh's inverse-distance blend, shared with the WebGL shader. */
export const MESH_FALLOFF = 1.4;
/** Softens the blend right at a point, shared with the WebGL shader. */
export const MESH_SOFTNESS = 0.08;

/**
 * The colour of a mesh at (x, y) in percent, without the noise warp: inverse-distance weights in
 * OKLab, the blend the WebGL mesh draws. Used for still exports when WebGL is missing.
 */
export function meshColorAt(points: { lab: Oklab; x: number; y: number }[], x: number, y: number, aspect = 1): Oklab {
  let w = 0;
  const acc: Oklab = [0, 0, 0];
  for (const p of points) {
    const dx = ((x - p.x) / 100) * aspect;
    const dy = (y - p.y) / 100;
    const k = 1 / (dx * dx + dy * dy + MESH_SOFTNESS) ** MESH_FALLOFF;
    acc[0] += p.lab[0] * k;
    acc[1] += p.lab[1] * k;
    acc[2] += p.lab[2] * k;
    w += k;
  }
  return [acc[0] / w, acc[1] / w, acc[2] / w];
}
