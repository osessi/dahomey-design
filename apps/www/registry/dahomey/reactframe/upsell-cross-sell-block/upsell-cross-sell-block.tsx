"use client";

/**
 * Upsell / Cross-sell Block, from ReactFrame (https://reactframe.com).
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

export interface UpsellProduct {
  id: string;
  title: string;
  price: number;
  image?: string;
  specs: Record<string, string>;
  tag?: string;
}

export interface CrossSellProduct {
  id: string;
  title: string;
  note: string;
  price: number;
  image?: string;
}

export interface UpsellCrossSellBlockProps {
  current?: UpsellProduct;
  upgrade?: UpsellProduct;
  crossSells?: CrossSellProduct[];
  /** Percent off the cross-sells when bought together with the main product. */
  bundleDiscount?: number;
  currency?: string;
  onAddToCart?: (items: { id: string; price: number }[]) => void | Promise<void>;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", title: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 45%, transparent)", body: "color-mix(in srgb, var(--foreground) 62%, transparent)", line: "color-mix(in srgb, var(--foreground) 12%, transparent)", card: "var(--surface-1)", cardOn: "var(--surface-2)", photo: "var(--foreground)", buttonBg: "var(--foreground)", buttonText: "var(--surface-1)", accent: "var(--brand-3)", ring: "color-mix(in srgb, var(--foreground) 50%, transparent)" },
  light: { bg: "var(--surface-1)", title: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 45%, transparent)", body: "color-mix(in srgb, var(--foreground) 62%, transparent)", line: "color-mix(in srgb, var(--foreground) 10%, transparent)", card: "var(--background)", cardOn: "var(--surface-1)", photo: "var(--surface-2)", buttonBg: "var(--foreground)", buttonText: "var(--surface-1)", accent: "var(--brand-3)", ring: "color-mix(in srgb, var(--foreground) 45%, transparent)" },
};
const CURRENT: UpsellProduct = { id: "earbuds", title: "Wireless Headphones", price: 129, image: "/demo-media/produits/headphones.webp", specs: { "Noise cancelling": "Active", Battery: "8h (30h case)", Comfort: "In-ear", Sound: "10 mm drivers", Calls: "3 mics" } };
const UPGRADE: UpsellProduct = { id: "headphones", title: "Noise Cancelling Headphones", price: 199, image: "/demo-media/produits/headphones.webp", tag: "Most chosen upgrade", specs: { "Noise cancelling": "Adaptive", Battery: "40h", Comfort: "Over-ear memory foam", Sound: "40 mm drivers", Calls: "6 mics" } };
const CROSS: CrossSellProduct[] = [
  { id: "case", title: "Silicone case cover", note: "Drop protection for the charging case", price: 15, image: "/demo-media/produits/headphones.webp" },
  { id: "stand", title: "Laptop", note: "Raise your screen for calls", price: 49, image: "/demo-media/produits/laptop.webp" },
  { id: "bottle", title: "Clay Water Jar", note: "For long work or gym sessions", price: 39, image: "/demo-media/produits/jar.webp" },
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

export function UpsellCrossSellBlock({ current = CURRENT, upgrade = UPGRADE, crossSells = CROSS, bundleDiscount = 15, currency = "$", onAddToCart, theme: themeProp, className }: UpsellCrossSellBlockProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [choice, setChoice] = React.useState<"current" | "upgrade">("current");
  const [extras, setExtras] = React.useState<string[]>([crossSells[0]?.id].filter(Boolean) as string[]);
  const [state, setState] = React.useState<"idle" | "loading" | "added">("idle");
  const main = choice === "upgrade" ? upgrade : current;
  const picked = crossSells.filter((c) => extras.includes(c.id));
  const factor = 1 - bundleDiscount / 100;
  const extrasTotal = picked.reduce((a, c) => a + c.price * factor, 0);
  const total = main.price + extrasTotal;
  const saved = picked.reduce((a, c) => a + c.price * (1 - factor), 0);
  const money = (n: number) => `${currency}${n.toFixed(2)}`;
  const specKeys = Object.keys(current.specs);

  React.useEffect(() => {
    if (state !== "added") return;
    const t = setTimeout(() => setState("idle"), 2400);
    return () => clearTimeout(t);
  }, [state]);

  const add = async () => {
    if (state === "loading") return;
    setState("loading");
    try {
      const items = [{ id: main.id, price: main.price }, ...picked.map((c) => ({ id: c.id, price: +(c.price * factor).toFixed(2) }))];
      await (onAddToCart ? onAddToCart(items) : new Promise((r) => setTimeout(r, reduce ? 0 : 700)));
      setState("added");
    } catch {
      setState("idle");
    }
  };

  const ring = { ["--tw-ring-color" as string]: p.ring, ["--tw-ring-offset-color" as string]: p.bg } as React.CSSProperties;
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
  const option = (key: "current" | "upgrade", prod: UpsellProduct) => {
    const on = choice === key;
    return (
      <label className="relative flex cursor-pointer flex-col rounded-xl border-2 p-3 transition-colors has-[:focus-visible]:ring-2" style={{ borderColor: on ? p.title : p.line, background: on ? p.cardOn : p.card, ...ring }}>
        <input type="radio" name={`${uid}-main`} checked={on} onChange={() => setChoice(key)} className="sr-only" />
        {prod.tag && (
          <span className="absolute -top-3 left-3 rounded-full px-2.5 py-1 text-[11px] font-semibold text-foreground" style={{ background: p.accent }}>
            {prod.tag}
          </span>
        )}
        <span className="relative aspect-[4/3] overflow-hidden rounded-xl" style={{ background: p.photo }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {prod.image && <img src={prod.image} alt="" className="h-full w-full object-cover" />}
          <motion.span className="absolute top-2 right-2 grid h-6 w-6 place-items-center rounded-full border-2" animate={{ backgroundColor: on ? "var(--foreground)" : "var(--surface-1)", borderColor: on ? "var(--foreground)" : "color-mix(in srgb, var(--foreground) 25%, transparent)" }}>
            {on && (
              <motion.svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="var(--surface-1)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} aria-hidden="true">
                <path d="m5 12.5 4.5 4.5L19 7.5" />
              </motion.svg>
            )}
          </motion.span>
        </span>
        <span className="mt-3 text-[13px] leading-tight font-medium">{prod.title}</span>
        <span className="mt-1 flex items-baseline gap-1.5">
          <span className="text-[16px] font-semibold tabular-nums">{money(prod.price)}</span>
          {key === "upgrade" && (
            <span className="text-[12px] tabular-nums" style={{ color: p.muted }}>
              +{money(upgrade.price - current.price)}
            </span>
          )}
        </span>
      </label>
    );
  };

  return (
    <section className={cn("@container w-full", className)} style={{ background: p.bg, color: p.title }}>
      <div className="mx-auto max-w-6xl px-4 py-12 @[640px]:px-8">
        <div className="flex flex-wrap items-center gap-3">
          <span className="grid h-7 w-7 place-items-center rounded-full text-[13px] font-bold text-foreground" style={{ background: p.accent }} aria-hidden="true">
            ✓
          </span>
          <h2 className="m-0 text-[24px] font-semibold tracking-[-0.02em] @[640px]:text-[30px]">Great pick. Make it even better?</h2>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-6 @[900px]:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          {/* Upsell */}
          <div className="rounded-xl border p-5" style={{ borderColor: p.line }}>
            <p className="m-0 text-[12px] font-medium tracking-[0.08em] uppercase" style={{ color: p.muted }}>
              Upgrade
            </p>
            <div role="radiogroup" aria-label="Choose your product" className="mt-4 grid grid-cols-2 gap-3">
              {option("current", current)}
              {option("upgrade", upgrade)}
            </div>
            <table className="mt-5 w-full border-collapse text-[12.5px]">
              <caption className="sr-only">Compare {current.title} and {upgrade.title}</caption>
              <tbody>
                {specKeys.map((k) => (
                  <tr key={k} className="border-t" style={{ borderColor: p.line }}>
                    <th scope="row" className="w-[30%] py-2 pr-2 text-left font-normal" style={{ color: p.muted }}>
                      {k}
                    </th>
                    <td className="py-2 pr-2 transition-colors" style={{ color: choice === "current" ? p.title : p.muted }}>
                      {current.specs[k]}
                    </td>
                    <td className="py-2 transition-colors" style={{ color: choice === "upgrade" ? p.title : p.muted, fontWeight: choice === "upgrade" ? 600 : 400 }}>
                      {upgrade.specs[k]}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Cross-sell */}
          <div className="flex flex-col rounded-xl border p-5" style={{ borderColor: p.line }}>
            <div className="flex items-center justify-between">
              <p className="m-0 text-[12px] font-medium tracking-[0.08em] uppercase" style={{ color: p.muted }}>
                Complete it
              </p>
              <span className="rounded-full px-2.5 py-1 text-[11px] font-semibold" style={{ background: `color-mix(in srgb, ${p.accent} 12.2%, transparent)`, color: p.accent }}>
                {bundleDiscount}% off together
              </span>
            </div>
            <ul className="m-0 mt-3 flex list-none flex-col gap-2 p-0">
              {crossSells.map((c) => {
                const on = extras.includes(c.id);
                return (
                  <li key={c.id}>
                    <label className="flex cursor-pointer items-center gap-3 rounded-xl border p-2.5 transition-colors has-[:focus-visible]:ring-2" style={{ borderColor: on ? p.title : p.line, background: on ? p.card : "transparent", ...ring }}>
                      <input type="checkbox" checked={on} onChange={() => setExtras((x) => (on ? x.filter((i) => i !== c.id) : [...x, c.id]))} className="h-4 w-4 shrink-0 cursor-pointer" style={{ accentColor: p.title }} />
                      <span className="h-12 w-12 shrink-0 overflow-hidden rounded-xl" style={{ background: p.photo }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {c.image && <img src={c.image} alt="" className="h-full w-full object-cover" />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13.5px] font-medium">{c.title}</span>
                        <span className="block truncate text-[12px]" style={{ color: p.muted }}>
                          {c.note}
                        </span>
                      </span>
                      <span className="shrink-0 text-right text-[13px] tabular-nums">
                        <span className="block font-semibold">{money(c.price * factor)}</span>
                        <span className="block text-[11.5px] line-through" style={{ color: p.muted }}>
                          {money(c.price)}
                        </span>
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>

            <div className="mt-auto pt-5">
              <div className="flex items-baseline justify-between border-t pt-4" style={{ borderColor: p.line }}>
                <span className="text-[13.5px]" style={{ color: p.body }}>
                  {1 + picked.length} {picked.length ? "items" : "item"}
                </span>
                <span className="text-[24px] font-semibold tracking-[-0.02em] tabular-nums">
                  <Money value={total} currency={currency} reduce={reduce} />
                </span>
              </div>
              <AnimatePresence initial={false}>
                {saved > 0 && (
                  <motion.p key="s" initial={reduce ? false : { opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={reduce ? undefined : { opacity: 0, height: 0 }} className="m-0 overflow-hidden text-right text-[12.5px]" style={{ color: p.accent }} aria-live="polite">
                    Bundle saves you {money(saved)}
                  </motion.p>
                )}
              </AnimatePresence>
              <button type="button" onClick={add} aria-live="polite" className={cn("mt-4 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full border-0 text-[15px] font-semibold", focus)} style={{ background: state === "added" ? p.accent : p.buttonBg, color: state === "added" ? "var(--foreground)" : p.buttonText, transition: "background-color .25s", ...ring }}>
                {state === "loading" ? <motion.span className="h-4 w-4 rounded-full border-2 border-current border-t-transparent" animate={reduce ? undefined : { rotate: 360 }} transition={{ repeat: Infinity, duration: 0.7, ease: "linear" }} aria-label="Adding" /> : state === "added" ? "✓ Added to cart" : `Add ${1 + picked.length} to cart · ${money(total)}`}
              </button>
              <button type="button" className={cn("mt-2 h-10 w-full cursor-pointer rounded-full border-0 bg-transparent text-[13px]", focus)} style={{ color: p.body, ...ring }}>
                No thanks, continue with {current.title}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default UpsellCrossSellBlock;
