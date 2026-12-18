"use client";

/**
 * Product Comparison Table, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface CompareProduct {
  id: string;
  name: string;
  price: number;
  rating: number;
  image: string;
  zoom?: number;
}
/** true / false / "partial" for yes-no features, a number for measured values, or text. */
export type CompareValue = boolean | "partial" | number | string | null;
export interface CompareRow {
  label: string;
  values: Record<string, CompareValue>;
  /** For numbers: which direction wins, and the unit to show. */
  better?: "higher" | "lower";
  unit?: string;
  hint?: string;
}
export interface CompareGroup {
  title: string;
  rows: CompareRow[];
}
export interface ProductComparisonTableProps {
  products?: CompareProduct[];
  groups?: CompareGroup[];
  currency?: string;
  title?: string;
  onAdd?: (product: CompareProduct) => void;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: {
    bg: "var(--background)",
    card: "var(--surface-1)",
    head: "color-mix(in srgb, var(--foreground) 92%, transparent)",
    title: "var(--foreground)",
    muted: "color-mix(in srgb, var(--foreground) 45%, transparent)",
    body: "color-mix(in srgb, var(--foreground) 62%, transparent)",
    line: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    tile: "var(--foreground)",
    accent: "var(--brand-3)",
    accentText: "var(--surface-1)",
    accentSoft: "color-mix(in srgb, var(--brand-3) 9%, transparent)",
    star: "var(--primary)",
    buttonBg: "var(--foreground)",
    buttonText: "var(--surface-1)",
    ghost: "color-mix(in srgb, var(--foreground) 6%, transparent)",
    col: "color-mix(in srgb, var(--foreground) 3.5%, transparent)",
  },
  light: {
    bg: "var(--surface-1)",
    card: "var(--background)",
    head: "rgba(255,255,255,0.94)",
    title: "var(--foreground)",
    muted: "color-mix(in srgb, var(--foreground) 45%, transparent)",
    body: "color-mix(in srgb, var(--foreground) 62%, transparent)",
    line: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    tile: "var(--surface-2)",
    accent: "var(--brand-3)",
    accentText: "var(--surface-1)",
    accentSoft: "color-mix(in srgb, var(--brand-3) 7%, transparent)",
    star: "var(--primary)",
    buttonBg: "var(--foreground)",
    buttonText: "var(--surface-1)",
    ghost: "color-mix(in srgb, var(--foreground) 4.5%, transparent)",
    col: "color-mix(in srgb, var(--foreground) 2.5%, transparent)",
  },
};
type Palette = (typeof PALETTES)["dark"];

const PRODUCTS: CompareProduct[] = [
  { id: "studio", name: "Studio Headphones", price: 199, rating: 4.8, image: "/demo-media/produits/headphones.webp" },
  { id: "pro", name: "Wireless Headphones Pro", price: 129, rating: 4.7, image: "/demo-media/produits/headphones.webp", zoom: 1.35 },
  { id: "lite", name: "Pocket Speaker", price: 79, rating: 4.4, image: "/demo-media/produits/speaker.webp" },
];
const v = (studio: CompareValue, pro: CompareValue, lite: CompareValue) => ({ studio, pro, lite });
const GROUPS: CompareGroup[] = [
  {
    title: "Sound",
    rows: [
      { label: "Active noise cancelling", values: v(true, true, false) },
      { label: "Transparency mode", values: v(true, true, "partial"), hint: "Lite has a basic ambient mode" },
      { label: "Spatial audio", values: v(true, true, false) },
      { label: "Driver size", values: v(40, 11, 6), better: "higher", unit: "mm" },
    ],
  },
  {
    title: "Battery",
    rows: [
      { label: "Playtime, one charge", values: v(30, 7, 8), better: "higher", unit: "h" },
      { label: "Fast charge", values: v("10 min → 5 h", "5 min → 1 h", "10 min → 2 h") },
      { label: "Wireless charging", values: v(false, true, false) },
    ],
  },
  {
    title: "Comfort & build",
    rows: [
      { label: "Weight", values: v(250, 5.4, 4.1), better: "lower", unit: "g" },
      { label: "Water resistance", values: v(null, "IPX4", "IPX5") },
      { label: "Colours", values: v(2, 3, 4) },
    ],
  },
  {
    title: "Connectivity",
    rows: [
      { label: "Bluetooth", values: v("5.3", "5.3", "5.3") },
      { label: "Multipoint", values: v(true, true, false), hint: "Connect to two devices at once" },
      { label: "Codecs", values: v("AAC, LDAC", "AAC", "AAC, SBC") },
      { label: "Warranty", values: v("2 years", "2 years", "2 years") },
    ],
  },
];

