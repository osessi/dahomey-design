"use client";

/**
 * Order History Block, from ReactFrame (https://reactframe.com).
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

type Status = "processing" | "shipped" | "delivered" | "returned";

export interface OrderLine {
  title: string;
  variant: string;
  price: number;
  quantity: number;
  image?: string;
}

export interface PastOrder {
  id: string;
  date: string;
  status: Status;
  /** Index of the current step in the timeline (0 ordered … 3 delivered). */
  step: number;
  steps: string[];
  eta?: string;
  carrier?: string;
  lines: OrderLine[];
}

export interface OrderHistoryBlockProps {
  orders?: PastOrder[];
  currency?: string;
  onBuyAgain?: (order: PastOrder) => void;
  onReturn?: (order: PastOrder) => void;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", title: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 45%, transparent)", body: "color-mix(in srgb, var(--foreground) 62%, transparent)", line: "color-mix(in srgb, var(--foreground) 12%, transparent)", card: "var(--surface-1)", well: "color-mix(in srgb, var(--foreground) 4%, transparent)", photo: "var(--foreground)", input: "var(--surface-1)", buttonBg: "var(--foreground)", buttonText: "var(--surface-1)", green: "var(--brand-3)", amber: "var(--primary)", blue: "var(--primary)", grey: "color-mix(in srgb, var(--foreground) 50%, transparent)", ring: "color-mix(in srgb, var(--foreground) 50%, transparent)" },
  light: { bg: "var(--surface-1)", title: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 45%, transparent)", body: "color-mix(in srgb, var(--foreground) 62%, transparent)", line: "color-mix(in srgb, var(--foreground) 10%, transparent)", card: "var(--background)", well: "color-mix(in srgb, var(--foreground) 3%, transparent)", photo: "var(--surface-2)", input: "var(--surface-1)", buttonBg: "var(--foreground)", buttonText: "var(--surface-1)", green: "var(--brand-3)", amber: "var(--primary)", blue: "var(--primary)", grey: "color-mix(in srgb, var(--foreground) 50%, transparent)", ring: "color-mix(in srgb, var(--foreground) 45%, transparent)" },
};
const L = (title: string, variant: string, price: number, quantity: number, image: string): OrderLine => ({ title, variant, price, quantity, image });
const ORDERS: PastOrder[] = [
  { id: "NL-48213", date: "Nov 1, 2026", status: "shipped", step: 2, steps: ["Ordered · Nov 1", "Shipped · Nov 2", "Out for delivery · today", "Delivered"], eta: "Arrives today by 6 pm", carrier: "Parcelwise 7731 0042 18", lines: [L("Wireless Headphones", "Black", 129, 1, "/demo-media/produits/headphones.webp"), L("Clay Water Jar", "750 ml", 39, 2, "/demo-media/produits/jar.webp")] },
  { id: "NL-47106", date: "Oct 30, 2026", status: "processing", step: 0, steps: ["Ordered · Oct 30", "Shipped", "Out for delivery", "Delivered"], eta: "Ships within 1 business day", lines: [L("Laptop", "Space black", 49, 1, "/demo-media/produits/laptop.webp")] },
  { id: "NL-45520", date: "Oct 12, 2026", status: "delivered", step: 3, steps: ["Ordered · Oct 12", "Shipped · Oct 13", "Out for delivery · Oct 15", "Delivered · Oct 15"], carrier: "Parcelwise 7720 9981 03", lines: [L("Minimal Watch", "Black · 40mm", 79, 1, "/demo-media/produits/watch.webp"), L("Instant Camera", "A5 · Dotted", 24, 3, "/demo-media/produits/camera.webp"), L("Carved Stool", "White · EU 42", 99, 1, "/demo-media/produits/stool.webp")] },
  { id: "NL-43987", date: "Sep 21, 2026", status: "returned", step: 3, steps: ["Ordered · Sep 21", "Shipped · Sep 22", "Delivered · Sep 24", "Refunded · Oct 2"], lines: [L("Carved Stool", "White · EU 43", 99, 1, "/demo-media/produits/stool.webp")] },
];
const TABS: { id: "all" | Status; label: string }[] = [
  { id: "all", label: "All" },
  { id: "processing", label: "Processing" },
  { id: "shipped", label: "On the way" },
  { id: "delivered", label: "Delivered" },
  { id: "returned", label: "Returned" },
];

