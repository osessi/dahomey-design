"use client";

/**
 * Free Shipping Progress Bar, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface ShippingTier {
  at: number;
  label: string;
  icon: "truck" | "gift" | "bolt";
}

export interface FreeShippingProgressBarProps {
  subtotal?: number;
  tiers?: ShippingTier[];
  /** Small add-ons that close the gap, shown until the last tier is reached. */
  suggestions?: { id: string; title: string; price: number; image?: string }[];
  currency?: string;
  onAdd?: (id: string) => void;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", title: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 45%, transparent)", body: "color-mix(in srgb, var(--foreground) 62%, transparent)", line: "color-mix(in srgb, var(--foreground) 12%, transparent)", card: "var(--surface-1)", photo: "var(--foreground)", track: "color-mix(in srgb, var(--foreground) 10%, transparent)", buttonBg: "var(--foreground)", buttonText: "var(--surface-1)", accent: "var(--brand-3)", ring: "color-mix(in srgb, var(--foreground) 50%, transparent)" },
  light: { bg: "var(--surface-1)", title: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 45%, transparent)", body: "color-mix(in srgb, var(--foreground) 62%, transparent)", line: "color-mix(in srgb, var(--foreground) 10%, transparent)", card: "var(--background)", photo: "var(--surface-2)", track: "color-mix(in srgb, var(--foreground) 8%, transparent)", buttonBg: "var(--foreground)", buttonText: "var(--surface-1)", accent: "var(--brand-3)", ring: "color-mix(in srgb, var(--foreground) 45%, transparent)" },
};
const TIERS: ShippingTier[] = [
  { at: 50, label: "Free shipping", icon: "truck" },
  { at: 100, label: "Free gift", icon: "gift" },
  { at: 150, label: "Free express", icon: "bolt" },
];
const SUGGESTIONS = [
  { id: "notebook", title: "Instant Camera", price: 24, image: "/demo-media/produits/camera.webp" },
  { id: "bottle", title: "Clay Water Jar", price: 39, image: "/demo-media/produits/jar.webp" },
  { id: "stand", title: "Laptop", price: 49, image: "/demo-media/produits/laptop.webp" },
];
const ICON: Record<ShippingTier["icon"], string> = {
  truck: "M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
  gift: "M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-2-3-6-3-6 0M12 7c2-3 6-3 6 0",
  bolt: "M13 3 5 14h6l-1 7 8-11h-6z",
};

