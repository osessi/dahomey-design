"use client";

/**
 * Incentives Block, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface Incentive {
  id: string;
  art: "ship" | "return" | "recycle" | "support";
  stat: string;
  title: string;
  body: string;
  link?: string;
}

export interface IncentivesBlockProps {
  eyebrow?: string;
  title?: string;
  incentives?: Incentive[];
  ticker?: string[];
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", title: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 45%, transparent)", body: "color-mix(in srgb, var(--foreground) 62%, transparent)", line: "color-mix(in srgb, var(--foreground) 12%, transparent)", card: "var(--surface-1)", art: "var(--surface-2)", ink: "var(--foreground)", accent: "var(--brand-3)", ring: "color-mix(in srgb, var(--foreground) 50%, transparent)" },
  light: { bg: "var(--surface-1)", title: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 45%, transparent)", body: "color-mix(in srgb, var(--foreground) 62%, transparent)", line: "color-mix(in srgb, var(--foreground) 10%, transparent)", card: "var(--background)", art: "var(--surface-2)", ink: "var(--foreground)", accent: "var(--brand-3)", ring: "color-mix(in srgb, var(--foreground) 45%, transparent)" },
};
const INCENTIVES: Incentive[] = [
  { id: "ship", art: "ship", stat: "2–4 days", title: "Free, fast shipping", body: "Free on orders over $50. Order before 2 pm and it leaves the same day, with tracking the whole way.", link: "Shipping details" },
  { id: "return", art: "return", stat: "30 days", title: "Returns, no questions", body: "Changed your mind? Print a label from your order page and drop it at any parcel point. Refunds land in 3 days.", link: "How returns work" },
  { id: "recycle", art: "recycle", stat: "100%", title: "Recycled packaging", body: "Every box, filler and label is recycled and recyclable. No plastic, ever, and we offset every delivery.", link: "Our materials" },
  { id: "support", art: "support", stat: "< 2 min", title: "Real people, quickly", body: "Chat with our team in Berlin seven days a week. Average first reply is under two minutes.", link: "Contact us" },
];
const TICKER = ["Free shipping over $50", "30-day free returns", "2-year warranty", "Pay in 3 interest-free parts", "Plastic-free packaging", "Support 7 days a week"];

function Art({ kind, on, p, reduce }: { kind: Incentive["art"]; on: boolean; p: (typeof PALETTES)["dark"]; reduce: boolean }) {
  const loop = on && !reduce;
  const stroke = { fill: "none", stroke: p.ink, strokeWidth: 2.2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (kind === "ship")
    return (
      <svg viewBox="0 0 200 110" className="h-full w-full" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <motion.line key={i} x1="20" x2="50" y1={44 + i * 12} y2={44 + i * 12} {...stroke} strokeOpacity={0.35} animate={loop ? { x: [30, -10], opacity: [0, 1, 0] } : { x: 0, opacity: 0.5 }} transition={{ repeat: Infinity, duration: 0.9, delay: i * 0.2, ease: "linear" }} />
        ))}
        <motion.g animate={loop ? { y: [0, -1.5, 0] } : { y: 0 }} transition={{ repeat: Infinity, duration: 0.35 }}>
          <path d="M62 38h62v40H62z M124 52h22l14 14v12h-36z" {...stroke} />
          <path d="M70 52h30" {...stroke} stroke={p.accent} />
        </motion.g>
        {[84, 146].map((cx) => (
          <motion.g key={cx} style={{ transformBox: "fill-box", originX: 0.5, originY: 0.5 }} animate={loop ? { rotate: 360 } : { rotate: 0 }} transition={{ repeat: Infinity, duration: 0.6, ease: "linear" }}>
            <circle cx={cx} cy="82" r="9" {...stroke} fill={p.art} />
            <path d={`M${cx} 75v14M${cx - 7} 82h14`} {...stroke} strokeWidth={1.4} />
          </motion.g>
        ))}
        <line x1="20" x2="186" y1="93" y2="93" {...stroke} strokeOpacity={0.25} />
      </svg>
    );
  if (kind === "return")
    return (
      <svg viewBox="0 0 200 110" className="h-full w-full" aria-hidden="true">
        <motion.path d="M100 18a38 38 0 1 1-36 26" {...stroke} strokeOpacity={0.35} animate={loop ? { pathLength: [0, 1] } : { pathLength: 1 }} transition={{ repeat: Infinity, duration: 1.6, ease: "easeInOut" }} />
        <motion.path d="M58 30l6 14 14-6" {...stroke} strokeOpacity={0.6} />
        <motion.g animate={loop ? { rotate: [0, -8, 8, 0], y: [0, -4, 0] } : { rotate: 0, y: 0 }} style={{ transformBox: "fill-box", originX: 0.5, originY: 0.5 }} transition={{ repeat: Infinity, duration: 1.6 }}>
          <path d="M78 54l22-10 22 10v26l-22 10-22-10z M78 54l22 10 22-10 M100 64v26" {...stroke} />
          <path d="M89 49l22 10" {...stroke} stroke={p.accent} />
        </motion.g>
      </svg>
    );
  if (kind === "recycle") {
    const arc = (start: number) => {
      const r = 30;
      const pt = (deg: number) => [100 + r * Math.cos((deg * Math.PI) / 180), 56 + r * Math.sin((deg * Math.PI) / 180)].map((v) => v.toFixed(1)).join(" ");
      const end = start + 92;
      const tip = (deg: number, off: number) => [100 + (r + off) * Math.cos((deg * Math.PI) / 180), 56 + (r + off) * Math.sin((deg * Math.PI) / 180)].map((v) => v.toFixed(1)).join(" ");
      return { d: `M${pt(start)} A${r} ${r} 0 0 1 ${pt(end)}`, head: `M${tip(end - 12, 7)} L${pt(end)} L${tip(end - 12, -7)}` };
    };
    return (
      <svg viewBox="0 0 200 110" className="h-full w-full" aria-hidden="true">
        <motion.g style={{ transformBox: "fill-box", originX: 0.5, originY: 0.5 }} animate={loop ? { rotate: 360 } : { rotate: 0 }} transition={{ repeat: Infinity, duration: 5, ease: "linear" }}>
          {[-80, 40, 160].map((st, i) => {
            const a = arc(st);
            return (
              <g key={st}>
                <path d={a.d} {...stroke} stroke={i === 0 ? p.accent : p.ink} />
                <path d={a.head} {...stroke} stroke={i === 0 ? p.accent : p.ink} />
              </g>
            );
          })}
        </motion.g>
        <path d="M92 52h16v14H92z M92 52l8 5 8-5" {...stroke} strokeWidth={1.6} />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 200 110" className="h-full w-full" aria-hidden="true">
      <path d="M52 30h70v40H86l-16 12V70H52z" {...stroke} />
      <motion.path d="M96 44h56v34h-14v10l-12-10H96z" {...stroke} fill={p.art} animate={loop ? { y: [8, 0], opacity: [0, 1] } : { y: 0, opacity: 1 }} transition={{ repeat: Infinity, duration: 1.8, repeatDelay: 0.6 }} />
      {[0, 1, 2].map((i) => (
        <motion.circle key={i} cx={66 + i * 14} cy="50" r="3" fill={i === 1 ? p.accent : p.ink} animate={loop ? { y: [0, -5, 0] } : { y: 0 }} transition={{ repeat: Infinity, duration: 0.9, delay: i * 0.15 }} />
      ))}
    </svg>
  );
}

export function IncentivesBlock({ eyebrow = "Why Lagune", title = "Everything you'd expect, and a little more", incentives = INCENTIVES, ticker = TICKER, theme: themeProp, className }: IncentivesBlockProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const [hover, setHover] = React.useState<string | null>(incentives[0]?.id ?? null);
  const ring = { ["--tw-ring-color" as string]: p.ring, ["--tw-ring-offset-color" as string]: p.card } as React.CSSProperties;
  const items = [...ticker, ...ticker];

  return (
    <section className={cn("@container w-full overflow-hidden", className)} style={{ background: p.bg, color: p.title }}>
      <div className="border-y py-3" style={{ borderColor: p.line }} aria-label={ticker.join(", ")}>
        <motion.div className="flex w-max gap-10 whitespace-nowrap" animate={reduce ? undefined : { x: ["0%", "-50%"] }} transition={{ repeat: Infinity, duration: 28, ease: "linear" }} aria-hidden="true">
          {items.map((t, i) => (
            <span key={i} className="flex items-center gap-10 text-[13px] font-medium" style={{ color: p.body }}>
              {t}
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: p.accent }} />
            </span>
          ))}
        </motion.div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-14 @[640px]:px-8">
        <p className="m-0 text-[12px] font-semibold tracking-[0.12em] uppercase" style={{ color: p.accent }}>
          {eyebrow}
        </p>
        <h2 className="m-0 mt-3 max-w-[18ch] text-[32px] leading-[1.05] font-semibold tracking-[-0.03em] @[640px]:text-[46px]">{title}</h2>

        <ul className="m-0 mt-10 grid list-none grid-cols-1 gap-3 p-0 @[600px]:grid-cols-2 @[1000px]:grid-cols-4">
          {incentives.map((it, i) => {
            const on = hover === it.id;
            return (
              <motion.li
                key={it.id}
                initial={reduce ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: reduce ? 0 : i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                onMouseEnter={() => setHover(it.id)}
                onFocus={() => setHover(it.id)}
                className="group flex flex-col rounded-xl border p-3 transition-colors"
                style={{ borderColor: on ? p.title : p.line, background: p.card }}
              >
                <div className="relative h-[130px] overflow-hidden rounded-xl" style={{ background: p.art }}>
                  <Art kind={it.art} on={on} p={p} reduce={reduce} />
                </div>
                <div className="flex flex-1 flex-col px-2 pt-4 pb-2">
                  <span className="text-[30px] leading-none font-semibold tracking-[-0.03em] tabular-nums">{it.stat}</span>
                  <h3 className="m-0 mt-3 text-[16px] font-semibold">{it.title}</h3>
                  <p className="m-0 mt-1.5 flex-1 text-[13.5px] leading-relaxed" style={{ color: p.body }}>
                    {it.body}
                  </p>
                  {it.link && (
                    <a href="#" className="mt-4 inline-flex w-fit items-center gap-1.5 rounded text-[13px] font-medium no-underline outline-none focus-visible:ring-2 focus-visible:ring-offset-2" style={{ color: p.title, ...ring }}>
                      {it.link}
                      <motion.span animate={{ x: on && !reduce ? 3 : 0 }} aria-hidden="true">
                        →
                      </motion.span>
                    </a>
                  )}
                </div>
              </motion.li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export default IncentivesBlock;
