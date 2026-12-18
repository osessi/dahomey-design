"use client";

/**
 * Split Screen Hero, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type SplitHeroTheme = "dark" | "light";

export interface SplitPanel {
  eyebrow?: string;
  title: string;
  description?: string;
  image: string;
  alt?: string;
  cta?: { label: string; href?: string; onClick?: () => void };
}

export interface SplitScreenHeroProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "title"
> {
  theme?: SplitHeroTheme;
  /** The shared headline across both halves. */
  title?: string;
  left?: SplitPanel;
  right?: SplitPanel;
  /** Word in the badge on the seam. Pass an empty string to hide it. */
  seamLabel?: string;
  /** How far the seam can travel from the centre, in percent of the width. */
  range?: number;
  /** Height from tablet width up, in px. */
  minHeight?: number;
}

const PALETTES = {
  dark: {
    bg: "var(--background)",
    text: "var(--foreground)",
    sub: "color-mix(in srgb, var(--foreground) 78%, transparent)",
    scrim: "10,10,10",
    line: "color-mix(in srgb, var(--foreground) 55%, transparent)",
    btn: "var(--foreground)",
    btnText: "var(--background)",
    badge: "color-mix(in srgb, var(--foreground) 72%, transparent)",
  },
  light: {
    bg: "var(--background)",
    text: "var(--foreground)",
    sub: "color-mix(in srgb, var(--foreground) 74%, transparent)",
    scrim: "250,249,246",
    line: "color-mix(in srgb, var(--foreground) 45%, transparent)",
    btn: "var(--foreground)",
    btnText: "var(--background)",
    badge: "rgba(250,249,246,0.86)",
  },
};

const DEFAULT_LEFT: SplitPanel = {
  eyebrow: "12 bays, 40 boats",
  title: "By sea",
  description:
    "Skippered gulets and day boats, stocked and ready at the marina.",
  image: "/demo-media/photos/cotonou-fleurs.webp",
  alt: "Boats anchored in a turquoise bay, seen from above",
  cta: { label: "See the boats" },
};

const DEFAULT_RIGHT: SplitPanel = {
  eyebrow: "9 routes, 3 regions",
  title: "By land",
  description: "Slow routes through valleys and old towns, with a local guide.",
  image: "/demo-media/photos/kente-variete.webp",
  alt: "Hot air balloons over the rock valleys of Cappadocia at sunrise",
  cta: { label: "See the routes" },
};