export function FreeShippingProgressBar({ subtotal: start = 38, tiers = TIERS, suggestions = SUGGESTIONS, currency = "$", onAdd, theme: themeProp, className }: FreeShippingProgressBarProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const [subtotal, setSubtotal] = React.useState(start);
  const [added, setAdded] = React.useState<string[]>([]);
  const [celebrate, setCelebrate] = React.useState<string | null>(null);
  const max = tiers[tiers.length - 1].at;
  const fill = useMotionValue(Math.min(1, start / max));
  const width = useTransform(fill, (v) => `${v * 100}%`);
  const shown = useMotionValue(start);
  const shownText = useTransform(shown, (v) => `${currency}${v.toFixed(2)}`);

  const reached = tiers.filter((t) => subtotal >= t.at).length;
  const next = tiers.find((t) => subtotal < t.at);
  const left = next ? next.at - subtotal : 0;
  const money = (n: number) => `${currency}${n.toFixed(2)}`;

  React.useEffect(() => {
    const a = animate(fill, Math.min(1, subtotal / max), reduce ? { duration: 0 } : { duration: 0.8, ease: [0.22, 1, 0.36, 1] });
    const b = animate(shown, subtotal, reduce ? { duration: 0 } : { duration: 0.6 });
    return () => {
      a.stop();
      b.stop();
    };
  }, [subtotal, max, reduce, fill, shown]);
  React.useEffect(() => {
    if (!celebrate) return;
    const t = setTimeout(() => setCelebrate(null), 2600);
    return () => clearTimeout(t);
  }, [celebrate]);

  const add = (s: (typeof suggestions)[number]) => {
    const after = subtotal + s.price;
    const nowReached = tiers.filter((t) => after >= t.at).length;
    if (nowReached > reached) setCelebrate(tiers[nowReached - 1].label);
    setSubtotal(after);
    setAdded((a) => [...a, s.id]);
    onAdd?.(s.id);
  };
  const ring = { ["--tw-ring-color" as string]: p.ring, ["--tw-ring-offset-color" as string]: p.card } as React.CSSProperties;
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
  const pool = suggestions.filter((s) => !added.includes(s.id));
  const best = next ? [...pool.filter((s) => s.price >= left).sort((a, b) => a.price - b.price), ...pool.filter((s) => s.price < left).sort((a, b) => b.price - a.price)] : [];

  return (
    <section className={cn("@container w-full", className)} style={{ background: p.bg, color: p.title }}>
      <div className="mx-auto max-w-[620px] px-4 py-10">
        <div className="relative overflow-hidden rounded-xl border p-5 @[480px]:p-6" style={{ background: p.card, borderColor: p.line }}>
          <div className="flex items-start justify-between gap-4">
            <div aria-live="polite">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.p key={next ? `n-${next.at}-${left}` : "done"} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: -8 }} transition={{ duration: 0.25 }} className="m-0 text-[17px] leading-snug font-semibold">
                  {next ? (
                    <>
                      You&apos;re <span style={{ color: p.accent }}>{money(left)}</span> away from {next.label.toLowerCase()}
                    </>
                  ) : (
                    <>🎉 You&apos;ve unlocked everything</>
                  )}
                </motion.p>
              </AnimatePresence>
              <p className="m-0 mt-1 text-[12.5px]" style={{ color: p.muted }}>
                {reached ? `${tiers
                  .slice(0, reached)
                  .map((t) => t.label)
                  .join(" + ")} included` : "Free shipping starts at " + money(tiers[0].at)}
              </p>
            </div>
            <span className="text-right">
              <span className="block text-[11.5px]" style={{ color: p.muted }}>
                Bag
              </span>
              <motion.span className="block text-[18px] font-semibold tabular-nums">{shownText}</motion.span>
            </span>
          </div>

          {/* Track with milestones */}
          <div className="relative mt-7 mb-16 h-2.5">
            <span className="absolute inset-0 rounded-full" style={{ background: p.track }} />
            <motion.span className="absolute inset-y-0 left-0 overflow-hidden rounded-full" style={{ width, background: p.accent }}>
              {!reduce && <motion.span className="absolute inset-0" style={{ background: "repeating-linear-gradient(-45deg, rgba(255,255,255,0.25) 0 6px, transparent 6px 12px)" }} animate={{ x: [0, 17] }} transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }} />}
            </motion.span>
            <span className="absolute inset-y-0 right-[18px] left-[18px]">
              {tiers.map((t, i) => {
                const on = subtotal >= t.at;
                const last = i === tiers.length - 1;
                return (
                  <span key={t.at} className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ left: `${(t.at / max) * 100}%` }}>
                    <motion.span className="grid h-9 w-9 place-items-center rounded-full border-2" animate={{ backgroundColor: on ? p.accent : p.card, borderColor: on ? p.accent : p.line, scale: on && !reduce ? [1, 1.25, 1] : 1, color: on ? "var(--foreground)" : p.muted }} transition={{ duration: 0.45 }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d={ICON[t.icon]} />
                      </svg>
                    </motion.span>
                    <span className={cn("absolute top-11 text-[11.5px] whitespace-nowrap", last ? "right-0 text-right" : "left-1/2 -translate-x-1/2 text-center")} style={{ color: on ? p.title : p.muted }}>
                      <span className="block font-medium">{t.label}</span>
                      <span className="tabular-nums">{money(t.at)}</span>
                    </span>
                  </span>
                );
              })}
            </span>
          </div>

          <AnimatePresence initial={false}>
            {next && best.length > 0 && (
              <motion.div key="sug" initial={reduce ? false : { opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={reduce ? undefined : { opacity: 0, height: 0 }} className="overflow-hidden">
                <p className="m-0 mt-2 text-[12px] font-medium tracking-[0.08em] uppercase" style={{ color: p.muted }}>
                  Close the gap
                </p>
                <ul className="m-0 mt-2.5 grid list-none grid-cols-1 gap-2 p-0 @[520px]:grid-cols-2">
                  {best.slice(0, 2).map((s) => {
                    const unlocks = s.price >= left;
                    return (
                      <motion.li key={s.id} layout={!reduce} className="flex items-center gap-3 rounded-xl border p-2.5" style={{ borderColor: unlocks ? `color-mix(in srgb, ${p.accent} 40%, transparent)` : p.line }}>
                        <span className="h-12 w-12 shrink-0 overflow-hidden rounded-xl" style={{ background: p.photo }}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          {s.image && <img src={s.image} alt="" className="h-full w-full object-cover" />}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] font-medium">{s.title}</span>
                          <span className="block text-[11.5px]" style={{ color: unlocks ? p.accent : p.muted }}>
                            {money(s.price)}
                            {unlocks ? ` · unlocks ${next.label.toLowerCase()}` : ""}
                          </span>
                        </span>
                        <button type="button" onClick={() => add(s)} aria-label={`Add ${s.title}`} className={cn("h-8 shrink-0 cursor-pointer rounded-full border-0 px-3 text-[12px] font-semibold", focus)} style={{ background: p.buttonBg, color: p.buttonText, ...ring }}>
                          + Add
                        </button>
                      </motion.li>
                    );
                  })}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {celebrate && (
              <motion.div key={celebrate} role="status" initial={reduce ? false : { opacity: 0, y: 12, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={reduce ? undefined : { opacity: 0, y: -6 }} className="absolute bottom-4 left-1/2 z-10 -translate-x-1/2 rounded-full px-4 py-2 text-[13px] font-semibold whitespace-nowrap text-foreground " style={{ background: p.accent }}>
                ✓ {celebrate} unlocked
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

export default FreeShippingProgressBar;
