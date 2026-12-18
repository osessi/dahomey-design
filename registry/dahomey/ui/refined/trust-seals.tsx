"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { ringText } from "@/components/dahomey/refined/refined-core";
import { FOCUS } from "@/components/dahomey/refined/refined-ui";

export type TrustSeal = {
  /** The words that run round the ring. */
  ring: string;
  /** The short word in the middle: « RGPD », « UE », « 99,9 % ». */
  label: string;
  /** What it means, one line under the seal. */
  caption: string;
  /** A small glyph above the label (an SVG). */
  icon?: React.ReactNode;
  /** Where the proof lives (a policy, a status page). */
  href?: string;
};

/**
 * A strip of round seals: each has its words running round a ring of ticks, a short label in
 * the middle and a caption under it. Drawn in the text colour with one accent, so they fit any
 * theme and never borrow an authority's badge. The ring turns once when a seal is hovered or
 * focused (still under prefers-reduced-motion). Say only what is true of your product: these are
 * statements, not certifications.
 */
export function TrustSeals({ seals, label = "Engagements", className }: { seals: TrustSeal[]; label?: string; className?: string }) {
  return (
    <ul aria-label={label} className={cn("@container grid w-full grid-cols-2 border-y border-[color-mix(in_srgb,var(--foreground)_10%,transparent)] @2xl:grid-cols-4", className)}>
      {seals.map((seal, i) => (
        <li
          key={seal.label + i}
          className={cn(
            "flex border-[color-mix(in_srgb,var(--foreground)_10%,transparent)]",
            i % 2 === 1 && "border-l",
            i >= 2 && "border-t @2xl:border-t-0",
            i % 4 !== 0 && "@2xl:border-l",
          )}
        >
          {seal.href ? (
            <a href={seal.href} className={cn("group/seal flex w-full flex-col items-center gap-3 px-3 py-7 text-center text-foreground no-underline", FOCUS, "focus-visible:ring-inset focus-visible:ring-offset-0")}>
              <Seal seal={seal} />
            </a>
          ) : (
            <div className="group/seal flex w-full flex-col items-center gap-3 px-3 py-7 text-center">
              <Seal seal={seal} />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

function Seal({ seal }: { seal: TrustSeal }) {
  const id = React.useId().replace(/:/g, "");
  const text = ringText(seal.ring.toUpperCase(), 46);
  const ticks = Array.from({ length: 60 }, (_, i) => i);
  return (
    <>
      <span className="relative block size-[104px]">
        <svg viewBox="0 0 120 120" aria-hidden="true" className="absolute inset-0 size-full">
          <circle cx="60" cy="60" r="58" fill="none" stroke="color-mix(in srgb, var(--foreground) 16%, transparent)" strokeWidth="1" />
          <circle cx="60" cy="60" r="36" fill="color-mix(in srgb, var(--foreground) 4%, transparent)" stroke="color-mix(in srgb, var(--foreground) 22%, transparent)" strokeWidth="1" />
        </svg>
        {/* The turning part: the ring of words and its ticks. */}
        <svg
          viewBox="0 0 120 120"
          aria-hidden="true"
          className="absolute inset-0 size-full transition-transform duration-[1400ms] ease-[cubic-bezier(0.65,0,0.35,1)] group-hover/seal:rotate-[120deg] group-focus-visible/seal:rotate-[120deg] motion-reduce:transition-none motion-reduce:group-hover/seal:rotate-0 motion-reduce:group-focus-visible/seal:rotate-0"
        >
          <defs>
            <path id={`ring-${id}`} d="M60 60 m-45 0 a45 45 0 1 1 90 0 a45 45 0 1 1 -90 0" />
          </defs>
          {ticks.map((t) => (
            <line
              key={t}
              x1="60"
              y1="3.5"
              x2="60"
              y2={t % 5 === 0 ? "8.5" : "6.5"}
              stroke={t === 0 ? "var(--primary)" : "color-mix(in srgb, var(--foreground) 30%, transparent)"}
              strokeWidth={t === 0 ? 1.6 : 0.8}
              transform={`rotate(${t * 6} 60 60)`}
            />
          ))}
          <text fontSize="7.6" letterSpacing="1.4" fill="color-mix(in srgb, var(--foreground) 62%, transparent)" fontFamily="var(--font-mono, ui-monospace, monospace)">
            <textPath href={`#ring-${id}`} textLength={2 * Math.PI * 45 - 4} lengthAdjust="spacing">
              {text}
            </textPath>
          </text>
        </svg>
        <span className="absolute inset-0 flex flex-col items-center justify-center gap-0.5">
          {seal.icon ? <span aria-hidden="true" className="grid size-4 place-items-center text-primary [&_svg]:size-4">{seal.icon}</span> : null}
          <span className="max-w-[60px] text-[13px] leading-none font-semibold tracking-[-0.01em]">{seal.label}</span>
        </span>
      </span>
      <span className="max-w-[200px] text-[12.5px] leading-snug text-muted-foreground">{seal.caption}</span>
    </>
  );
}
