"use client";

/*
 * The behaviour and proportions follow Tween UI « Slant Morph Button »
 * (github.com/StaticMania/tween-ui, MIT License, Copyright (c) 2026 StaticMania), rewritten
 * without GSAP: the two shapes are drawn from one slant value that motion animates.
 */

import { animate } from "motion";
import { type ComponentPropsWithoutRef, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

type Point = [number, number];

/** A closed path through `points`, each corner rounded by its radius (0 keeps it sharp). */
function roundedPath(points: Point[], radii: number[]): string {
  const n = points.length;
  let d = "";
  for (let i = 0; i < n; i++) {
    const prev = points[(i + n - 1) % n];
    const cur = points[i];
    const next = points[(i + 1) % n];
    const lenIn = Math.hypot(cur[0] - prev[0], cur[1] - prev[1]);
    const lenOut = Math.hypot(next[0] - cur[0], next[1] - cur[1]);
    const r = Math.min(radii[i], lenIn, lenOut);
    if (r <= 0) {
      d += `${i ? "L" : "M"}${cur[0].toFixed(2)} ${cur[1].toFixed(2)}`;
      continue;
    }
    const a: Point = [cur[0] - ((cur[0] - prev[0]) / lenIn) * r, cur[1] - ((cur[1] - prev[1]) / lenIn) * r];
    const b: Point = [cur[0] + ((next[0] - cur[0]) / lenOut) * r, cur[1] + ((next[1] - cur[1]) / lenOut) * r];
    // Cubic controls 55 % of the way to the corner: close to a circular arc for right angles.
    const k = 0.5523;
    const c1: Point = [a[0] + (cur[0] - a[0]) * k, a[1] + (cur[1] - a[1]) * k];
    const c2: Point = [b[0] + (cur[0] - b[0]) * k, b[1] + (cur[1] - b[1]) * k];
    d += `${i ? "L" : "M"}${a[0].toFixed(2)} ${a[1].toFixed(2)}C${c1[0].toFixed(2)} ${c1[1].toFixed(2)} ${c2[0].toFixed(2)} ${c2[1].toFixed(2)} ${b[0].toFixed(2)} ${b[1].toFixed(2)}`;
  }
  return `${d}Z`;
}

/** The seam (18×48) that closes the label: its right edge leans with `k` (1 = « / » at rest, -1 = flipped). */
const seamPath = (k: number) =>
  roundedPath(
    [
      [0, 0],
      [15 + 6 * k, 0],
      [15 - 6 * k, 48],
      [0, 48],
    ],
    [0, 12, 12, 0],
  );

/** The arrow tile (51×48): rounded on the right, its left edge parallel to the seam, 6 px away. */
const tilePath = (k: number) =>
  roundedPath(
    [
      [3 + 6 * k, 0],
      [51, 0],
      [51, 48],
      [3 - 6 * k, 48],
    ],
    [12, 12, 12, 12],
  );

const ARROW = "M7.703 5.8H.398V4.6h7.305l-3.36-3.36.855-.84 4.8 4.8-4.8 4.8-.855-.84 3.36-3.36Z";
const SETTLE = "ease-[cubic-bezier(0.25,1,0.5,1)]";
const swap = cn("transition-[fill,color,background-color] duration-[600ms] motion-reduce:transition-none", SETTLE);
const slide = cn(
  "size-2.5 flex-none -translate-x-full transition-transform duration-[600ms] group-hover:translate-x-0 group-focus-visible:translate-x-0 motion-reduce:transition-none",
  SETTLE,
);

type Own = { children: string; className?: string };

/**
 * A label and an arrow tile joined by a slanted seam. On hover or keyboard focus the slant
 * swings to the other side (the seam and the tile morph together), the colours swap and the
 * arrow slides through. The morph runs only with a fine pointer that can hover, and never under
 * prefers-reduced-motion; the colour swap always does. With `href`, a link.
 */
export function SlantMorphButton({
  children,
  className,
  ...props
}: Own & (({ href: string } & Omit<ComponentPropsWithoutRef<"a">, "children">) | ({ href?: undefined } & Omit<ComponentPropsWithoutRef<"button">, "children">))) {
  const rootRef = useRef<HTMLElement | null>(null);
  const seamRef = useRef<SVGPathElement>(null);
  const tileRef = useRef<SVGPathElement>(null);
  const disabled = "disabled" in props && Boolean(props.disabled);

  useEffect(() => {
    const root = rootRef.current;
    const seam = seamRef.current;
    const tile = tileRef.current;
    if (!root || !seam || !tile || disabled) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let k = 1;
    let control: ReturnType<typeof animate> | null = null;
    const draw = (value: number) => {
      k = value;
      seam.setAttribute("d", seamPath(value));
      tile.setAttribute("d", tilePath(value));
    };
    const to = (target: number) => {
      control?.stop();
      if (!fine.matches || reduced.matches) return draw(1);
      control = animate(k, target, { duration: 0.6, ease: [0.65, 0, 0.35, 1], onUpdate: draw });
    };
    const open = () => to(-1);
    const close = () => to(1);
    const onFocus = () => root.matches(":focus-visible") && open();
    const onBlur = () => !root.matches(":hover") && close();
    root.addEventListener("pointerenter", open);
    root.addEventListener("pointerleave", close);
    root.addEventListener("focus", onFocus);
    root.addEventListener("blur", onBlur);
    return () => {
      control?.stop();
      draw(1);
      root.removeEventListener("pointerenter", open);
      root.removeEventListener("pointerleave", close);
      root.removeEventListener("focus", onFocus);
      root.removeEventListener("blur", onBlur);
    };
  }, [disabled]);

  const classes = cn(
    "group relative inline-flex h-12 cursor-pointer items-stretch font-mono text-sm whitespace-nowrap uppercase no-underline outline-none select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-60",
    className,
  );
  const inner = (
    <>
      <span
        className={cn(
          "relative mr-4 flex items-center rounded-l-xl bg-primary py-2 pr-2 pl-5 text-primary-foreground group-hover:bg-foreground group-hover:text-background group-focus-visible:bg-foreground group-focus-visible:text-background",
          swap,
        )}
      >
        {children}
        <svg viewBox="0 0 18 48" aria-hidden="true" className="absolute top-0 -right-4 h-full w-[18px] overflow-visible">
          <path ref={seamRef} d={seamPath(1)} className={cn("fill-primary group-hover:fill-foreground group-focus-visible:fill-foreground", swap)} />
        </svg>
      </span>
      <span aria-hidden="true" className="relative grid w-[51px] place-items-center">
        <svg viewBox="0 0 51 48" className="absolute inset-0 size-full overflow-visible">
          <path ref={tileRef} d={tilePath(1)} className={cn("fill-foreground group-hover:fill-primary group-focus-visible:fill-primary", swap)} />
        </svg>
        <span className="relative ml-px flex w-2.5 overflow-hidden">
          <svg viewBox="0 0 10 10" className={cn(slide, "fill-primary-foreground")}>
            <path d={ARROW} />
          </svg>
          <svg viewBox="0 0 10 10" className={cn(slide, "fill-background")}>
            <path d={ARROW} />
          </svg>
        </span>
      </span>
    </>
  );
  if (props.href !== undefined) {
    return (
      <a {...(props as ComponentPropsWithoutRef<"a">)} ref={(el) => void (rootRef.current = el)} className={classes}>
        {inner}
      </a>
    );
  }
  const { type = "button", ...rest } = props as ComponentPropsWithoutRef<"button">;
  return (
    <button {...rest} ref={(el) => void (rootRef.current = el)} type={type} className={classes}>
      {inner}
    </button>
  );
}
