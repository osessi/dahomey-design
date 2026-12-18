"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { connectorPath, edgePoint } from "@/components/dahomey/refined/refined-screens-core";
import { useOnScreen, useReducedMotionPref } from "@/components/dahomey/refined/refined-ui";

export type ConnectorLink = {
  from: string;
  to: string;
  /** The pulse runs from `to` back to `from`. */
  reverse?: boolean;
  /** A word on the line, at its middle: « webhook ». */
  label?: string;
};

type Drawn = ConnectorLink & { d: string; mid: { x: number; y: number } };

/**
 * Lines that join the boxes of a diagram: mark each box with `data-node="id"`, list the links,
 * and the lines are measured from the page and redrawn when anything moves or resizes. Each line
 * is a solid hairline that a short pulse in the theme colour travels along; pointing at or
 * focusing a box lights its lines. Pulses rest off screen, in a hidden tab, and under
 * prefers-reduced-motion. The lines are decorative: say what the diagram means in the boxes or
 * with `label`.
 */
export function ConnectorBeams({
  links,
  duration = 2.6,
  curvature = 0.55,
  label,
  className,
  children,
}: {
  links: ConnectorLink[];
  /** Seconds for a pulse to travel one line. */
  duration?: number;
  /** 0 draws straight lines, 1 deep curves. */
  curvature?: number;
  /** The diagram's accessible name; it becomes a group when given. */
  label?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const root = React.useRef<HTMLDivElement>(null);
  const onScreen = useOnScreen(root, 0.1);
  const reduced = useReducedMotionPref();
  const [drawn, setDrawn] = React.useState<Drawn[]>([]);
  const [size, setSize] = React.useState({ w: 0, h: 0 });
  const [hot, setHot] = React.useState<string | null>(null);

  const measure = React.useCallback(() => {
    const el = root.current;
    if (!el) return;
    const base = el.getBoundingClientRect();
    const boxes = new Map<string, { x: number; y: number; width: number; height: number }>();
    el.querySelectorAll<HTMLElement>("[data-node]").forEach((n) => {
      const r = n.getBoundingClientRect();
      boxes.set(n.dataset.node!, { x: r.left - base.left, y: r.top - base.top, width: r.width, height: r.height });
    });
    const out: Drawn[] = [];
    for (const l of links) {
      const a = boxes.get(l.from);
      const b = boxes.get(l.to);
      if (!a || !b) continue;
      const ca = { x: a.x + a.width / 2, y: a.y + a.height / 2 };
      const cb = { x: b.x + b.width / 2, y: b.y + b.height / 2 };
      const pa = edgePoint(a, cb);
      const pb = edgePoint(b, ca);
      const [p, q] = l.reverse ? [pb, pa] : [pa, pb];
      out.push({ ...l, d: connectorPath(p, q, curvature), mid: { x: (pa.x + pb.x) / 2, y: (pa.y + pb.y) / 2 } });
    }
    setDrawn(out);
    setSize({ w: base.width, h: base.height });
  }, [links, curvature]);

  React.useEffect(() => {
    measure();
    const el = root.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    el.querySelectorAll("[data-node]").forEach((n) => ro.observe(n));
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  const nodeOf = (t: EventTarget | null) => ((t as HTMLElement | null)?.closest?.("[data-node]") as HTMLElement | null)?.dataset.node ?? null;
  const moving = onScreen && !reduced;

  return (
    <div
      ref={root}
      role={label ? "group" : undefined}
      aria-label={label}
      className={cn("relative isolate", className)}
      onPointerOver={(e) => setHot(nodeOf(e.target))}
      onPointerLeave={() => setHot(null)}
      onFocus={(e) => setHot(nodeOf(e.target))}
      onBlur={() => setHot(null)}
    >
      <svg aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-visible" width={size.w} height={size.h} viewBox={`0 0 ${size.w || 1} ${size.h || 1}`}>
        {drawn.map((l, i) => {
          const lit = hot !== null && (l.from === hot || l.to === hot);
          return (
            <g key={`${l.from}-${l.to}`}>
              <path
                d={l.d}
                fill="none"
                stroke={lit ? "var(--primary)" : "color-mix(in srgb, var(--foreground) 16%, transparent)"}
                strokeWidth={lit ? 1.5 : 1}
                style={{ transition: "stroke 200ms" }}
              />
              {!reduced ? (
                <path
                  d={l.d}
                  fill="none"
                  pathLength={100}
                  stroke="var(--primary)"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeDasharray="7 93"
                  className="motion-safe:animate-[dh-beam-run_var(--dh-beam-d)_linear_infinite]"
                  style={{ ["--dh-beam-d" as string]: `${duration}s`, animationDelay: `${-((i * 0.37) % 1) * duration}s`, animationPlayState: moving ? "running" : "paused", opacity: moving || lit ? 1 : 0 }}
                />
              ) : null}
            </g>
          );
        })}
      </svg>
      {drawn
        .filter((l) => l.label)
        .map((l) => (
          <span
            key={`${l.from}-${l.to}-label`}
            aria-hidden="true"
            className="pointer-events-none absolute -z-[5] -translate-x-1/2 -translate-y-1/2 rounded bg-background px-1.5 py-0.5 font-mono text-[10px] tracking-[0.04em] text-muted-foreground"
            style={{ left: l.mid.x, top: l.mid.y }}
          >
            {l.label}
          </span>
        ))}
      {children}
      <style>{`@keyframes dh-beam-run{from{stroke-dashoffset:100}to{stroke-dashoffset:0}}`}</style>
    </div>
  );
}
