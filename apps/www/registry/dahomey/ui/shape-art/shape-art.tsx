/*
 * Shape art: one silhouette drawn as three layers (a solid face, a cast shadow and a
 * rear outline), in the theme's colours, still or breathing.
 * Layer model after Cojeev's ShapeArtwork (https://cojeev.com/ui/docs/shape),
 * MIT License, Copyright (c) 2026 Sanjay Kumar. Rewritten for Dahomey Design: theme
 * tokens, no dependency, breathing by point interpolation. See THIRD_PARTY.md.
 */
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { SHAPES, contourPath, isShapeName, mixPoints, scaledPoints, type Point, type ShapeName } from "./shapes";

/** The theme's colours by name; anything else is read as a CSS colour (hex, rgb, hsl, oklch). */
export const SHAPE_TOKENS = { primary: "var(--primary)", "brand-2": "var(--brand-2)", "brand-3": "var(--brand-3)", foreground: "var(--foreground)" } as const;
export type ShapeToken = keyof typeof SHAPE_TOKENS;

export type ShapeArtOptions = {
  /** The silhouette. Unknown names fall back to `daisy`. */
  shape?: ShapeName;
  /** A theme colour (`primary`, `brand-2`, `brand-3`, `foreground`) or a CSS colour. */
  color?: ShapeToken | (string & {});
  /** Rotation of the silhouette, in degrees. */
  rotation?: number;
  /** False draws the face as an outline. */
  filled?: boolean;
  /** The cast shadow: the silhouette again, offset, in a deep tint of the colour. */
  shadow?: boolean;
  /** Direction of the cast shadow, in degrees clockwise from the right. */
  shadowAngle?: number;
  /** The rear outline: a fine contour behind the face, turned by `echoAngle`. */
  echo?: boolean;
  echoAngle?: number;
  /** `breathe` morphs the silhouette towards `breatheTo` (or a slightly smaller self) and back. */
  motion?: "still" | "breathe";
  breatheTo?: ShapeName;
  /** Length of one breath, in seconds (4 to 20). */
  duration?: number;
  /** Accessible name. Without it the drawing is decorative. */
  label?: string;
};

export type ShapeArtProps = Omit<React.ComponentProps<"svg">, "children" | "color"> & ShapeArtOptions;

const SAFE_COLOR = /^(#[\da-f]{3,4}|#[\da-f]{6}|#[\da-f]{8}|(rgb|rgba|hsl|hsla|oklch|oklab)\(\s*-?[\d.]+%?(\s*[,\s/]\s*-?[\d.]+%?(deg)?){2,3}\s*\))$/i;

/** The CSS paint of a colour option: a theme variable, a safe CSS colour, or the primary colour. */
export function shapeColor(color: ShapeArtOptions["color"]): string {
  if (color && Object.hasOwn(SHAPE_TOKENS, color)) return SHAPE_TOKENS[color as ShapeToken];
  if (typeof color === "string" && SAFE_COLOR.test(color.trim())) return color.trim();
  return SHAPE_TOKENS.primary;
}

const angle = (value: number | undefined, fallback: number) => {
  const a = Number.isFinite(value) ? (value as number) : fallback;
  return Number(((((a % 360) + 540) % 360) - 180).toFixed(2));
};
const clampDuration = (value: number | undefined) => (Number.isFinite(value) ? Math.min(20, Math.max(4, value as number)) : 8);

type Layer = { key: "shadow" | "echo" | "face"; transform: string; filled: boolean; opacity: number; width: number };

/** Everything needed to draw the options: resolved values and the three layers, back to front. */
export function shapeArtModel(options: ShapeArtOptions = {}) {
  const shape = isShapeName(options.shape) ? options.shape : "daisy";
  const rotation = angle(options.rotation, 0);
  const shadowAngle = angle(options.shadowAngle, 45);
  const echoAngle = angle(options.echoAngle, -18);
  const filled = options.filled ?? true;
  const shadow = options.shadow ?? true;
  const echo = options.echo ?? true;
  const dx = Number((Math.cos((shadowAngle * Math.PI) / 180) * 8).toFixed(2));
  const dy = Number((Math.sin((shadowAngle * Math.PI) / 180) * 8).toFixed(2));
  const layers: Layer[] = [
    ...(shadow ? [{ key: "shadow" as const, transform: `translate(${dx} ${dy}) rotate(${rotation} 50 50)`, filled, opacity: 1, width: 1.5 }] : []),
    ...(echo ? [{ key: "echo" as const, transform: `translate(8 -6) rotate(${angle(rotation + echoAngle, 0)} 50 50)`, filled: false, opacity: 0.5, width: 0.9 }] : []),
    { key: "face", transform: `rotate(${rotation} 50 50)`, filled, opacity: 1, width: 1.6 },
  ];
  const motion = options.motion === "breathe" ? "breathe" : "still";
  const breatheTo = isShapeName(options.breatheTo) && options.breatheTo !== shape ? options.breatheTo : undefined;
  return { shape, rotation, shadowAngle, echoAngle, filled, shadow, echo, layers, motion, breatheTo, duration: clampDuration(options.duration), label: options.label, path: SHAPES[shape].path } as const;
}

/** The far end of a breath: another silhouette, or the same one a little smaller. */
function breathTarget(shape: ShapeName, to: ShapeName | undefined): Point[] {
  return to ? SHAPES[to].points : scaledPoints(SHAPES[shape].points, 0.88);
}

const escapeXml = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]!);

