"use client";

import * as React from "react";
import {
  cssMix,
  DEFAULTS,
  layout,
  LIFT_EASE,
  LIFT_MS,
  isLit,
  markOf,
  paint,
  pick,
  staggerMs,
  tetherOf,
  THEME_PALETTE,
  VIEW_BOX,
  VIEW_H,
  VIEW_W,
} from "./engine";
import type { Figure, IsoStyle } from "./types";

const REDUCE = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const mql = window.matchMedia?.(REDUCE);
  mql?.addEventListener("change", onChange);
  return () => mql?.removeEventListener("change", onChange);
}

/** True when the visitor asks for reduced motion; false on the server. */
function useReducedMotion(): boolean {
  return React.useSyncExternalStore(
    subscribe,
    () => window.matchMedia?.(REDUCE).matches ?? false,
    () => false,
  );
}

export type IsometricProps = Omit<React.SVGProps<SVGSVGElement>, "color" | "ref"> & {
  figure: Figure;
  /** Trait, deux tons, duotone, plein ou pointillé. */
  variant?: IsoStyle;
  /** Stroke width in viewBox units (the drawing is 400 × 320). */
  strokeWidth?: number;
  /** Replaces the theme's primary colour (the accent). Any CSS colour. */
  color?: string;
  /** Mirrors the drawing: the view from the other corner. */
  mirror?: boolean;
  /** Whether the figure answers the pointer. Off, or under reduced motion, it stays still. */
  interactive?: boolean;
  /** Accessible name. Defaults to the figure's title. */
  title?: string;
};

/**
 * An isometric line figure that answers the pointer: the part nearest the pointer
 * moves (700ms ease-out, staggered by distance) and takes the accent stroke.
 * Colours come from the theme tokens (--background, --foreground, --primary, --brand-2).
 */
export function Isometric({
  figure,
  variant = DEFAULTS.style,
  strokeWidth = DEFAULTS.strokeWidth,
  color,
  mirror = false,
  interactive = true,
  title,
  className,
  style,
  ...props
}: IsometricProps) {
  const lay = React.useMemo(() => layout(figure), [figure]);
  const reduced = useReducedMotion();
  const live = interactive && !reduced;
  // `from` is the group the stagger spreads from: the one chosen, or the one just let go.
  const [{ active, from }, setChoice] = React.useState<{ active: string | null; from: string | null }>({ active: null, from: null });
  const setActive = (next: string | null) =>
    setChoice((s) => (s.active === next ? s : { active: next, from: next ?? s.active ?? s.from }));

  const onPointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    if (!box.width || !box.height) return;
    // viewBox units under preserveAspectRatio="xMidYMid meet".
    const k = Math.min(box.width / VIEW_W, box.height / VIEW_H);
    let x = (event.clientX - box.left - (box.width - VIEW_W * k) / 2) / k;
    const y = (event.clientY - box.top - (box.height - VIEW_H * k) / 2) / k;
    if (mirror) x = VIEW_W - x;
    setActive(pick(lay, x, y));
  };

  const lit = active ?? markOf(figure);
  const spread = figure.spread ?? 0;
  const offsets = new Map(lay.groups.map((g) => [g.id, g.offset]));

  const vars = { ...(color ? { "--iso-accent": color } : {}), ...style } as React.CSSProperties;

  return (
    <svg
      viewBox={VIEW_BOX}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      role="img"
      aria-label={title ?? figure.title}
      data-figure={figure.slug}
      data-variant={variant}
      data-active={active ?? ""}
      className={className}
      style={vars}
      onPointerMove={live ? onPointerMove : undefined}
      onPointerLeave={live ? () => setActive(null) : undefined}
      {...props}
    >
      <g transform={mirror ? `matrix(-1 0 0 1 ${VIEW_W} 0)` : undefined}>
        {lay.elements.map((el, i) => {
          const p = paint(el, variant, THEME_PALETTE, cssMix, strokeWidth, isLit(el, lit));
          let motion: React.CSSProperties | undefined;
          const share = (g: string) => (active === null ? 0 : g === active ? 1 : spread);
          if (el.ends && live) {
            // A tethered line stretches with the groups at its ends; it starts with the later of the two.
            const m = tetherOf(lay, el, share);
            const delay = from ? Math.max(...el.ends.groups.map((g) => (g ? staggerMs(lay, g, from) : 0))) : 0;
            motion = { transform: `matrix(${m!.join(",")})`, transition: `transform ${LIFT_MS}ms ${LIFT_EASE} ${delay}ms` };
          } else if (el.group && live) {
            const o = offsets.get(el.group) ?? [0, 0];
            const k = share(el.group);
            const delay = from ? staggerMs(lay, el.group, from) : 0;
            motion = {
              transform: `translate(${o[0] * k}px, ${o[1] * k}px)`,
              transition: `transform ${LIFT_MS}ms ${LIFT_EASE} ${delay}ms`,
            };
          }
          if (el.role === "dot" && el.c)
            return <circle key={i} cx={el.c[0]} cy={el.c[1]} r={el.r} fill={p.fill} data-group={el.group ?? undefined} style={motion} />;
          return (
            <path
              key={i}
              d={el.d}
              fill={p.fill}
              stroke={p.stroke}
              strokeWidth={p.stroke === "none" ? undefined : p.strokeWidth}
              strokeDasharray={p.dash}
              data-group={el.group ?? undefined}
              data-ends={el.ends ? el.ends.groups.join(" ") : undefined}
              data-role={el.role}
              style={motion}
            />
          );
        })}
      </g>
    </svg>
  );
}
