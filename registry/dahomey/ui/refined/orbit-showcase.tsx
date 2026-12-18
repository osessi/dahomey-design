"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { orbitPoints } from "@/components/dahomey/refined/refined-core";
import { FOCUS, useOnScreen, useReducedMotionPref } from "@/components/dahomey/refined/refined-ui";

export type OrbitItem = { label: string; description: string; icon: React.ReactNode; href?: string };

/**
 * A core and the things around it: three to six round cards ride a ring that turns slowly, a
 * dashed inner ring turning the other way, the cards staying upright. Hovering or focusing a
 * card stops the turn and writes its description in the core; leaving lets the core speak for
 * itself again. Paused off screen; still under prefers-reduced-motion. The cards are links when
 * they have an href, and a plain list for screen readers either way.
 */
export function OrbitShowcase({
  core,
  coreLabel,
  items,
  period = 60,
  className,
}: {
  /** The centre: a mark, a logo. */
  core: React.ReactNode;
  /** The words under the centre while nothing is picked. */
  coreLabel: string;
  items: OrbitItem[];
  /** Seconds for one turn. */
  period?: number;
  className?: string;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const onScreen = useOnScreen(ref, 0.1);
  const reduced = useReducedMotionPref();
  const [picked, setPicked] = React.useState<number | null>(null);
  const points = orbitPoints(items.length, 41);
  const running = onScreen && !reduced && picked === null;
  const play = { animationPlayState: running ? "running" : "paused" } as React.CSSProperties;
  const item = picked === null ? null : items[picked];

  return (
    <div ref={ref} className={cn("@container relative mx-auto aspect-square w-full max-w-[520px]", className)}>
      <style>{"@keyframes dh-orbit{to{transform:rotate(360deg)}}@keyframes dh-orbit-back{to{transform:rotate(-360deg)}}"}</style>
      {/* Outer track and its graduations. */}
      <svg viewBox="0 0 100 100" aria-hidden="true" className="absolute inset-0 size-full">
        <circle cx="50" cy="50" r="41" fill="none" stroke="color-mix(in srgb, var(--foreground) 11%, transparent)" strokeWidth="0.25" />
        {Array.from({ length: 72 }, (_, i) => (
          <line
            key={i}
            x1="50"
            y1={i % 6 === 0 ? "3.2" : "4.2"}
            x2="50"
            y2="5.4"
            stroke="color-mix(in srgb, var(--foreground) 22%, transparent)"
            strokeWidth="0.2"
            transform={`rotate(${i * 5} 50 50)`}
          />
        ))}
      </svg>
      {/* The dashed inner ring turns the other way. */}
      <svg viewBox="0 0 100 100" aria-hidden="true" className="absolute inset-0 size-full" style={{ animation: `dh-orbit-back ${period * 1.6}s linear infinite`, ...play }}>
        <circle cx="50" cy="50" r="27" fill="none" stroke="color-mix(in srgb, var(--foreground) 22%, transparent)" strokeWidth="0.3" strokeDasharray="0.6 1.6" />
        <circle cx="50" cy="23" r="0.9" fill="var(--primary)" />
      </svg>

      {/* The core. */}
      <div className="absolute inset-[31%] flex flex-col items-center justify-center rounded-full bg-[var(--surface-1,var(--card))] px-3 text-center shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_12%,transparent)]">
        <div className="grid size-[34%] place-items-center [&_svg]:size-full">{core}</div>
        <p aria-live="polite" className="mt-2 max-w-[90%] text-[clamp(11px,2.6cqi,13.5px)] leading-snug text-muted-foreground">
          {item ? (
            <>
              <span className="block font-semibold text-foreground">{item.label}</span>
              {item.description}
            </>
          ) : (
            coreLabel
          )}
        </p>
      </div>

      {/* The ring of cards. */}
      <ul className="absolute inset-0" style={{ animation: `dh-orbit ${period}s linear infinite`, ...play }}>
        {items.map((it, i) => {
          const p = points[i];
          const on = picked === i;
          const inner = (
            <>
              <span aria-hidden="true" className="grid size-[38%] place-items-center [&_svg]:size-full">
                {it.icon}
              </span>
              <span className="sr-only">
                {it.label} : {it.description}
              </span>
            </>
          );
          const cls = cn(
            "grid size-full place-items-center rounded-full text-foreground no-underline transition-[background-color,color,box-shadow] duration-300 motion-reduce:transition-none",
            on ? "bg-primary text-primary-foreground" : "bg-[var(--surface-2,var(--accent))] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_12%,transparent)]",
            FOCUS,
          );
          return (
            <li
              key={it.label}
              className="absolute size-[17%] -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
              onPointerEnter={() => setPicked(i)}
              onPointerLeave={() => setPicked(null)}
            >
              {/* Counter-rotation keeps the card and its name upright while the ring turns. */}
              <div className="relative size-full" style={{ animation: `dh-orbit-back ${period}s linear infinite`, ...play }}>
                {it.href ? (
                  <a href={it.href} className={cls} onFocus={() => setPicked(i)} onBlur={() => setPicked(null)}>
                    {inner}
                  </a>
                ) : (
                  <span tabIndex={0} className={cls} onFocus={() => setPicked(i)} onBlur={() => setPicked(null)}>
                    {inner}
                  </span>
                )}
                <span
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute top-full left-1/2 mt-1.5 hidden -translate-x-1/2 font-mono text-[10px] tracking-[0.08em] whitespace-nowrap uppercase transition-colors duration-300 @[420px]:block",
                    on ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {it.label}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
