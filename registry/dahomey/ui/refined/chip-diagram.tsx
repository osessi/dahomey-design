"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { useOnScreen, useReducedMotionPref } from "@/components/dahomey/refined/refined-ui";

type Box = { x: number; y: number; w: number; h: number };
type Trace = { d: string; length: number; side: "in" | "out"; index: number };

const MOD_H = 34;
const GAP = 14;

/** Rounds the corners of an orthogonal polyline. */
function roundedPath(points: [number, number][], r = 8): { d: string; length: number } {
  let d = `M${points[0][0]} ${points[0][1]}`;
  let length = 0;
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];
    length += Math.abs(x1 - x0) + Math.abs(y1 - y0);
    const next = points[i + 1];
    if (!next) {
      d += ` L${x1} ${y1}`;
      continue;
    }
    const inLen = Math.abs(x1 - x0) + Math.abs(y1 - y0);
    const outLen = Math.abs(next[0] - x1) + Math.abs(next[1] - y1);
    const k = Math.min(r, inLen / 2, outLen / 2);
    const ax = x1 - Math.sign(x1 - x0) * k;
    const ay = y1 - Math.sign(y1 - y0) * k;
    const bx = x1 + Math.sign(next[0] - x1) * k;
    const by = y1 + Math.sign(next[1] - y1) * k;
    d += ` L${ax} ${ay} Q${x1} ${y1} ${bx} ${by}`;
  }
  return { d, length };
}

/** Lays out modules, chip and traces, across (inputs left) or down (inputs on top). */
export function chipLayout(inputs: string[], outputs: string[], direction: "across" | "down") {
  const most = Math.max(inputs.length, outputs.length, 1);
  if (direction === "across") {
    const W = 640;
    const H = Math.max(200, most * (MOD_H + GAP) + 40);
    const chip: Box = { x: 262, y: H / 2 - Math.max(56, most * 18), w: 116, h: Math.max(112, most * 36) };
    const col = (labels: string[], x: number): Box[] => {
      const total = labels.length * MOD_H + (labels.length - 1) * GAP;
      return labels.map((_, i) => ({ x, y: H / 2 - total / 2 + i * (MOD_H + GAP), w: 150, h: MOD_H }));
    };
    const left = col(inputs, 8);
    const right = col(outputs, W - 158);
    const pins = (n: number) => Array.from({ length: n }, (_, i) => chip.y + (chip.h * (i + 1)) / (n + 1));
    const lp = pins(inputs.length);
    const rp = pins(outputs.length);
    const traces: Trace[] = [
      ...left.map((b, i) => {
        const y0 = b.y + b.h / 2;
        const mid = 158 + 28 + (i % 3) * 18;
        return {
          ...roundedPath([
            [b.x + b.w, y0],
            [mid, y0],
            [mid, lp[i]],
            [chip.x - 6, lp[i]],
          ]),
          side: "in" as const,
          index: i,
        };
      }),
      ...right.map((b, i) => {
        const y0 = b.y + b.h / 2;
        const mid = W - 158 - 28 - (i % 3) * 18;
        return {
          ...roundedPath([
            [chip.x + chip.w + 6, rp[i]],
            [mid, rp[i]],
            [mid, y0],
            [b.x, y0],
          ]),
          side: "out" as const,
          index: i,
        };
      }),
    ];
    return { W, H, chip, left, right, traces, pins: { in: lp.map((y) => [chip.x, y]), out: rp.map((y) => [chip.x + chip.w, y]) } };
  }
  const W = 360;
  const H = 330;
  const chip: Box = { x: W / 2 - 64, y: 122, w: 128, h: 86 };
  const row = (labels: string[], y: number): Box[] => {
    const n = Math.max(1, labels.length);
    const w = Math.min(104, (W - 16 - (n - 1) * 8) / n);
    const total = n * w + (n - 1) * 8;
    return labels.map((_, i) => ({ x: W / 2 - total / 2 + i * (w + 8), y, w, h: MOD_H }));
  };
  const top = row(inputs, 6);
  const bottom = row(outputs, H - 6 - MOD_H);
  const pins = (n: number) => Array.from({ length: n }, (_, i) => chip.x + (chip.w * (i + 1)) / (n + 1));
  const tp = pins(inputs.length);
  const bp = pins(outputs.length);
  const traces: Trace[] = [
    ...top.map((b, i) => {
      const x0 = b.x + b.w / 2;
      const mid = 6 + MOD_H + 22 + (i % 3) * 12;
      return {
        ...roundedPath([
          [x0, b.y + b.h],
          [x0, mid],
          [tp[i], mid],
          [tp[i], chip.y - 6],
        ]),
        side: "in" as const,
        index: i,
      };
    }),
    ...bottom.map((b, i) => {
      const x0 = b.x + b.w / 2;
      const mid = H - 6 - MOD_H - 22 - (i % 3) * 12;
      return {
        ...roundedPath([
          [bp[i], chip.y + chip.h + 6],
          [bp[i], mid],
          [x0, mid],
          [x0, b.y],
        ]),
        side: "out" as const,
        index: i,
      };
    }),
  ];
  return { W, H, chip, left: top, right: bottom, traces, pins: { in: tp.map((x) => [x, chip.y]), out: bp.map((x) => [x, chip.y + chip.h]) } };
}

