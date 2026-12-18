"use client";

/**
 * Order Bump Block, from ReactFrame (https://reactframe.com).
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

export interface BumpOffer {
  id: string;
  title: string;
  pitch: string;
  price: number;
  compareAtPrice: number;
  image?: string;
  options?: string[];
}

export interface OrderBumpBlockProps {
  item?: { title: string; variant: string; price: number; image?: string };
  bumps?: BumpOffer[];
  shipping?: number;
  currency?: string;
  onChange?: (selected: { id: string; option?: string }[]) => void;
  onCheckout?: (total: number) => void;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", title: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 45%, transparent)", body: "color-mix(in srgb, var(--foreground) 62%, transparent)", line: "color-mix(in srgb, var(--foreground) 12%, transparent)", card: "var(--surface-1)", photo: "var(--foreground)", buttonBg: "var(--foreground)", buttonText: "var(--surface-1)", accent: "var(--brand-3)", amber: "var(--primary)", sale: "var(--destructive)", ring: "color-mix(in srgb, var(--foreground) 50%, transparent)" },
  light: { bg: "var(--surface-1)", title: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 45%, transparent)", body: "color-mix(in srgb, var(--foreground) 62%, transparent)", line: "color-mix(in srgb, var(--foreground) 10%, transparent)", card: "var(--background)", photo: "var(--surface-2)", buttonBg: "var(--foreground)", buttonText: "var(--surface-1)", accent: "var(--brand-3)", amber: "var(--primary)", sale: "var(--primary)", ring: "color-mix(in srgb, var(--foreground) 45%, transparent)" },
};
const ITEM = { title: "Carved Stool", variant: "White · EU 42", price: 99, image: "/demo-media/produits/stool.webp" };
const BUMPS: BumpOffer[] = [
  { id: "bottle", title: "Clay Water Jar", pitch: "Cold for 24 hours on your longest runs. Only with this order.", price: 24, compareAtPrice: 39, image: "/demo-media/produits/jar.webp", options: ["500 ml", "750 ml"] },
  { id: "care", title: "2-year shoe care plan", pitch: "Free sole repair and one replacement pair if they wear through early.", price: 9, compareAtPrice: 19 },
];

function Money({ value, currency, reduce }: { value: number; currency: string; reduce: boolean }) {
  const mv = useMotionValue(value);
  const text = useTransform(mv, (v) => `${currency}${v.toFixed(2)}`);
  React.useEffect(() => {
    if (reduce) {
      mv.set(value);
      return;
    }
    const c = animate(mv, value, { duration: 0.45, ease: [0.22, 1, 0.36, 1] });
    return () => c.stop();
  }, [value, reduce, mv]);
  return <motion.span>{text}</motion.span>;
}

export function OrderBumpBlock({ item = ITEM, bumps = BUMPS, shipping = 0, currency = "$", onChange, onCheckout, theme: themeProp, className }: OrderBumpBlockProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [picked, setPicked] = React.useState<Record<string, boolean>>({});
  const [option, setOption] = React.useState<Record<string, string>>(() => Object.fromEntries(bumps.filter((b) => b.options).map((b) => [b.id, b.options![b.options!.length - 1]])));
  const money = (n: number) => `${currency}${n.toFixed(2)}`;
  const chosen = bumps.filter((b) => picked[b.id]);
  const total = item.price + chosen.reduce((a, b) => a + b.price, 0) + shipping;
  const saved = chosen.reduce((a, b) => a + (b.compareAtPrice - b.price), 0);

  const toggle = (id: string) =>
    setPicked((s) => {
      const n = { ...s, [id]: !s[id] };
      onChange?.(bumps.filter((b) => n[b.id]).map((b) => ({ id: b.id, option: option[b.id] })));
      return n;
    });

  const ring = { ["--tw-ring-color" as string]: p.ring, ["--tw-ring-offset-color" as string]: p.card } as React.CSSProperties;
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";

  return (
    <section className={cn("@container w-full", className)} style={{ background: p.bg, color: p.title }}>
      <div className="mx-auto max-w-[560px] px-4 py-10">
        <div className="rounded-xl border p-5" style={{ background: p.card, borderColor: p.line }}>
          <h2 className="m-0 text-[17px] font-semibold">Your order</h2>
          <div className="mt-3 flex items-center gap-3 border-b pb-4" style={{ borderColor: p.line }}>
            <span className="h-16 w-16 shrink-0 overflow-hidden rounded-xl" style={{ background: p.photo }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {item.image && <img src={item.image} alt="" className="h-full w-full object-cover" />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[14px] font-medium">{item.title}</span>
              <span className="block text-[12px]" style={{ color: p.muted }}>
                {item.variant}
              </span>
            </span>
            <span className="text-[14px] font-medium tabular-nums">{money(item.price)}</span>
          </div>

          <ul className="m-0 mt-4 flex list-none flex-col gap-3 p-0">
            {bumps.map((b, i) => {
              const on = !!picked[b.id];
              const off = Math.round((1 - b.price / b.compareAtPrice) * 100);
              return (
                <li key={b.id}>
                  <motion.div className="relative overflow-hidden rounded-xl border-2 border-dashed" animate={{ borderColor: on ? p.accent : p.amber, backgroundColor: on ? `color-mix(in srgb, ${p.accent} 6.3%, transparent)` : `color-mix(in srgb, ${p.amber} 4.7%, transparent)` }} transition={{ duration: reduce ? 0 : 0.25 }}>
                    {i === 0 && !on && !reduce && (
                      <motion.span className="pointer-events-none absolute inset-0" style={{ background: `transparent` }} animate={{ x: ["-100%", "100%"] }} transition={{ repeat: Infinity, duration: 2.4, ease: "easeInOut", repeatDelay: 1.2 }} aria-hidden="true" />
                    )}
                    <div className="flex items-center gap-2 px-4 pt-3 text-[11.5px] font-semibold tracking-[0.06em] uppercase" style={{ color: on ? p.accent : p.amber }}>
                      <motion.span animate={on || reduce ? { x: 0 } : { x: [0, 5, 0] }} transition={{ repeat: on ? 0 : Infinity, duration: 1 }} aria-hidden="true">
                        →
                      </motion.span>
                      {on ? "Added to your order" : `One-time offer · ${off}% off`}
                    </div>
                    <label className="relative flex cursor-pointer items-start gap-3 px-4 pt-2 pb-4">
                      <span className="relative mt-0.5 grid h-5 w-5 shrink-0 place-items-center">
                        <input id={`${uid}-${b.id}`} type="checkbox" checked={on} onChange={() => toggle(b.id)} className="peer absolute inset-0 m-0 cursor-pointer opacity-0" />
                        <motion.span className="grid h-5 w-5 place-items-center rounded-md border-2 peer-focus-visible:ring-2" animate={{ backgroundColor: on ? p.accent : "color-mix(in srgb, var(--foreground) 0%, transparent)", borderColor: on ? p.accent : p.title, scale: on && !reduce ? [1, 1.25, 1] : 1 }} transition={{ duration: 0.3 }} style={ring} aria-hidden="true">
                          <AnimatePresence>
                            {on && (
                              <motion.svg key="c" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--foreground)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                                <motion.path d="m5 12.5 4.5 4.5L19 7.5" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} exit={reduce ? undefined : { pathLength: 0 }} transition={{ duration: 0.25 }} />
                              </motion.svg>
                            )}
                          </AnimatePresence>
                        </motion.span>
                      </span>
                      {b.image && (
                        <span className="h-14 w-14 shrink-0 overflow-hidden rounded-xl" style={{ background: p.photo }}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={b.image} alt="" className="h-full w-full object-cover" />
                        </span>
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                          <span className="text-[14px] font-semibold">Yes, add {b.title}</span>
                          <span className="text-[13.5px] tabular-nums">
                            <span className="mr-1.5 line-through" style={{ color: p.muted }}>
                              {money(b.compareAtPrice)}
                            </span>
                            <span className="font-semibold" style={{ color: p.sale }}>
                              {money(b.price)}
                            </span>
                          </span>
                        </span>
                        <span className="mt-1 block text-[12.5px] leading-snug" style={{ color: p.body }}>
                          {b.pitch}
                        </span>
                      </span>
                    </label>
                    <AnimatePresence initial={false}>
                      {on && b.options && (
                        <motion.div key="opt" initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={reduce ? undefined : { height: 0, opacity: 0 }} className="overflow-hidden">
                          <div role="radiogroup" aria-label={`${b.title} size`} className="flex gap-1.5 px-4 pb-4 pl-12">
                            {b.options.map((o) => (
                              <button key={o} type="button" role="radio" aria-checked={option[b.id] === o} onClick={() => setOption((s) => ({ ...s, [b.id]: o }))} className={cn("h-8 cursor-pointer rounded-full border px-3 text-[12px]", focus)} style={{ borderColor: option[b.id] === o ? p.title : p.line, background: option[b.id] === o ? p.buttonBg : "transparent", color: option[b.id] === o ? p.buttonText : p.title, ...ring }}>
                                {o}
                              </button>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                </li>
              );
            })}
          </ul>

          <dl className="m-0 mt-5 flex flex-col gap-2 border-t pt-4 text-[13.5px]" style={{ borderColor: p.line }}>
            <div className="flex justify-between">
              <dt style={{ color: p.body }}>{item.title}</dt>
              <dd className="m-0 tabular-nums">{money(item.price)}</dd>
            </div>
            <AnimatePresence initial={false}>
              {chosen.map((b) => (
                <motion.div key={b.id} initial={reduce ? false : { opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={reduce ? undefined : { opacity: 0, height: 0 }} className="flex justify-between overflow-hidden">
                  <dt style={{ color: p.body }}>
                    {b.title}
                    {option[b.id] && b.options ? ` · ${option[b.id]}` : ""}
                  </dt>
                  <dd className="m-0 tabular-nums">{money(b.price)}</dd>
                </motion.div>
              ))}
            </AnimatePresence>
            <div className="flex justify-between">
              <dt style={{ color: p.body }}>Shipping</dt>
              <dd className="m-0" style={{ color: shipping ? p.title : p.accent }}>
                {shipping ? money(shipping) : "Free"}
              </dd>
            </div>
            <div className="mt-1 flex items-baseline justify-between border-t pt-3" style={{ borderColor: p.line }}>
              <dt className="text-[15px] font-semibold">Total</dt>
              <dd className="m-0 text-[22px] font-semibold tracking-[-0.02em] tabular-nums">
                <Money value={total} currency={currency} reduce={reduce} />
              </dd>
            </div>
          </dl>
          <AnimatePresence initial={false}>
            {saved > 0 && (
              <motion.p key="s" initial={reduce ? false : { opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0 }} className="m-0 mt-2 text-center text-[12.5px] font-medium" style={{ color: p.accent }} aria-live="polite">
                You saved {money(saved)} with these add-ons
              </motion.p>
            )}
          </AnimatePresence>
          <button type="button" onClick={() => onCheckout?.(total)} className={cn("mt-4 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full border-0 text-[15px] font-semibold", focus)} style={{ background: p.buttonBg, color: p.buttonText, ...ring }}>
            Complete order · {money(total)}
          </button>
          <p className="m-0 mt-2.5 text-center text-[11.5px]" style={{ color: p.muted }}>
            Add-ons ship together with your order. No subscription.
          </p>
        </div>
      </div>
    </section>
  );
}

export default OrderBumpBlock;
