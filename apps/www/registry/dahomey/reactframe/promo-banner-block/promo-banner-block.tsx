"use client";

/**
 * Promo Banner Block, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface PromoBannerBlockProps {
  eyebrow?: string;
  title?: string;
  highlight?: string;
  description?: string;
  code?: string;
  /** ISO date-time the offer ends. The countdown hides after it. */
  endsAt?: string;
  ctaLabel?: string;
  ctaHref?: string;
  images?: { src: string; alt: string }[];
  terms?: string;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", panel: "var(--foreground)", text: "var(--surface-1)", muted: "color-mix(in srgb, var(--foreground) 60%, transparent)", line: "color-mix(in srgb, var(--foreground) 12%, transparent)", accent: "var(--brand-3)", btnBg: "var(--surface-1)", btnText: "var(--foreground)", ring: "color-mix(in srgb, var(--foreground) 50%, transparent)", outer: "var(--foreground)" },
  light: { bg: "var(--surface-1)", panel: "var(--foreground)", text: "var(--surface-1)", muted: "rgba(255,255,255,0.62)", line: "rgba(255,255,255,0.14)", accent: "var(--brand-3)", btnBg: "var(--surface-1)", btnText: "var(--foreground)", ring: "rgba(255,255,255,0.6)", outer: "var(--foreground)" },
};
const IMAGES = [
  { src: "/demo-media/produits/laptop.webp", alt: "Laptop stand" },
  { src: "/demo-media/produits/camera.webp", alt: "Instant Camera" },
  { src: "/demo-media/produits/jar.webp", alt: "Water bottle" },
];

function useCountdown(endsAt: string) {
  const [now, setNow] = React.useState<number | null>(null);
  React.useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);
  if (now === null) return null;
  const ms = new Date(endsAt).getTime() - now;
  if (!(ms > 0)) return { done: true, d: 0, h: 0, m: 0, s: 0 };
  return { done: false, d: Math.floor(ms / 864e5), h: Math.floor(ms / 36e5) % 24, m: Math.floor(ms / 6e4) % 60, s: Math.floor(ms / 1e3) % 60 };
}