/**
 * An architecture drawn as a circuit: a chip in the middle with its pins, the sources that feed
 * it on one side, the places it delivers to on the other, joined by traces with rounded elbows.
 * Pulses run along the traces, in then out, one after another. It lays itself across on a wide
 * container and top to bottom on a narrow one. The drawing is an image with a name and a list
 * of its connections for assistive tech; the pulses rest off screen, in a hidden tab and under
 * prefers-reduced-motion.
 */
export function ChipDiagram({
  chip,
  caption,
  inputs,
  outputs,
  label,
  period = 2600,
  className,
}: {
  /** The name on the chip, short: « Moteur ». */
  chip: string;
  /** A second line on the chip, in mono: « v2 · 12 ms ». */
  caption?: string;
  inputs: string[];
  outputs: string[];
  /** The accessible name of the drawing. */
  label: string;
  /** One cycle of pulses, in ms. */
  period?: number;
  className?: string;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const svgRef = React.useRef<SVGSVGElement>(null);
  const reduced = useReducedMotionPref();
  const onScreen = useOnScreen(ref, 0.2);
  const [narrow, setNarrow] = React.useState(false);

  React.useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([e]) => setNarrow(e.contentRect.width < 520));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  React.useEffect(() => {
    const svg = svgRef.current;
    if (!svg || reduced) return;
    const sync = () => (onScreen && document.visibilityState === "visible" ? svg.unpauseAnimations?.() : svg.pauseAnimations?.());
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, [onScreen, reduced, narrow]);

  const L = React.useMemo(() => chipLayout(inputs, outputs, narrow ? "down" : "across"), [inputs, outputs, narrow]);
  const hair = "color-mix(in srgb, var(--foreground) 22%, transparent)";
  const n = L.traces.length;

  return (
    <figure ref={ref} className={cn("w-full", className)}>
      <svg ref={svgRef} viewBox={`0 0 ${L.W} ${L.H}`} role="img" aria-label={label} className="h-auto w-full overflow-visible" key={narrow ? "down" : "across"}>
        {/* Traces. */}
        {L.traces.map((tr, i) => (
          <path key={`t${i}`} d={tr.d} fill="none" stroke={hair} strokeWidth="1.25" />
        ))}
        {/* Pulses: a short dash per trace, inputs first then outputs. */}
        {reduced
          ? null
          : L.traces.map((tr, i) => {
              const dash = 18;
              const begin = ((i / n) * period) / 1000;
              return (
                <path
                  key={`p${i}`}
                  d={tr.d}
                  fill="none"
                  stroke={tr.side === "in" ? "var(--primary)" : "var(--brand-3)"}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeDasharray={`${dash} ${tr.length + dash}`}
                  strokeDashoffset={dash}
                >
                  <animate attributeName="stroke-dashoffset" values={`${dash};${-tr.length}`} dur={`${period / 1000}s`} begin={`${begin}s`} repeatCount="indefinite" />
                </path>
              );
            })}
        {/* Pins. */}
        {[...L.pins.in, ...L.pins.out].map(([x, y], i) => (
          <rect key={`pin${i}`} x={narrow ? x - 2 : x - 6} y={narrow ? y - 6 : y - 2} width={narrow ? 4 : 12} height={narrow ? 12 : 4} rx="1" fill="var(--muted-foreground)" />
        ))}
        {/* Chip. */}
        <rect
          x={L.chip.x}
          y={L.chip.y}
          width={L.chip.w}
          height={L.chip.h}
          rx="10"
          fill="var(--surface-2, var(--muted))"
          stroke="color-mix(in srgb, var(--foreground) 30%, transparent)"
        />
        <rect x={L.chip.x + 9} y={L.chip.y + 9} width={L.chip.w - 18} height={L.chip.h - 18} rx="5" fill="none" stroke={hair} strokeDasharray="2 3" />
        <rect x={L.chip.x + 14} y={L.chip.y + 14} width="7" height="7" transform={`rotate(45 ${L.chip.x + 17.5} ${L.chip.y + 17.5})`} fill="var(--primary)" />
        <text
          x={L.chip.x + L.chip.w / 2}
          y={L.chip.y + L.chip.h / 2 + (caption ? -2 : 5)}
          textAnchor="middle"
          fontSize="15"
          fontWeight="600"
          fill="var(--foreground)"
          style={{ letterSpacing: "-0.02em" }}
        >
          {chip}
        </text>
        {caption ? (
          <text
            x={L.chip.x + L.chip.w / 2}
            y={L.chip.y + L.chip.h / 2 + 16}
            textAnchor="middle"
            fontSize="10"
            fill="var(--muted-foreground)"
            fontFamily="var(--font-mono, ui-monospace, monospace)"
          >
            {caption}
          </text>
        ) : null}
        {/* Modules. */}
        {[...L.left.map((b, i) => ({ b, text: inputs[i], side: "in" })), ...L.right.map((b, i) => ({ b, text: outputs[i], side: "out" }))].map(({ b, text, side }, i) => (
          <g key={`m${i}`}>
            <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="7" fill="var(--surface-1, var(--card))" stroke={hair} />
            {narrow ? null : <circle cx={b.x + 12} cy={b.y + b.h / 2} r="2.5" fill={side === "in" ? "var(--primary)" : "var(--brand-3)"} />}
            <text x={narrow ? b.x + b.w / 2 : b.x + 21} y={b.y + b.h / 2 + 4} textAnchor={narrow ? "middle" : "start"} fontSize={narrow ? 10.5 : 12.5} fill="var(--foreground)">
              {text}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className="sr-only">
        {inputs.join(", ")} → {chip} → {outputs.join(", ")}
      </figcaption>
    </figure>
  );
}
