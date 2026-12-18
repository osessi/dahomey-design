/*
 * Isometric engine for Dahomey Design.
 *
 * The projection, the rounded rings, the hull of two rings, the front run that
 * becomes the dim crease and the fillet are ported from @lucasmarkes/hairline
 * (src/core/iso.ts), https://github.com/lucasmarkes/hairline, under this licence:
 *
 * MIT License
 *
 * Copyright (c) 2026 Lucas Marques
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 *
 * Everything else (figures as data, styles applied at render time, the SVG
 * output) is Dahomey Design's own. This file has no dependency: it runs on the
 * server, in the browser and in Node.
 */
import type { Figure, IsoStyle, Part, Tone } from "./types";

export const VIEW_W = 400;
export const VIEW_H = 320;
export const VIEW_BOX = `0 0 ${VIEW_W} ${VIEW_H}`;
/** Room kept free around the drawing, in viewBox units. */
const MARGIN = 26;
/** The 700ms lift curve, as CSS. */
export const LIFT_EASE = "cubic-bezier(0.32, 0.72, 0, 1)";
export const LIFT_MS = 700;

type Pt = [number, number];
type Sample = { u: number; v: number; nu: number; nv: number };

/* ----------------------------------------------------------------- geometry */

const AZ = Math.PI / 4;
const K = 0.5;
const ZF = Math.sqrt(1 - K * K);
const COS = Math.cos(AZ);
const SIN = Math.sin(AZ);

/** The 2:1 camera at scale 1, centred on the origin. */
export function project(x: number, y: number, z: number): Pt {
  const X = x * COS - y * SIN;
  const Y = x * SIN + y * COS;
  return [X, Y * K - z * ZF];
}

/** Whether a ring sample's outward normal faces the camera. */
const front = (q: Sample) => q.nu * SIN + q.nv * COS >= -1e-6;

function rrect(u0: number, v0: number, u1: number, v1: number, r: number, n = 5): Sample[] {
  r = Math.max(0, Math.min(r, (u1 - u0) / 2, (v1 - v0) / 2));
  const out: Sample[] = [];
  const corners: [number, number, number][] = [
    [u1 - r, v1 - r, 0],
    [u0 + r, v1 - r, 90],
    [u0 + r, v0 + r, 180],
    [u1 - r, v0 + r, 270],
  ];
  for (const [cu, cv, a0] of corners)
    for (let k = 0; k <= n; k++) {
      const a = ((a0 + (90 * k) / n) * Math.PI) / 180;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      out.push({ u: cu + r * ca, v: cv + r * sa, nu: ca, nv: sa });
    }
  return out;
}

function circle(cx: number, cy: number, R: number, n = 48): Sample[] {
  const out: Sample[] = [];
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    out.push({ u: cx + R * ca, v: cy + R * sa, nu: ca, nv: sa });
  }
  return out;
}