export function PromoBannerBlock({
  eyebrow = "Desk week",
  title = "Up to 40% off",
  highlight = "desk essentials",
  description = "Stands, lamps and notebooks for a better workspace. Use the code at checkout, on top of free shipping.",
  code = "DESK40",
  endsAt = "2026-12-01T00:00:00Z",
  ctaLabel = "Shop the sale",
  ctaHref = "#",
  images = IMAGES,
  terms = "Ends 30 Nov, 23:59 UTC. Selected items only, while stock lasts.",
  theme: themeProp,
  className,
}: PromoBannerBlockProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const left = useCountdown(endsAt);
  const [copied, setCopied] = React.useState(false);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 120, damping: 18 });
  const sy = useSpring(my, { stiffness: 120, damping: 18 });
  const x1 = useTransform(sx, (v) => v * 18);
  const y1 = useTransform(sy, (v) => v * 14);
  const x2 = useTransform(sx, (v) => v * -12);
  const y2 = useTransform(sy, (v) => v * -10);
  const x3 = useTransform(sx, (v) => v * 8);
  const y3 = useTransform(sy, (v) => v * -16);

  React.useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(t);
  }, [copied]);

  const ring = { ["--tw-ring-color" as string]: p.ring, ["--tw-ring-offset-color" as string]: p.panel } as React.CSSProperties;
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
  const pad = (n: number) => String(n).padStart(2, "0");
  const units = left ? [{ v: left.d, l: "days" }, { v: left.h, l: "hrs" }, { v: left.m, l: "min" }, { v: left.s, l: "sec" }] : [];
  const pos = [
    { cls: "right-[7%] bottom-[8%] w-[56%]", x: x1, y: y1, r: -4 },
    { cls: "top-[8%] right-[46%] w-[34%]", x: x2, y: y2, r: 6 },
    { cls: "top-[10%] right-[6%] w-[24%]", x: x3, y: y3, r: -8 },
  ];

  return (
    <section className={cn("@container w-full", className)} style={{ background: p.bg }}>
      <div className="mx-auto max-w-6xl px-4 py-10 @[640px]:px-8">
        <div
          className="relative grid grid-cols-1 overflow-hidden rounded-xl @[860px]:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]"
          style={{ background: p.panel, color: p.text }}
          onPointerMove={(e) => {
            if (reduce || e.pointerType === "touch") return;
            const r = e.currentTarget.getBoundingClientRect();
            mx.set(((e.clientX - r.left) / r.width - 0.5) * 2);
            my.set(((e.clientY - r.top) / r.height - 0.5) * 2);
          }}
          onPointerLeave={() => {
            mx.set(0);
            my.set(0);
          }}
        >
          <div className="relative z-[1] flex flex-col justify-center p-7 @[640px]:p-12">
            <span className="inline-flex w-fit items-center gap-2 rounded-full px-3 py-1 text-[12px] font-semibold tracking-[0.06em] uppercase" style={{ background: p.btnBg, color: p.btnText }}>
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: p.accent }} />
              {eyebrow}
            </span>
            <h2 className="m-0 mt-5 text-[40px] leading-[0.98] font-semibold tracking-[-0.04em] @[640px]:text-[64px]">
              {title.split(" ").map((w, i) => (
                <motion.span key={i} className="inline-block pr-[0.22em]" initial={reduce ? false : { opacity: 0, y: "0.4em" }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: reduce ? 0 : 0.08 * i, ease: [0.22, 1, 0.36, 1] }}>
                  {w}
                </motion.span>
              ))}
              <span className="block" style={{ color: p.muted }}>
                {highlight}
              </span>
            </h2>
            <p className="m-0 mt-4 max-w-[42ch] text-[15px] leading-relaxed" style={{ color: p.muted }}>
              {description}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a href={ctaHref} className={cn("group inline-flex h-12 items-center gap-2 rounded-full px-6 text-[15px] font-semibold no-underline", focus)} style={{ background: p.btnBg, color: p.btnText, ...ring }}>
                {ctaLabel}
                <span className="transition-transform group-hover:translate-x-1" aria-hidden="true">
                  →
                </span>
              </a>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(code).catch(() => {});
                  setCopied(true);
                }}
                className={cn("relative inline-flex h-12 cursor-pointer items-center gap-2.5 rounded-full border border-dashed bg-transparent px-5 text-[14px]", focus)}
                style={{ borderColor: p.muted, color: p.text, ...ring }}
                aria-label={`Copy code ${code}`}
              >
                <span style={{ color: p.muted }}>Code</span>
                <span className="font-mono font-semibold tracking-[0.08em]">{code}</span>
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span key={copied ? "y" : "n"} initial={reduce ? false : { opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={reduce ? undefined : { opacity: 0, scale: 0.6 }} className="text-[12px] font-medium" style={{ color: copied ? "var(--brand-3)" : p.muted }} aria-live="polite">
                    {copied ? "✓ Copied" : "Copy"}
                  </motion.span>
                </AnimatePresence>
              </button>
            </div>

            <div className="mt-7 flex min-h-[54px] items-center gap-2" aria-live="off">
              {left && !left.done ? (
                <>
                  <span className="mr-1 text-[12.5px]" style={{ color: p.muted }}>
                    Ends in
                  </span>
                  {units.map((u) => (
                    <span key={u.l} className="flex w-[52px] flex-col items-center rounded-xl border py-1.5" style={{ borderColor: p.line }}>
                      <span className="relative h-[22px] overflow-hidden text-[18px] leading-[22px] font-semibold tabular-nums">
                        <AnimatePresence mode="popLayout" initial={false}>
                          <motion.span key={u.v} className="block" initial={reduce ? false : { y: -22 }} animate={{ y: 0 }} exit={reduce ? undefined : { y: 22 }} transition={{ duration: 0.3 }}>
                            {pad(u.v)}
                          </motion.span>
                        </AnimatePresence>
                      </span>
                      <span className="text-[10.5px]" style={{ color: p.muted }}>
                        {u.l}
                      </span>
                    </span>
                  ))}
                </>
              ) : left?.done ? (
                <span className="text-[13px]" style={{ color: p.muted }}>
                  This offer has ended. New deals every week.
                </span>
              ) : null}
            </div>
            <p className="m-0 mt-3 text-[11.5px]" style={{ color: p.muted }}>
              {terms}
            </p>
          </div>

          <div className="relative min-h-[300px] @[860px]:min-h-[480px]" aria-hidden="true">
            {images.slice(0, 3).map((img, i) => (
              <motion.div key={img.src} className={cn("absolute", pos[i].cls)} style={{ x: pos[i].x, y: pos[i].y }} initial={reduce ? false : { opacity: 0, scale: 0.9, rotate: 0 }} animate={{ opacity: 1, scale: 1, rotate: pos[i].r }} transition={{ duration: 0.7, delay: reduce ? 0 : 0.2 + i * 0.12, ease: [0.22, 1, 0.36, 1] }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.src} alt="" className="block aspect-[4/3] w-full rounded-xl object-cover " style={{ background: "var(--surface-2)", outline: `6px solid ${p.outer}` }} />
              </motion.div>
            ))}
            <motion.div className="absolute bottom-[10%] left-[4%] grid h-24 w-24 place-items-center rounded-full text-center text-[13px] leading-tight font-semibold @[640px]:h-28 @[640px]:w-28" style={{ background: p.accent, color: "var(--foreground)" }} initial={reduce ? false : { scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: -12 }} transition={{ type: "spring", stiffness: 260, damping: 16, delay: reduce ? 0 : 0.6 }}>
              <span>
                <span className="block text-[26px] leading-none @[640px]:text-[30px]">40%</span>
                off
              </span>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default PromoBannerBlock;