/** Resolved colours for a standalone file: the face, its shadow and the rear outline. */
export type ShapeArtPaint = { face: string; shadow: string; echo: string };

/** A standalone SVG of the options, painted with resolved colours (no CSS variables). */
export function shapeArtSvg(options: ShapeArtOptions, paint: ShapeArtPaint, size = 512): string {
  const m = shapeArtModel(options);
  const semantics = m.label ? ` role="img" aria-label="${escapeXml(m.label)}"` : ' aria-hidden="true"';
  const layers = m.layers
    .map((l) => {
      const colour = escapeXml(paint[l.key]);
      return `  <g transform="${l.transform}" opacity="${l.opacity}"><path d="${m.path}" fill="${l.filled ? colour : "none"}" stroke="${l.filled ? "none" : colour}" stroke-width="${l.width}" stroke-linejoin="round"/></g>`;
    })
    .join("\n");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12 -12 124 124" width="${size}" height="${size}"${semantics}>\n${m.label ? `  <title>${escapeXml(m.label)}</title>\n` : ""}${layers}\n</svg>\n`;
}

/** The React usage of the options, for the installed component. */
export function shapeArtCode(options: ShapeArtOptions): string {
  const m = shapeArtModel(options);
  const color = options.color && Object.hasOwn(SHAPE_TOKENS, options.color) ? options.color : shapeColor(options.color);
  const props = [
    `shape="${m.shape}"`,
    `color="${color}"`,
    ...(m.rotation ? [`rotation={${m.rotation}}`] : []),
    ...(m.filled ? [] : ["filled={false}"]),
    ...(m.shadow ? (m.shadowAngle !== 45 ? [`shadowAngle={${m.shadowAngle}}`] : []) : ["shadow={false}"]),
    ...(m.echo ? (m.echoAngle !== -18 ? [`echoAngle={${m.echoAngle}}`] : []) : ["echo={false}"]),
    ...(m.motion === "breathe" ? ['motion="breathe"', ...(m.breatheTo ? [`breatheTo="${m.breatheTo}"`] : []), `duration={${m.duration}}`] : []),
    ...(m.label ? [`label="${m.label.replace(/"/g, "&quot;")}"`] : []),
    'className="size-48"',
  ];
  return ['import { ShapeArt } from "@/components/dahomey/shape-art/shape-art";', "", "<ShapeArt", ...props.map((p) => `  ${p}`), "/>"].join("\n");
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const q = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(q.matches);
    update();
    q.addEventListener("change", update);
    return () => q.removeEventListener("change", update);
  }, []);
  return reduced;
}

/** One silhouette as artwork: shadow, rear outline and face, back to front. Breathes only on screen and without reduced motion. */
export function ShapeArt({ shape, color, rotation, filled, shadow, shadowAngle, echo, echoAngle, motion, breatheTo, duration, label, className, ...props }: ShapeArtProps) {
  const m = shapeArtModel({ shape, rotation, filled, shadow, shadowAngle, echo, echoAngle, motion, breatheTo, duration, label });
  const fill = shapeColor(color);
  const paint: Record<Layer["key"], string> = {
    face: fill,
    shadow: `color-mix(in srgb, ${fill} 38%, var(--background))`,
    echo: "var(--foreground)",
  };
  const host = React.useRef<SVGSVGElement>(null);
  const reduced = usePrefersReducedMotion();
  const breathing = m.motion === "breathe" && !reduced;

  React.useEffect(() => {
    const svg = host.current;
    if (!svg || !breathing || typeof IntersectionObserver === "undefined") return;
    const paths = [...svg.querySelectorAll<SVGPathElement>("path[data-shape-path]")];
    const from = SHAPES[m.shape].points;
    const to = breathTarget(m.shape, m.breatheTo);
    let frame = 0;
    let start = 0;
    let visible = true;
    const tick = (now: number) => {
      if (!start) start = now;
      const phase = (((now - start) / 1000) % m.duration) / m.duration;
      const d = contourPath(mixPoints(from, to, (1 - Math.cos(phase * Math.PI * 2)) / 2));
      for (const p of paths) p.setAttribute("d", d);
      frame = visible ? requestAnimationFrame(tick) : 0;
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) frame = requestAnimationFrame(tick);
    });
    io.observe(svg);
    frame = requestAnimationFrame(tick);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      for (const p of paths) p.setAttribute("d", SHAPES[m.shape].path);
    };
  }, [breathing, m.shape, m.breatheTo, m.duration]);

  return (
    <svg
      ref={host}
      viewBox="-12 -12 124 124"
      data-slot="shape-art"
      data-shape={m.shape}
      data-motion={breathing ? "breathe" : "still"}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
      className={cn("block overflow-visible", className)}
      {...props}
    >
      {m.layers.map((l) => (
        <g key={l.key} data-layer={l.key} transform={l.transform} opacity={l.opacity}>
          <path
            data-shape-path=""
            d={m.path}
            fill={l.filled ? paint[l.key] : "none"}
            stroke={l.filled ? "none" : paint[l.key]}
            strokeWidth={l.width}
            strokeLinejoin="round"
          />
        </g>
      ))}
    </svg>
  );
}