/** Convex hull of screen points (monotone chain). */
export function hull(input: Pt[]): Pt[] {
  const pts = input.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: Pt, a: Pt, b: Pt) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: Pt[] = [];
  const up: Pt[] = [];
  for (const p of pts) {
    while (lo.length > 1 && cross(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop();
    lo.push(p);
  }
  for (let i = pts.length - 1; i >= 0; i--) {
    const p = pts[i];
    while (up.length > 1 && cross(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop();
    up.push(p);
  }
  lo.pop();
  up.pop();
  return lo.concat(up);
}

/** The one cyclic run of samples that pass `keep`. */
function run(ring: Sample[], keep: (q: Sample) => boolean): Sample[] {
  const n = ring.length;
  let s = -1;
  for (let i = 0; i < n; i++)
    if (keep(ring[i]) && !keep(ring[(i + n - 1) % n])) {
      s = i;
      break;
    }
  if (s < 0) return keep(ring[0]) ? ring.slice() : [];
  const out: Sample[] = [];
  for (let k = 0; k < n && keep(ring[(s + k) % n]); k++) out.push(ring[(s + k) % n]);
  return out;
}

/** Rounds every vertex of a closed polygon; each vertex becomes n + 1 points. */
function fillet(pts: Pt[], r: number, n = 4): Pt[] {
  const m = pts.length;
  const out: Pt[] = [];
  for (let i = 0; i < m; i++) {
    const a = pts[(i + m - 1) % m];
    const p = pts[i];
    const b = pts[(i + 1) % m];
    const la = Math.hypot(a[0] - p[0], a[1] - p[1]);
    const lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const t = Math.min(r, la / 2, lb / 2);
    const p1: Pt = [p[0] + ((a[0] - p[0]) / la) * t, p[1] + ((a[1] - p[1]) / la) * t];
    const p2: Pt = [p[0] + ((b[0] - p[0]) / lb) * t, p[1] + ((b[1] - p[1]) / lb) * t];
    for (let k = 0; k <= n; k++) {
      const s = k / n;
      const w = 1 - s;
      out.push([w * w * p1[0] + 2 * w * s * p[0] + s * s * p2[0], w * w * p1[1] + 2 * w * s * p[1] + s * s * p2[1]]);
    }
  }
  return out;
}

const at = (ring: Sample[], z: number): Pt[] => ring.map((q) => project(q.u, q.v, z));

/* ----------------------------------------------------------------- elements */

/** What an element is, which decides how each style paints it. */
export type Role = "body" | "crease" | "sil" | "plate" | "detail" | "line" | "dot";

type Sub = { pts: Pt[]; closed: boolean };

export type IsoElement = {
  role: Role;
  tone: Tone;
  group: string | null;
  strong?: boolean;
  level?: "on" | "m" | "off";
  /** Path data, in viewBox units. Empty for dots. */
  d: string;
  /** Dot centre and radius, in viewBox units. */
  c?: Pt;
  r?: number;
  /** A tethered line: its two ends, in viewBox units, and the groups they follow. */
  ends?: { a: Pt; b: Pt; groups: [string | null, string | null] };
};

type Raw = Omit<IsoElement, "d" | "c" | "r" | "ends"> & { subs: Sub[]; c?: Pt; r?: number; ends?: [string | null, string | null] };

function solid(raw: Raw[], part: Part, body: Pt[], crease: Sub[]) {
  const base = { tone: part.tone ?? "base", group: part.group ?? null } as const;
  const outline = hull(body);
  raw.push({ ...base, role: "body", subs: [{ pts: outline, closed: true }] });
  if (crease.length) raw.push({ ...base, role: "crease", subs: crease });
  raw.push({ ...base, role: "sil", subs: [{ pts: outline, closed: true }] });
}

function emit(part: Part, raw: Raw[]) {
  const tone = part.tone ?? "base";
  const group = part.group ?? null;
  switch (part.kind) {
    case "box": {
      const [x, y, z] = part.at;
      const [w, d, h] = part.size;
      const r = part.r ?? 2;
      const b = Math.min(part.inset ?? 1.2, Math.min(w, d) / 2 - 0.2);
      const ring = rrect(x, y, x + w, y + d, r);
      const inner = rrect(x + b, y + b, x + w - b, y + d - b, Math.max(0.3, r - b));
      solid(raw, part, at(ring, z).concat(at(ring, z + h)), [{ pts: at(run(inner, front), z + h), closed: false }]);
      return;
    }
    case "cyl": {
      const [cx, cy, z] = part.at;
      const top = part.top ?? part.radius;
      const b = part.inset ?? 1.2;
      const axis = part.axis ?? "z";
      if (axis !== "z") {
        // Lying down: two caps, the near one (the end facing the viewer) drawn as the crease.
        const cap = (t: number, R: number): Pt[] => {
          const pts: Pt[] = [];
          for (let k = 0; k < 48; k++) {
            const a = (k / 48) * Math.PI * 2;
            const u = R * Math.cos(a);
            const v = R * Math.sin(a);
            pts.push(axis === "x" ? project(cx + t, cy + u, z + v) : project(cx + u, cy + t, z + v));
          }
          return pts;
        };
        const far = cap(0, part.radius);
        const near = cap(part.h, top);
        solid(raw, part, far.concat(near), [{ pts: near, closed: true }]);
        return;
      }
      const foot = circle(cx, cy, part.radius);
      const head = circle(cx, cy, Math.max(0.05, top));
      const crease: Sub[] = top - b > 0.6 ? [{ pts: at(run(circle(cx, cy, top - b), front), z + part.h), closed: false }] : [];
      const extra = (part.rings ?? []).flatMap(([dz, R]) => at(circle(cx, cy, R), z + dz));
      solid(raw, part, at(foot, z).concat(at(head, z + part.h), extra), crease);
      return;
    }
    case "slab": {
      const shape = fillet(part.points, part.r ?? 1, 4);
      const n = shape.length;
      let area = 0;
      let mx = 0;
      let my = 0;
      for (let i = 0; i < n; i++) {
        const a = shape[i];
        const c = shape[(i + 1) % n];
        area += a[0] * c[1] - c[0] * a[1];
        mx += a[0] / n;
        my += a[1] / n;
      }
      const sign = area >= 0 ? 1 : -1;
      // Outward normals from the neighbours, so the crease keeps only the front run.
      const ring: Sample[] = shape.map((p, i) => {
        const a = shape[(i + n - 1) % n];
        const c = shape[(i + 1) % n];
        const tx = c[0] - a[0];
        const ty = c[1] - a[1];
        const l = Math.hypot(tx, ty) || 1;
        return { u: p[0], v: p[1], nu: (sign * ty) / l, nv: (-sign * tx) / l };
      });
      const k = part.top ?? 1;
      const scaled = (s: number): Sample[] => ring.map((q) => ({ ...q, u: mx + (q.u - mx) * s, v: my + (q.v - my) * s }));
      const reach = Math.max(...ring.map((q) => Math.hypot(q.u - mx, q.v - my)));
      const inner = scaled(k * Math.max(0, 1 - 1.4 / Math.max(1, reach)));
      solid(raw, part, at(ring, part.z).concat(at(scaled(k), part.z + part.h)), [{ pts: at(run(inner, front), part.z + part.h), closed: false }]);
      return;
    }
    case "taper": {
      const [x, y, z] = part.at;
      const [w, d, h] = part.size;
      const [tw, td] = part.top;
      const r = part.r ?? 2;
      const tx = x + (w - tw) / 2;
      const ty = y + (d - td) / 2;
      const foot = rrect(x, y, x + w, y + d, r);
      const head = rrect(tx, ty, tx + tw, ty + td, Math.min(r, tw / 2, td / 2));
      const b = 1.2;
      const crease: Sub[] =
        tw > 2 * b + 1 && td > 2 * b + 1
          ? [{ pts: at(run(rrect(tx + b, ty + b, tx + tw - b, ty + td - b, Math.max(0.3, r - b)), front), z + h), closed: false }]
          : [];
      solid(raw, part, at(foot, z).concat(at(head, z + h)), crease);
      return;
    }
    case "extrude": {
      const n = 4;
      const shape = fillet(part.profile, part.r ?? 1, n);
      const lift = (a: number, [u, v]: Pt): Pt => (part.axis === "x" ? project(a, u, v) : project(u, a, v));
      const far = shape.map((p) => lift(part.from, p));
      const near = shape.map((p) => lift(part.to, p));
      const ridges: Sub[] = (part.ridges ?? []).map((i) => {
        const p = shape[i * (n + 1) + n / 2];
        return { pts: [lift(part.from, p), lift(part.to, p)], closed: false };
      });
      solid(raw, part, far.concat(near), [{ pts: near, closed: true }, ...ridges]);
      return;
    }
    case "panel": {
      const [u0, v0, u1, v1] = part.rect;
      const ring = rrect(u0, v0, u1, v1, part.r ?? 1.5, 4);
      const pts = ring.map((q): Pt =>
        part.face === "x" ? project(part.at, q.u, q.v) : part.face === "y" ? project(q.u, part.at, q.v) : project(q.u, q.v, part.at),
      );
      raw.push({ role: part.plate ? "plate" : "detail", tone, group, strong: part.strong, subs: [{ pts, closed: true }] });
      return;
    }
    case "line": {
      const pts = part.points.map((p) => project(p[0], p[1], p[2]));
      const ends = part.ends && pts.length === 2 ? part.ends : undefined;
      raw.push({ role: "line", tone, group: ends ? null : group, strong: part.strong, subs: [{ pts, closed: !!part.closed }], ends });
      return;
    }
    case "dots": {
      for (const p of part.points)
        raw.push({ role: "dot", tone, group, level: part.level ?? "m", subs: [], c: project(p[0], p[1], p[2]), r: part.size ?? 1.4 });
      return;
    }
    case "sphere": {
      const [cx, cy, cz] = part.at;
      const c = project(cx, cy, cz);
      const ring: Pt[] = [];
      for (let k = 0; k < 48; k++) {
        const a = (k / 48) * Math.PI * 2;
        ring.push([c[0] + part.radius * Math.cos(a), c[1] + part.radius * Math.sin(a)]);
      }
      const equator = at(run(circle(cx, cy, part.radius * 0.97), front), cz);
      solid(raw, part, ring, [{ pts: equator, closed: false }]);
      return;
    }
  }
}

/* ------------------------------------------------------------------- layout */

export type GroupInfo = {
  id: string;
  /** Rest centre, in viewBox units: what the pointer is tested against (it never moves). */
  centre: Pt;
  /** The group's move, as a screen offset in viewBox units. */
  offset: Pt;
};

export type Layout = {
  scale: number;
  elements: IsoElement[];
  groups: GroupInfo[];
  /** The box holding every pose, rest and moved, in viewBox units: [x0, y0, x1, y1]. */
  bounds: [number, number, number, number];
};

const r2 = (n: number) => Math.round(n * 100) / 100;

function pathOf(subs: Sub[], tf: (p: Pt) => Pt): string {
  return subs
    .filter((s) => s.pts.length > 1)
    .map((s) => "M" + s.pts.map((p) => tf(p).map(r2).join(" ")).join("L") + (s.closed ? "Z" : ""))
    .join("");
}

const cache = new WeakMap<Figure, Layout>();

/**
 * Projects a figure into the 400 × 320 frame. The scale is chosen so that every
 * pose (each group at rest and moved) fits inside the margin, centred.
 */
export function layout(figure: Figure): Layout {
  const hit = cache.get(figure);
  if (hit) return hit;

  const raw: Raw[] = [];
  for (const part of figure.parts) emit(part, raw);

  const unitMove = (g: string | null): Pt => {
    const m = g ? figure.groups[g]?.move : undefined;
    if (!m) return [0, 0];
    const p = project(m[0], m[1], m[2]);
    return [p[0], p[1]];
  };

  // Bounds at scale 1, rest and moved.
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  const grow = (p: Pt, pad = 0) => {
    x0 = Math.min(x0, p[0] - pad);
    y0 = Math.min(y0, p[1] - pad);
    x1 = Math.max(x1, p[0] + pad);
    y1 = Math.max(y1, p[1] + pad);
  };
  for (const e of raw) {
    if (e.ends) {
      const [p0, p1] = e.subs[0].pts;
      const [m0, m1] = e.ends.map(unitMove);
      grow(p0);
      grow(p1);
      grow([p0[0] + m0[0], p0[1] + m0[1]]);
      grow([p1[0] + m1[0], p1[1] + m1[1]]);
      continue;
    }
    const o = unitMove(e.group);
    for (const s of e.subs)
      for (const p of s.pts) {
        grow(p);
        grow([p[0] + o[0], p[1] + o[1]]);
      }
    if (e.c) {
      grow(e.c);
      grow([e.c[0] + o[0], e.c[1] + o[1]]);
    }
  }
  const scale = Math.min((VIEW_W - 2 * MARGIN) / Math.max(1, x1 - x0), (VIEW_H - 2 * MARGIN) / Math.max(1, y1 - y0));
  const ox = VIEW_W / 2 - ((x0 + x1) / 2) * scale;
  const oy = VIEW_H / 2 - ((y0 + y1) / 2) * scale;
  const tf = (p: Pt): Pt => [ox + p[0] * scale, oy + p[1] * scale];

  const elements: IsoElement[] = raw.map((e) => {
    const out: IsoElement = { role: e.role, tone: e.tone, group: e.group, d: pathOf(e.subs, tf) };
    if (e.strong) out.strong = true;
    if (e.level) out.level = e.level;
    if (e.c) {
      out.c = tf(e.c).map(r2) as Pt;
      out.r = e.r;
    }
    if (e.ends) out.ends = { a: tf(e.subs[0].pts[0]), b: tf(e.subs[0].pts[1]), groups: e.ends };
    return out;
  });

  const groups: GroupInfo[] = Object.keys(figure.groups).map((id) => {
    let sx = 0;
    let sy = 0;
    let n = 0;
    for (const e of raw) {
      if (e.group !== id) continue;
      for (const s of e.subs)
        for (const p of s.pts) {
          const q = tf(p);
          sx += q[0];
          sy += q[1];
          n++;
        }
      if (e.c) {
        const q = tf(e.c);
        sx += q[0];
        sy += q[1];
        n++;
      }
    }
    const u = unitMove(id);
    return { id, centre: [n ? sx / n : VIEW_W / 2, n ? sy / n : VIEW_H / 2], offset: [r2(u[0] * scale), r2(u[1] * scale)] };
  });

  const result: Layout = {
    scale,
    elements,
    groups,
    bounds: [ox + x0 * scale, oy + y0 * scale, ox + x1 * scale, oy + y1 * scale],
  };
  cache.set(figure, result);
  return result;
}

/** The group whose rest centre is nearest a viewBox point, or null when the figure has none. */
export function pick(lay: Layout, x: number, y: number): string | null {
  let best: string | null = null;
  let dist = Infinity;
  for (const g of lay.groups) {
    const d = Math.hypot(g.centre[0] - x, g.centre[1] - y);
    if (d < dist) {
      dist = d;
      best = g.id;
    }
  }
  return best;
}

/** Stagger, in ms, of a group following the chosen one: further away starts later. */
export function staggerMs(lay: Layout, id: string, from: string): number {
  const a = lay.groups.find((g) => g.id === id);
  const b = lay.groups.find((g) => g.id === from);
  if (!a || !b) return 0;
  return Math.round(Math.min(240, (Math.hypot(a.centre[0] - b.centre[0], a.centre[1] - b.centre[1]) / 60) * 45));
}

/**
 * The transform that takes a tethered line's ends a and b to a + va and b + vb. Points across
 * the line do not move, so its stroke keeps its width; only its length and direction change.
 * Returns the six numbers of an SVG/CSS matrix(a b c d e f).
 */
export function tether(a: Pt, b: Pt, va: Pt, vb: Pt): [number, number, number, number, number, number] {
  const L2 = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 || 1;
  const ux = (b[0] - a[0]) / L2;
  const uy = (b[1] - a[1]) / L2;
  const dx = vb[0] - va[0];
  const dy = vb[1] - va[1];
  const k = ux * a[0] + uy * a[1];
  // Four decimals: the factors multiply coordinates in the hundreds.
  const r4 = (n: number) => Math.round(n * 1e4) / 1e4;
  return [1 + dx * ux, dy * ux, dx * uy, 1 + dy * uy, va[0] - dx * k, va[1] - dy * k].map(r4) as [number, number, number, number, number, number];
}

/** The screen move of each end of a tethered line, given each group's share of its move. */
export function tetherOf(lay: Layout, el: IsoElement, share: (group: string) => number): [number, number, number, number, number, number] | null {
  if (!el.ends) return null;
  const v = el.ends.groups.map((g): Pt => {
    const o = g ? lay.groups.find((x) => x.id === g)?.offset : undefined;
    const k = g ? share(g) : 0;
    return o ? [o[0] * k, o[1] * k] : [0, 0];
  });
  return tether(el.ends.a, el.ends.b, v[0], v[1]);
}

/* ------------------------------------------------------------------- styles */

/** The four colours a figure is painted with. */
export type Palette = { paper: string; ink: string; accent: string; tone: string };

/** Mixes `a` into `b`, `t` being the share of `a` (0 to 1). */
export type Mixer = (a: string, b: string, t: number) => string;

/** For live SVG: colours are CSS expressions, mixed by the browser. */
export const cssMix: Mixer = (a, b, t) => `color-mix(in srgb, ${a} ${Math.round(t * 100)}%, ${b})`;

/** For files: colours are hex, mixed here, so the SVG opens anywhere. */
export const hexMix: Mixer = (a, b, t) => {
  const pa = parseHex(a);
  const pb = parseHex(b);
  if (!pa || !pb) return a;
  return "#" + pa.map((v, i) => Math.round(v * t + pb[i] * (1 - t)).toString(16).padStart(2, "0")).join("");
};

export function parseHex(hex: string): [number, number, number] | null {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const h = m[1].length === 3 ? m[1].replace(/./g, (c) => c + c) : m[1];
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
}

/** The live palette: the theme tokens, with fallbacks for projects without them. */
export const THEME_PALETTE: Palette = {
  paper: "var(--iso-paper, var(--background, #ffffff))",
  ink: "var(--iso-ink, var(--foreground, #171714))",
  accent: "var(--iso-accent, var(--primary, #c4521a))",
  tone: "var(--iso-tone, var(--brand-2, #6f60e6))",
};

export type Paint = {
  fill: string;
  stroke: string;
  strokeWidth: number;
  dash?: string;
};

/**
 * How one element is painted in one style. `hi` is true for the chosen group (or the
 * resting mark): its strokes take the accent, which is the figure's only highlight.
 */
export function paint(el: IsoElement, style: IsoStyle, pal: Palette, mix: Mixer, width: number, hi: boolean): Paint {
  const dim = mix(pal.ink, pal.paper, 0.46);
  const accentPart = el.tone === "accent";
  const lineInk = style === "two-tone" && accentPart ? pal.accent : pal.ink;
  const dashed = style === "dots" ? `0 ${r2(width * 2.6)}` : undefined;
  const w = style === "dots" ? width * 1.4 : width;

  const bodyFill = (): string => {
    if (style === "duotone") return accentPart ? mix(pal.accent, pal.paper, 0.22) : mix(pal.tone, pal.paper, 0.14);
    if (style === "fill") {
      if (hi) return mix(pal.accent, pal.paper, accentPart ? 1 : 0.34);
      return accentPart ? pal.accent : mix(pal.ink, pal.paper, 0.16);
    }
    return pal.paper;
  };

  switch (el.role) {
    case "body":
      return { fill: bodyFill(), stroke: "none", strokeWidth: 0 };
    case "sil":
      return { fill: "none", stroke: hi ? pal.accent : lineInk, strokeWidth: w, dash: dashed };
    case "crease":
      return {
        fill: "none",
        stroke: hi ? mix(pal.accent, pal.paper, 0.7) : style === "two-tone" && accentPart ? mix(pal.accent, pal.paper, 0.6) : dim,
        strokeWidth: w * 0.8,
        dash: dashed,
      };
    case "plate": {
      const fill = style === "fill" ? (accentPart ? mix(pal.accent, pal.paper, 0.5) : mix(pal.ink, pal.paper, 0.06)) : style === "duotone" && accentPart ? mix(pal.accent, pal.paper, 0.3) : pal.paper;
      return { fill, stroke: hi ? pal.accent : el.strong ? lineInk : dim, strokeWidth: w * (el.strong ? 1 : 0.8) };
    }
    case "detail":
      return { fill: "none", stroke: hi && el.strong ? pal.accent : el.strong ? lineInk : dim, strokeWidth: w * (el.strong ? 1 : 0.8), dash: dashed };
    case "line":
      return { fill: "none", stroke: hi ? pal.accent : el.strong ? lineInk : style === "two-tone" && accentPart ? pal.accent : dim, strokeWidth: w * (el.strong ? 1 : 0.8), dash: dashed };
    case "dot": {
      const fill = el.level === "on" ? pal.accent : el.level === "off" ? dim : hi ? pal.accent : lineInk;
      return { fill, stroke: "none", strokeWidth: 0 };
    }
  }
}

/* --------------------------------------------------------------------- files */

export type RenderOptions = {
  style?: IsoStyle;
  strokeWidth?: number;
  /** Mirrors the drawing left to right: the view from the other corner. */
  mirror?: boolean;
  /** The group drawn moved and lit. Default: none moved, the mark lit. */
  active?: string | null;
};

export const DEFAULTS = { style: "stroke" as IsoStyle, strokeWidth: 1.25 };

/** Whether an element takes the highlight when `lit` is the chosen (or resting) group. */
export function isLit(el: IsoElement, lit: string | null): boolean {
  return lit !== null && (el.group === lit || !!el.ends?.groups.includes(lit));
}

/** The group lit at rest. */
export function markOf(figure: Figure): string | null {
  return figure.mark ?? Object.keys(figure.groups)[0] ?? null;
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

/**
 * The figure as a standalone SVG document, in concrete colours: what « Copier le SVG »
 * and the downloads give. `palette` must hold hex colours.
 */
export function toSvg(figure: Figure, palette: Palette, options: RenderOptions = {}): string {
  const style = options.style ?? DEFAULTS.style;
  const width = options.strokeWidth ?? DEFAULTS.strokeWidth;
  const lay = layout(figure);
  const active = options.active ?? null;
  const lit = active ?? markOf(figure);
  const out: string[] = [];
  out.push(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEW_BOX}" width="${VIEW_W}" height="${VIEW_H}" fill="none" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="${esc(figure.title)}">`,
  );
  out.push(`<title>${esc(figure.title)}</title>`);
  out.push(options.mirror ? `<g transform="matrix(-1 0 0 1 ${VIEW_W} 0)">` : "<g>");
  for (const el of lay.elements) {
    const p = paint(el, style, palette, hexMix, width, isLit(el, lit));
    const g = active && el.group === active ? lay.groups.find((x) => x.id === active) : undefined;
    const m = active && el.ends?.groups.includes(active) ? tetherOf(lay, el, (id) => (id === active ? 1 : 0)) : null;
    const move = g ? ` transform="translate(${g.offset[0]} ${g.offset[1]})"` : m ? ` transform="matrix(${m.join(" ")})"` : "";
    if (el.role === "dot" && el.c) {
      out.push(`<circle cx="${el.c[0]}" cy="${el.c[1]}" r="${el.r}" fill="${p.fill}"${move}/>`);
      continue;
    }
    const stroke = p.stroke === "none" ? "" : ` stroke="${p.stroke}" stroke-width="${r2(p.strokeWidth)}"`;
    const dash = p.dash ? ` stroke-dasharray="${p.dash}"` : "";
    out.push(`<path d="${el.d}" fill="${p.fill}"${stroke}${dash}${move}/>`);
  }
  out.push("</g></svg>");
  return out.join("");
}

/** PascalCase name for a figure's React component, e.g. `server-rack` → `IsoServerRack`. */
export function componentName(figure: Pick<Figure, "slug">): string {
  return "Iso" + figure.slug.replace(/(^|-)([a-z0-9])/g, (_, __, c: string) => c.toUpperCase());
}

/**
 * A standalone React component drawing the figure at rest, in the theme's colours
 * (CSS variables with fallbacks): what « Copier React » gives.
 */
export function toReact(figure: Figure, options: RenderOptions = {}): string {
  const style = options.style ?? DEFAULTS.style;
  const width = options.strokeWidth ?? DEFAULTS.strokeWidth;
  const lay = layout(figure);
  const lit = markOf(figure);
  const name = componentName(figure);
  const lines: string[] = [];
  lines.push(`export function ${name}(props: React.SVGProps<SVGSVGElement>) {`);
  lines.push("  return (");
  lines.push(
    `    <svg viewBox="${VIEW_BOX}" fill="none" strokeLinecap="round" strokeLinejoin="round" role="img" aria-label="${esc(figure.title)}" {...props}>`,
  );
  lines.push(options.mirror ? `      <g transform="matrix(-1 0 0 1 ${VIEW_W} 0)">` : "      <g>");
  for (const el of lay.elements) {
    const p = paint(el, style, THEME_PALETTE, cssMix, width, isLit(el, lit));
    if (el.role === "dot" && el.c) {
      lines.push(`        <circle cx="${el.c[0]}" cy="${el.c[1]}" r="${el.r}" fill="${p.fill}" />`);
      continue;
    }
    const stroke = p.stroke === "none" ? "" : ` stroke="${p.stroke}" strokeWidth={${r2(p.strokeWidth)}}`;
    const dash = p.dash ? ` strokeDasharray="${p.dash}"` : "";
    lines.push(`        <path d="${el.d}" fill="${p.fill}"${stroke}${dash} />`);
  }
  lines.push("      </g>");
  lines.push("    </svg>");
  lines.push("  );");
  lines.push("}");
  return lines.join("\n");
}