const money = (n: number, c: string) => `${c}${n.toFixed(2)}`;
const same = (row: CompareRow, ids: string[]) => ids.every((id) => JSON.stringify(row.values[id] ?? null) === JSON.stringify(row.values[ids[0]] ?? null));

function Cell({ value, row, ids, p }: { value: CompareValue; row: CompareRow; ids: string[]; p: Palette }) {
  const reduce = useReducedMotion();
  if (value === true || value === false || value === "partial") {
    const label = value === true ? "Yes" : value === false ? "No" : "Partly";
    return (
      <span className="inline-flex items-center gap-2 text-[13px]" style={{ color: value === false ? p.muted : p.title }}>
        <span className="grid size-5 place-items-center rounded-full" style={{ background: value === true ? p.accent : value === "partial" ? p.ghost : "transparent", boxShadow: value === false ? `inset 0 0 0 1.5px ${p.line}` : undefined }} aria-hidden="true">
          {value === true ? (
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke={p.accentText} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12.5 10 17l9-10" />
            </svg>
          ) : value === "partial" ? (
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke={p.title} strokeWidth="3.4" strokeLinecap="round">
              <path d="M6 12h12" />
            </svg>
          ) : null}
        </span>
        {label}
      </span>
    );
  }
  if (value === null) return <span style={{ color: p.muted }}>—</span>;
  if (typeof value === "number" && row.better) {
    const nums = ids.map((id) => row.values[id]).filter((x): x is number => typeof x === "number");
    const best = row.better === "higher" ? Math.max(...nums) : Math.min(...nums);
    const max = Math.max(...nums);
    const isBest = value === best && nums.length > 1;
    const width = row.better === "higher" ? value / max : Math.min(...nums) / value;
    return (
      <span className="block">
        <span className="flex items-center gap-2 text-[13px] tabular-nums" style={{ color: p.title }}>
          {value}
          {row.unit ? ` ${row.unit}` : ""}
          {isBest ? (
            <span className="rounded-full px-1.5 py-px text-[10px] font-semibold uppercase" style={{ background: p.accent, color: p.accentText }}>
              Best
            </span>
          ) : null}
        </span>
        <span className="mt-1.5 block h-1 w-full max-w-[140px] overflow-hidden rounded-full" style={{ background: p.ghost }} aria-hidden="true">
          <motion.span
            className="block h-full rounded-full"
            style={{ background: isBest ? p.accent : p.muted }}
            initial={reduce ? false : { width: 0 }}
            animate={{ width: `${Math.max(6, width * 100)}%` }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          />
        </span>
      </span>
    );
  }
  return (
    <span className="text-[13px] tabular-nums" style={{ color: p.title }}>
      {value}
      {typeof value === "number" && row.unit ? ` ${row.unit}` : ""}
    </span>
  );
}

export function ProductComparisonTable({ products = PRODUCTS, groups = GROUPS, currency = "$", title = "Compare headphones", onAdd, theme: themeProp, className }: ProductComparisonTableProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [shown, setShown] = React.useState(products.map((x) => x.id));
  const [diffOnly, setDiffOnly] = React.useState(false);
  const [closed, setClosed] = React.useState<string[]>([]);
  const [added, setAdded] = React.useState<string[]>([]);
  const [hoverCol, setHoverCol] = React.useState<string | null>(null);

  const cols = products.filter((x) => shown.includes(x.id));
  const ids = cols.map((x) => x.id);
  const hidden = products.filter((x) => !shown.includes(x.id));
  const template = `minmax(108px, 1fr) repeat(${cols.length + (hidden.length ? 1 : 0)}, minmax(132px, 1fr))`;
  const identical = groups.reduce((n, g) => n + g.rows.filter((r) => same(r, ids)).length, 0);

  const colBg = (id: string) => (hoverCol === id ? p.col : undefined);

  return (
    <section className={cn("w-full overflow-clip px-4 py-12 sm:px-8 sm:py-16", className)} style={{ background: p.bg, color: p.body }}>
      <div className="mx-auto w-full max-w-[1040px]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-[26px] font-semibold tracking-tight sm:text-[30px]" style={{ color: p.title }}>
              {title}
            </h2>
            <p className="mt-1 text-[14px]">
              {cols.length} products · {identical ? `${identical} specs are the same` : "every spec differs"}
            </p>
          </div>
          <label className="flex cursor-pointer items-center gap-2.5 text-[13px] font-medium" style={{ color: p.title }}>
            <input type="checkbox" role="switch" checked={diffOnly} onChange={(e) => setDiffOnly(e.target.checked)} className="peer sr-only" />
            <span className="relative h-6 w-10 shrink-0 rounded-full transition-colors peer-focus-visible:ring-2" style={{ background: diffOnly ? p.accent : p.ghost, ["--tw-ring-color" as string]: p.muted }} aria-hidden="true">
              <motion.span className="absolute top-0.5 left-0.5 size-5 rounded-full bg-surface-1 shadow" animate={{ x: diffOnly ? 16 : 0 }} transition={{ type: "spring", stiffness: 600, damping: 34 }} />
            </span>
            Show differences only
          </label>
        </div>

        <div className="mt-6 overflow-x-auto [scrollbar-width:thin] md:overflow-visible" role="table" aria-label={title} onMouseLeave={() => setHoverCol(null)}>
          <div className="w-[var(--table-w)] md:w-auto" style={{ ["--table-w" as string]: `${108 + 140 * (cols.length + (hidden.length ? 1 : 0))}px` }}>
            {/* Header (sticks to the top while you scroll the specs, from md) */}
            <div role="row" className="z-10 grid border-b  md:sticky md:top-0" style={{ gridTemplateColumns: template, background: p.head, borderColor: p.line }}>
              <div role="columnheader" className="sticky left-0 z-10 flex items-end pr-3 pb-4 text-[12px] md:static" style={{ background: p.bg, color: p.muted }}>
                <span className="sr-only">Feature</span>
              </div>
              <AnimatePresence initial={false} mode="popLayout">
                {cols.map((c) => {
                  const isAdded = added.includes(c.id);
                  return (
                    <motion.div
                      key={c.id}
                      role="columnheader"
                      layout={!reduce}
                      initial={reduce ? false : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      onMouseEnter={() => setHoverCol(c.id)}
                      className="relative px-2 pb-4 sm:px-3"
                      style={{ background: colBg(c.id) }}
                    >
                      <div className="relative aspect-[4/3] overflow-hidden rounded-xl" style={{ background: p.tile }}>
                        {/* eslint-disable-next-line @next/next/no-img-element -- plain img keeps the block framework-agnostic */}
                        <img src={c.image} alt="" width={400} height={300} className="h-full w-full object-cover" style={{ transform: `scale(${c.zoom ?? 1})` }} />
                        {cols.length > 2 ? (
                          <button
                            type="button"
                            onClick={() => setShown((s) => s.filter((x) => x !== c.id))}
                            aria-label={`Remove ${c.name} from comparison`}
                            className="absolute top-1.5 right-1.5 grid size-6 place-items-center rounded-full bg-foreground/60 text-background "
                          >
                            <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" aria-hidden="true">
                              <path d="M6 6l12 12M18 6 6 18" />
                            </svg>
                          </button>
                        ) : null}
                      </div>
                      <p className="mt-2.5 text-[14px] leading-snug font-medium" style={{ color: p.title }}>
                        {c.name}
                      </p>
                      <p className="mt-0.5 flex items-center gap-2 text-[13px] tabular-nums">
                        <span style={{ color: p.title }}>{money(c.price, currency)}</span>
                        <span className="inline-flex items-center gap-0.5 text-[12px]" style={{ color: p.muted }}>
                          <svg width="11" height="11" viewBox="0 0 24 24" fill={p.star} aria-hidden="true">
                            <path d="m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3-4.6-4.4 6.3-.9z" />
                          </svg>
                          {c.rating}
                        </span>
                      </p>
                      <motion.button
                        type="button"
                        onClick={() => (setAdded((a) => (a.includes(c.id) ? a : [...a, c.id])), onAdd?.(c))}
                        whileTap={reduce ? undefined : { scale: 0.96 }}
                        animate={{ background: isAdded ? p.accent : p.buttonBg, color: isAdded ? p.accentText : p.buttonText }}
                        className="mt-3 h-9 w-full rounded-full text-[13px] font-semibold whitespace-nowrap"
                        aria-label={isAdded ? `${c.name} added to cart` : `Add ${c.name} to cart`}
                      >
                        {isAdded ? "Added ✓" : "Add to cart"}
                      </motion.button>
                    </motion.div>
                  );
                })}
                {hidden.length ? (
                  <motion.div key="add" role="columnheader" layout={!reduce} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="px-2 pb-4 sm:px-3">
                    <div className="flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-xl border border-dashed p-2" style={{ borderColor: p.line }}>
                      <span className="text-[12px]" style={{ color: p.muted }}>
                        Add back
                      </span>
                      {hidden.map((h) => (
                        <button
                          key={h.id}
                          type="button"
                          onClick={() => setShown((s) => products.filter((x) => s.includes(x.id) || x.id === h.id).map((x) => x.id))}
                          className="max-w-full truncate rounded-full px-3 py-1.5 text-[12px] font-medium"
                          style={{ background: p.ghost, color: p.title }}
                        >
                          + {h.name}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>

            {/* Spec groups */}
            {groups.map((g) => {
              const isClosed = closed.includes(g.title);
              const rows = g.rows.filter((r) => !diffOnly || !same(r, ids));
              const gid = `${uid}-${g.title.replace(/\W+/g, "")}`;
              return (
                <div key={g.title} role="rowgroup">
                  <div role="row" className="border-b" style={{ borderColor: p.line }}>
                    <div role="cell" className="sticky left-0 w-fit md:static">
                      <button
                        type="button"
                        onClick={() => setClosed((c) => (isClosed ? c.filter((x) => x !== g.title) : [...c, g.title]))}
                        aria-expanded={!isClosed}
                        aria-controls={gid}
                        className="flex items-center gap-2 py-3.5 text-[13px] font-semibold tracking-[0.08em] uppercase"
                        style={{ color: p.title }}
                      >
                        <motion.svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" animate={{ rotate: isClosed ? -90 : 0 }} aria-hidden="true">
                          <path d="m6 9 6 6 6-6" />
                        </motion.svg>
                        {g.title}
                        <span className="text-[11px] font-medium tracking-normal normal-case" style={{ color: p.muted }}>
                          {rows.length} of {g.rows.length}
                        </span>
                      </button>
                    </div>
                  </div>
                  <AnimatePresence initial={false}>
                    {!isClosed ? (
                      <motion.div
                        key="rows"
                        id={gid}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: reduce ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-clip"
                      >
                        <AnimatePresence initial={false}>
                          {rows.map((r) => (
                            <motion.div
                              key={r.label}
                              role="row"
                              initial={reduce ? false : { opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: reduce ? 0 : 0.25 }}
                              className="overflow-clip"
                            >
                              <div className="grid border-b" style={{ gridTemplateColumns: template, borderColor: p.line }}>
                                <div role="rowheader" className="sticky left-0 z-[1] py-3 pr-3 md:static" style={{ background: p.bg }}>
                                  <span className="block text-[13px]" style={{ color: p.body }}>
                                    {r.label}
                                  </span>
                                  {r.hint ? (
                                    <span className="mt-0.5 block text-[11px] leading-snug" style={{ color: p.muted }}>
                                      {r.hint}
                                    </span>
                                  ) : null}
                                </div>
                                {cols.map((c) => (
                                  <div key={c.id} role="cell" onMouseEnter={() => setHoverCol(c.id)} className="flex items-center px-2 py-3 transition-colors sm:px-3" style={{ background: colBg(c.id) }}>
                                    <Cell value={r.values[c.id] ?? null} row={r} ids={ids} p={p} />
                                  </div>
                                ))}
                                {hidden.length ? <div role="cell" aria-hidden="true" /> : null}
                              </div>
                            </motion.div>
                          ))}
                        </AnimatePresence>
                        {!rows.length ? (
                          <p className="border-b py-3 text-[12px]" style={{ borderColor: p.line, color: p.muted }}>
                            All {g.title.toLowerCase()} specs are the same.
                          </p>
                        ) : null}
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export default ProductComparisonTable;