export function OrderHistoryBlock({ orders = ORDERS, currency = "$", onBuyAgain, onReturn, theme: themeProp, className }: OrderHistoryBlockProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [tab, setTab] = React.useState<"all" | Status>("all");
  const [query, setQuery] = React.useState("");
  const [open, setOpen] = React.useState<string | null>(orders[0]?.id ?? null);
  const [toast, setToast] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const money = (n: number) => `${currency}${n.toFixed(2)}`;
  const color: Record<Status, string> = { processing: p.amber, shipped: p.blue, delivered: p.green, returned: p.grey };
  const label: Record<Status, string> = { processing: "Processing", shipped: "On the way", delivered: "Delivered", returned: "Returned" };
  const q = query.trim().toLowerCase();
  const shown = orders.filter((o) => (tab === "all" || o.status === tab) && (!q || o.id.toLowerCase().includes(q) || o.lines.some((l) => l.title.toLowerCase().includes(q))));
  const count = (t: "all" | Status) => (t === "all" ? orders.length : orders.filter((o) => o.status === t).length);

  const ring = { ["--tw-ring-color" as string]: p.ring, ["--tw-ring-offset-color" as string]: p.card } as React.CSSProperties;
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
  const ghost = cn("flex h-9 cursor-pointer items-center justify-center rounded-full border px-4 text-[12.5px] font-medium", focus);

  return (
    <section className={cn("@container relative w-full", className)} style={{ background: p.bg, color: p.title }}>
      <div className="mx-auto max-w-4xl px-4 py-10 @[640px]:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="m-0 text-[28px] font-semibold tracking-[-0.03em]">Your orders</h2>
            <p className="m-0 mt-1 text-[13.5px]" style={{ color: p.muted }}>
              Track, return or buy something again.
            </p>
          </div>
          <label className="flex h-10 w-full items-center gap-2 rounded-full border px-4 focus-within:ring-2 @[640px]:w-64" style={{ borderColor: p.line, background: p.input, color: p.muted, ...ring }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-4.3-4.3" />
            </svg>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Order number or product" aria-label="Search orders" className="h-full min-w-0 flex-1 border-0 bg-transparent text-[13px] outline-none" style={{ color: p.title }} />
          </label>
        </div>

        <div role="tablist" aria-label="Order status" className="mt-5 flex gap-1 overflow-x-auto [scrollbar-width:none]">
          {TABS.map((t) => (
            <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)} className={cn("relative h-9 shrink-0 cursor-pointer rounded-full border-0 bg-transparent px-3.5 text-[13px] font-medium whitespace-nowrap", focus)} style={{ color: tab === t.id ? p.buttonText : p.body, ...ring }}>
              {tab === t.id && <motion.span layoutId={reduce ? undefined : `${uid}-tab`} className="absolute inset-0 rounded-full" style={{ background: p.buttonBg }} transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
              <span className="relative">
                {t.label} <span className="tabular-nums opacity-60">{count(t.id)}</span>
              </span>
            </button>
          ))}
        </div>

        <ul className="m-0 mt-5 flex list-none flex-col gap-3 p-0">
          {shown.map((o) => {
            const isOpen = open === o.id;
            const total = o.lines.reduce((a, l) => a + l.price * l.quantity, 0);
            const items = o.lines.reduce((a, l) => a + l.quantity, 0);
            return (
              <motion.li key={o.id} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden rounded-xl border" style={{ borderColor: isOpen ? p.title : p.line, background: p.card }}>
                <button type="button" onClick={() => setOpen(isOpen ? null : o.id)} aria-expanded={isOpen} aria-controls={`${uid}-${o.id}`} className={cn("flex w-full cursor-pointer flex-wrap items-center gap-x-4 gap-y-3 border-0 bg-transparent p-4 text-left", focus)} style={{ color: p.title, ...ring }}>
                  <span className="flex shrink-0 -space-x-3">
                    {o.lines.slice(0, 3).map((l, i) => (
                      <span key={i} className={cn("relative h-12 w-12 overflow-hidden rounded-xl border-2", i > 0 && "hidden @[480px]:block")} style={{ background: p.photo, borderColor: p.card, zIndex: 3 - i }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {l.image && <img src={l.image} alt="" className="h-full w-full object-cover" />}
                        {i === 0 && o.lines.length > 1 && (
                          <span className="absolute right-0 bottom-0 rounded-tl-md px-1 text-[10px] font-semibold @[480px]:hidden" style={{ background: p.buttonBg, color: p.buttonText }}>
                            +{o.lines.length - 1}
                          </span>
                        )}
                      </span>
                    ))}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[13.5px] font-semibold">#{o.id}</span>
                      <span className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11.5px] font-medium" style={{ background: `color-mix(in srgb, ${color[o.status]} 12.2%, transparent)`, color: color[o.status] }}>
                        <span className="relative h-1.5 w-1.5 rounded-full" style={{ background: color[o.status] }}>
                          {o.status === "shipped" && !reduce && <motion.span className="absolute inset-0 rounded-full" style={{ background: color[o.status] }} animate={{ scale: [1, 2.6], opacity: [0.7, 0] }} transition={{ repeat: Infinity, duration: 1.4 }} />}
                        </span>
                        {label[o.status]}
                      </span>
                    </span>
                    <span className="mt-0.5 block text-[12.5px]" style={{ color: p.muted }}>
                      {o.date} · {items} {items === 1 ? "item" : "items"}
                      {o.eta ? ` · ${o.eta}` : ""}
                    </span>
                  </span>
                  <span className="text-[15px] font-semibold tabular-nums">{money(total)}</span>
                  <motion.svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={p.muted} strokeWidth="2.2" strokeLinecap="round" animate={{ rotate: isOpen ? 180 : 0 }} aria-hidden="true">
                    <path d="m6 9 6 6 6-6" />
                  </motion.svg>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div key="d" id={`${uid}-${o.id}`} role="region" aria-label={`Order ${o.id} details`} initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={reduce ? undefined : { height: 0, opacity: 0 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
                      <div className="border-t px-4 pt-4 pb-4" style={{ borderColor: p.line }}>
                        {/* Timeline */}
                        <ol className="m-0 grid list-none grid-cols-4 gap-1 p-0" aria-label="Delivery progress">
                          {o.steps.map((s, i) => {
                            const done = i <= o.step;
                            const tint = o.status === "returned" && i === 3 ? p.grey : p.green;
                            return (
                              <li key={s} className="min-w-0" aria-current={i === o.step ? "step" : undefined}>
                                <span className="block h-1.5 overflow-hidden rounded-full" style={{ background: p.line }}>
                                  <motion.span className="block h-full rounded-full" style={{ background: tint }} initial={reduce ? false : { width: 0 }} animate={{ width: done ? "100%" : "0%" }} transition={{ duration: 0.5, delay: reduce ? 0 : 0.1 + i * 0.15 }} />
                                </span>
                                <span className="mt-2 block text-[11.5px] leading-tight" style={{ color: done ? p.title : p.muted }}>
                                  {s}
                                </span>
                              </li>
                            );
                          })}
                        </ol>
                        {o.carrier && (
                          <p className="m-0 mt-3 text-[12px]" style={{ color: p.muted }}>
                            Tracking: <span className="font-mono" style={{ color: p.body }}>{o.carrier}</span>
                          </p>
                        )}

                        <ul className="m-0 mt-4 flex list-none flex-col gap-2.5 p-0">
                          {o.lines.map((l, i) => (
                            <li key={i} className="flex items-center gap-3 rounded-xl p-2" style={{ background: p.well }}>
                              <span className="h-11 w-11 shrink-0 overflow-hidden rounded-lg" style={{ background: p.photo }}>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                {l.image && <img src={l.image} alt="" className="h-full w-full object-cover" />}
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-[13.5px] font-medium">{l.title}</span>
                                <span className="block text-[12px]" style={{ color: p.muted }}>
                                  {l.variant} · Qty {l.quantity}
                                </span>
                              </span>
                              <span className="text-[13px] tabular-nums">{money(l.price * l.quantity)}</span>
                            </li>
                          ))}
                        </ul>

                        <div className="mt-4 flex flex-wrap gap-2">
                          {o.status === "shipped" && (
                            <button type="button" onClick={() => setToast(`Opening tracking for #${o.id}`)} className={ghost} style={{ background: p.buttonBg, color: p.buttonText, borderColor: p.buttonBg, ...ring }}>
                              Track package
                            </button>
                          )}
                          {o.status !== "processing" && (
                            <button
                              type="button"
                              onClick={() => {
                                onBuyAgain?.(o);
                                setToast(`${o.lines.length === 1 ? o.lines[0].title : `${o.lines.length} items`} added to your bag`);
                              }}
                              className={ghost}
                              style={{ borderColor: p.line, background: "transparent", color: p.title, ...ring }}
                            >
                              Buy again
                            </button>
                          )}
                          {o.status === "delivered" && (
                            <button
                              type="button"
                              onClick={() => {
                                onReturn?.(o);
                                setToast(`Return started for #${o.id} · label sent by email`);
                              }}
                              className={ghost}
                              style={{ borderColor: p.line, background: "transparent", color: p.title, ...ring }}
                            >
                              Return items
                            </button>
                          )}
                          {o.status === "processing" && (
                            <button type="button" onClick={() => setToast(`#${o.id} cancelled · refund on its way`)} className={ghost} style={{ borderColor: p.line, background: "transparent", color: p.title, ...ring }}>
                              Cancel order
                            </button>
                          )}
                          <button type="button" onClick={() => setToast(`Invoice for #${o.id} downloaded`)} className={cn(ghost, "border-0")} style={{ background: "transparent", color: p.body, ...ring }}>
                            Invoice
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.li>
            );
          })}
          {shown.length === 0 && (
            <li className="rounded-xl border px-6 py-12 text-center text-[13.5px]" style={{ borderColor: p.line, color: p.muted }}>
              No orders match “{query || TABS.find((t) => t.id === tab)?.label}”.
            </li>
          )}
        </ul>
      </div>
      <AnimatePresence>
        {toast && (
          <motion.div key={toast} role="status" initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0 }} className="pointer-events-none absolute bottom-5 left-1/2 z-10 -translate-x-1/2 rounded-full border px-4 py-2 text-[12.5px] whitespace-nowrap " style={{ background: p.card, borderColor: p.line }}>
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

export default OrderHistoryBlock;