function useReducedMotion() {
  return React.useSyncExternalStore(
    (callback) => {
      const query = window.matchMedia("(prefers-reduced-motion: reduce)");
      query.addEventListener("change", callback);
      return () => query.removeEventListener("change", callback);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

function Panel({
  panel,
  side,
  active,
  pal,
  onFocusCta,
}: {
  panel: SplitPanel;
  side: "left" | "right";
  active: boolean;
  pal: (typeof PALETTES)["dark"];
  onFocusCta: () => void;
}) {
  const isLeft = side === "left";
  const { cta } = panel;
  const button =
    "inline-flex h-10 cursor-pointer items-center rounded-full px-5 text-[13.5px] font-semibold transition-opacity hover:opacity-85";
  return (
    <div
      className={cn(
        "relative min-h-[300px] overflow-hidden @[720px]:absolute @[720px]:inset-0 @[720px]:min-h-0",
        isLeft
          ? "min-h-[400px] @[720px]:z-10 @[720px]:[clip-path:inset(0_calc(100%-var(--seam))_0_0)]"
          : "",
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={panel.image}
        alt={panel.alt ?? ""}
        draggable={false}
        className="absolute inset-0 size-full object-cover select-none"
        style={{
          transform: `scale(1.08) translateX(calc(var(--shift) * ${isLeft ? 1 : -1}))`,
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background: `linear-gradient(to top, rgba(${pal.scrim},0.86) 0%, rgba(${pal.scrim},0.34) 34%, rgba(${pal.scrim},0) 58%)`,
        }}
      />
      <div
        className={cn(
          "absolute bottom-0 flex w-full flex-col p-6 @[720px]:w-[min(320px,31cqw)] @[720px]:p-10",
          isLeft ? "left-0" : "right-0 @[720px]:items-end @[720px]:text-right",
        )}
      >
        {panel.eyebrow && (
          <p
            className="m-0 text-[12.5px] font-medium"
            style={{ color: pal.sub }}
          >
            {panel.eyebrow}
          </p>
        )}
        <h2 className="m-0 mt-1.5 text-[34px] leading-none font-medium tracking-[-0.03em] @[720px]:text-[44px]">
          {panel.title}
        </h2>
        {panel.description && (
          <div
            data-on={active}
            className="grid grid-rows-[1fr] transition-[grid-template-rows,opacity] duration-300 @[720px]:grid-rows-[0fr] @[720px]:opacity-0 @[720px]:data-[on=true]:grid-rows-[1fr] @[720px]:data-[on=true]:opacity-100"
          >
            <p
              className="m-0 min-h-0 overflow-hidden pt-3 text-[14px] leading-snug"
              style={{ color: pal.sub }}
            >
              {panel.description}
            </p>
          </div>
        )}
        {cta && (
          <div className="mt-4">
            {cta.href ? (
              <a
                href={cta.href}
                onFocus={onFocusCta}
                className={cn(button, "no-underline")}
                style={{ background: pal.btn, color: pal.btnText }}
              >
                {cta.label}
              </a>
            ) : (
              <button
                type="button"
                onClick={cta.onClick}
                onFocus={onFocusCta}
                className={button}
                style={{ background: pal.btn, color: pal.btnText }}
              >
                {cta.label}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function SplitScreenHero({
  theme: themeProp,
  title = "Two ways to see the coast",
  left = DEFAULT_LEFT,
  right = DEFAULT_RIGHT,
  seamLabel = "or",
  range = 15,
  minHeight = 720,
  className,
  style,
  onPointerMove,
  onPointerLeave,
  ...props
}: SplitScreenHeroProps) {
  const theme = useMode(themeProp);
  const pal = PALETTES[theme];
  const reduce = useReducedMotion();
  const rootRef = React.useRef<HTMLElement>(null);
  const target = React.useRef(50);
  const current = React.useRef(50);
  const raf = React.useRef(0);
  const start = React.useRef<() => void>(() => {});
  const [side, setSide] = React.useState<"left" | "right" | null>(null);

  // The seam eases toward its target and writes straight to CSS variables, so nothing re-renders while it moves.
  React.useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    let prev = 0;
    const write = () => {
      el.style.setProperty("--seam", `${current.current.toFixed(2)}%`);
      el.style.setProperty(
        "--shift",
        `${((current.current - 50) * 0.35).toFixed(2)}px`,
      );
    };
    const frame = (now: number) => {
      const dt = Math.min(0.05, prev ? (now - prev) / 1000 : 1 / 60);
      prev = now;
      const next =
        current.current +
        (target.current - current.current) * (1 - Math.exp(-dt * 8));
      const settled = Math.abs(target.current - next) < 0.02;
      current.current = settled ? target.current : next;
      write();
      if (settled) {
        raf.current = 0;
        prev = 0;
      } else raf.current = requestAnimationFrame(frame);
    };
    start.current = () => {
      if (reduce) {
        current.current = target.current;
        write();
      } else if (!raf.current) raf.current = requestAnimationFrame(frame);
    };
    return () => {
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    };
  }, [reduce]);

  const aim = (seam: number) => {
    target.current = seam;
    setSide(seam > 52 ? "left" : seam < 48 ? "right" : null);
    start.current();
  };

  // The half under the pointer opens up, so the pointer never ends up chasing the seam.
  const follow = (e: React.PointerEvent<HTMLElement>) => {
    onPointerMove?.(e);
    const r = e.currentTarget.getBoundingClientRect();
    if (r.width < 720) return;
    const x = (e.clientX - r.left) / r.width;
    const pull = Math.max(-1, Math.min(1, (0.5 - x) * 3));
    aim(50 + pull * range);
  };

  return (
    <section
      ref={rootRef}
      onPointerMove={follow}
      onPointerLeave={(e) => {
        onPointerLeave?.(e);
        aim(50);
      }}
      className={cn("@container relative w-full overflow-hidden", className)}
      style={
        {
          "--seam": "50%",
          "--shift": "0px",
          "--h": `${minHeight}px`,
          background: pal.bg,
          color: pal.text,
          fontFamily: "var(--font-sans)",
          ...style,
        } as React.CSSProperties
      }
      {...props}
    >
      <div className="relative isolate flex flex-col @[720px]:min-h-[var(--h)]">
        <Panel
          panel={left}
          side="left"
          active={side === "left"}
          pal={pal}
          onFocusCta={() => aim(50 + range)}
        />
        <Panel
          panel={right}
          side="right"
          active={side === "right"}
          pal={pal}
          onFocusCta={() => aim(50 - range)}
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-48"
          style={{
            background: `linear-gradient(to bottom, rgba(${pal.scrim},0.62), rgba(${pal.scrim},0))`,
          }}
        />
        <h1 className="pointer-events-none absolute inset-x-0 top-0 z-30 m-0 mx-auto max-w-[16ch] px-6 pt-8 text-center text-[36px] leading-[1.04] font-medium tracking-[-0.03em] @[720px]:max-w-[20ch] @[720px]:pt-11 @[720px]:text-[56px]">
          {title}
        </h1>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 z-20 hidden w-px @[720px]:block"
          style={{ left: "var(--seam)", background: pal.line }}
        >
          {seamLabel && (
            <span
              className="absolute top-1/2 left-1/2 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-[13px] font-medium "
              style={{
                background: pal.badge,
                boxShadow: `0 0 0 1px ${pal.line}`,
              }}
            >
              {seamLabel}
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
