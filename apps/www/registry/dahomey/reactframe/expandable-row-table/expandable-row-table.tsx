"use client";

/**
 * Expandable Row Table, from ReactFrame (https://reactframe.com).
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

export type TableTheme = "dark" | "light";
export type OrderStatus = "Processing" | "Shipped" | "Delivered" | "Refunded";

export interface OrderLine {
  name: string;
  variant?: string;
  qty: number;
  price: number;
}

export interface OrderRow {
  id: string;
  customer: string;
  email: string;
  date: string;
  status: OrderStatus;
  lines: OrderLine[];
  shipping?: number;
  address?: string;
  /** Index of the reached step in Placed → Paid → Shipped → Delivered (0–3). */
  step?: number;
  note?: string;
}

export interface ExpandableRowTableProps extends Omit<
  React.ComponentPropsWithoutRef<"div">,
  "title"
> {
  theme?: TableTheme;
  title?: string;
  subtitle?: string;
  orders?: OrderRow[];
  /** Ids of orders open at first render. */
  defaultExpanded?: string[];
  /** Allow several rows open at once; otherwise opening one closes the others. */
  multiple?: boolean;
  currency?: string;
}

const PALETTES = {
  dark: {
    card: "var(--surface-1)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    text: "var(--foreground)",
    sub: "color-mix(in srgb, var(--foreground) 55%, transparent)",
    faint: "color-mix(in srgb, var(--foreground) 35%, transparent)",
    head: "color-mix(in srgb, var(--foreground) 3%, transparent)",
    hover: "color-mix(in srgb, var(--foreground) 2.5%, transparent)",
    open: "color-mix(in srgb, var(--foreground) 3.5%, transparent)",
    panel: "var(--surface-1)",
    chip: "color-mix(in srgb, var(--foreground) 6%, transparent)",
    rail: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    accent: "var(--brand-3)",
  },
  light: {
    card: "var(--surface-1)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    text: "var(--foreground)",
    sub: "color-mix(in srgb, var(--foreground) 55%, transparent)",
    faint: "color-mix(in srgb, var(--foreground) 38%, transparent)",
    head: "color-mix(in srgb, var(--foreground) 2.5%, transparent)",
    hover: "color-mix(in srgb, var(--foreground) 2%, transparent)",
    open: "color-mix(in srgb, var(--foreground) 3%, transparent)",
    panel: "var(--background)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    rail: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    accent: "var(--brand-3)",
  },
};

const STATUS: Record<
  OrderStatus,
  { dark: [string, string]; light: [string, string] }
> = {
  Processing: {
    dark: ["color-mix(in srgb, var(--primary) 14%, transparent)", "var(--brand-2)"],
    light: ["color-mix(in srgb, var(--primary) 12%, transparent)", "var(--brand-2)"],
  },
  Shipped: {
    dark: ["color-mix(in srgb, var(--primary) 14%, transparent)", "var(--brand-2)"],
    light: ["color-mix(in srgb, var(--primary) 11%, transparent)", "var(--brand-2)"],
  },
  Delivered: {
    dark: ["color-mix(in srgb, var(--brand-3) 12%, transparent)", "var(--primary)"],
    light: ["color-mix(in srgb, var(--brand-3) 11%, transparent)", "var(--primary)"],
  },
  Refunded: {
    dark: ["color-mix(in srgb, var(--destructive) 13%, transparent)", "var(--primary)"],
    light: ["color-mix(in srgb, var(--destructive) 10%, transparent)", "var(--primary)"],
  },
};

const DEFAULT_ORDERS: OrderRow[] = [
  {
    id: "NR-10482",
    customer: "Kodjo Codjia",
    email: "sena@example.com",
    date: "Nov 4, 2025",
    status: "Shipped",
    step: 2,
    address: "Calle Mayor 14, 28013 Madrid",
    shipping: 12,
    lines: [
      { name: "Field Jacket", variant: "Olive · M", qty: 1, price: 240 },
      { name: "Merino Crew", variant: "Oat · M", qty: 2, price: 95 },
    ],
  },
  {
    id: "NR-10481",
    customer: "Mariam Adjaho",
    email: "koffi.mensah@example.com",
    date: "Nov 4, 2025",
    status: "Processing",
    step: 1,
    address: "88 Wharf St, Brisbane QLD 4000",
    shipping: 18,
    lines: [{ name: "Canvas Tote", variant: "Natural", qty: 1, price: 68 }],
    note: "Gift wrap, no invoice in the box.",
  },
  {
    id: "NR-10477",
    customer: "Sèna Fanou",
    email: "awa@example.com",
    date: "Nov 3, 2025",
    status: "Delivered",
    step: 3,
    address: "Bağdat Cd. 210, 34728 İstanbul",
    shipping: 0,
    lines: [
      { name: "Wool Overshirt", variant: "Charcoal · S", qty: 1, price: 180 },
      { name: "Leather Belt", variant: "Brown · 85", qty: 1, price: 75 },
      { name: "Rib Socks", variant: "3-pack", qty: 2, price: 24 },
    ],
  },
  {
    id: "NR-10469",
    customer: "Adjoa Akpo",
    email: "yao@example.com",
    date: "Nov 1, 2025",
    status: "Refunded",
    step: 3,
    address: "Hornsgatan 32, 118 20 Stockholm",
    shipping: 15,
    lines: [{ name: "Down Vest", variant: "Black · L", qty: 1, price: 210 }],
    note: "Returned: size too large. Refund issued Nov 5.",
  },
  {
    id: "NR-10466",
    customer: "Yao Tchibozo",
    email: "mariam.traore@example.com",
    date: "Oct 31, 2025",
    status: "Delivered",
    step: 3,
    address: "12 Hope St, Glasgow G2 6AA",
    shipping: 9,
    lines: [{ name: "Linen Shirt", variant: "White · M", qty: 2, price: 110 }],
  },
];

const STEPS = ["Placed", "Paid", "Shipped", "Delivered"];

function useWidth(ref: React.RefObject<HTMLElement | null>) {
  const [width, setWidth] = React.useState(0);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) =>
      setWidth(entry.contentRect.width),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return width;
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
      className="transition-transform duration-300"
      style={{ transform: open ? "rotate(90deg)" : "none" }}
    >
      <path
        d="M5 3l4 4-4 4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ExpandableRowTable({
  theme: themeProp,
  title = "Recent orders",
  subtitle = "Click a row for its items, delivery progress and address",
  orders = DEFAULT_ORDERS,
  defaultExpanded = ["NR-10482"],
  multiple = true,
  currency = "$",
  className,
  style,
  ...props
}: ExpandableRowTableProps) {
  const theme = useMode(themeProp);
  const pal = PALETTES[theme];
  const id = React.useId();
  const boxRef = React.useRef<HTMLDivElement>(null);
  const width = useWidth(boxRef);
  const compact = width > 0 && width < 640;
  const [open, setOpen] = React.useState<Set<string>>(
    () => new Set(defaultExpanded),
  );
  const money = (v: number) =>
    `${currency}${v.toLocaleString("en-US", { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
  const totalOf = (o: OrderRow) =>
    o.lines.reduce((s, l) => s + l.qty * l.price, 0) + (o.shipping ?? 0);
  const allOpen = orders.length > 0 && orders.every((o) => open.has(o.id));

  const toggle = (oid: string) =>
    setOpen((prev) => {
      const next = new Set(multiple ? prev : []);
      if (prev.has(oid)) next.delete(oid);
      else next.add(oid);
      return next;
    });
  const cols = compact
    ? "grid-cols-[28px_1fr_auto]"
    : "grid-cols-[28px_120px_1.6fr_1fr_70px_110px_120px]";

  return (
    <div
      ref={boxRef}
      className={cn("w-full overflow-hidden rounded-xl", className)}
      style={{
        background: pal.card,
        border: `1px solid ${pal.border}`,
        color: pal.text,
        fontFamily: "var(--font-sans)",
        ...style,
      }}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5 pb-4 sm:px-6">
        <div className="min-w-0">
          <p className="text-[15px] font-semibold tracking-[-0.01em]">
            {title}
          </p>
          {subtitle && (
            <p className="mt-1 text-[12.5px]" style={{ color: pal.sub }}>
              {subtitle}
            </p>
          )}
        </div>
        {multiple && (
          <button
            type="button"
            onClick={() =>
              setOpen(allOpen ? new Set() : new Set(orders.map((o) => o.id)))
            }
            className="flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-medium"
            style={{ background: pal.chip }}
          >
            <svg
              width="12"
              height="12"
              viewBox="0 0 12 12"
              fill="none"
              aria-hidden="true"
            >
              <path
                d={allOpen ? "M3 7.5l3-3 3 3" : "M3 4.5l3 3 3-3"}
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {allOpen ? "Collapse all" : "Expand all"}
          </button>
        )}
      </div>

      <div role="table" aria-label={title}>
        <div role="rowgroup">
          <div
            role="row"
            className={cn(
              "grid items-center gap-3 border-y px-5 py-2.5 text-[11px] font-medium tracking-[0.04em] uppercase sm:px-6",
              cols,
            )}
            style={{
              borderColor: pal.border,
              background: pal.head,
              color: pal.faint,
            }}
          >
            <span role="columnheader" aria-label="Expand" />
            {compact ? (
              <>
                <span role="columnheader">Order</span>
                <span role="columnheader" className="text-right">
                  Total
                </span>
              </>
            ) : (
              <>
                <span role="columnheader">Order</span>
                <span role="columnheader">Customer</span>
                <span role="columnheader">Date</span>
                <span role="columnheader" className="text-right">
                  Items
                </span>
                <span role="columnheader" className="text-right">
                  Total
                </span>
                <span role="columnheader" className="text-right">
                  Status
                </span>
              </>
            )}
          </div>
        </div>
        <div role="rowgroup">
          {orders.map((o) => {
            const isOpen = open.has(o.id);
            const [badgeBg, badgeFg] = STATUS[o.status][theme];
            const panelId = `${id}-${o.id}`;
            const items = o.lines.reduce((s, l) => s + l.qty, 0);
            const step = o.step ?? 0;
            const badge = (
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium"
                style={{ background: badgeBg, color: badgeFg }}
              >
                <span
                  className="size-1.5 rounded-full"
                  style={{ background: badgeFg }}
                />
                {o.status}
              </span>
            );
            return (
              <div
                key={o.id}
                className="border-b last:border-b-0"
                style={{ borderColor: pal.border }}
              >
                <div
                  role="row"
                  onClick={() => toggle(o.id)}
                  className={cn(
                    "grid cursor-pointer items-center gap-3 px-5 py-3 text-[13px] transition-colors sm:px-6",
                    cols,
                  )}
                  style={{ background: isOpen ? pal.open : undefined }}
                  onMouseEnter={(e) =>
                    !isOpen && (e.currentTarget.style.background = pal.hover)
                  }
                  onMouseLeave={(e) =>
                    !isOpen && (e.currentTarget.style.background = "")
                  }
                >
                  <span role="cell">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      aria-label={`${isOpen ? "Hide" : "Show"} details for order ${o.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggle(o.id);
                      }}
                      className="grid size-6 cursor-pointer place-items-center rounded-md"
                      style={{
                        background: isOpen ? pal.chip : "transparent",
                        color: isOpen ? pal.text : pal.sub,
                      }}
                    >
                      <Chevron open={isOpen} />
                    </button>
                  </span>
                  {compact ? (
                    <>
                      <span role="cell" className="min-w-0">
                        <span className="block truncate font-medium">
                          {o.customer}
                        </span>
                        <span
                          className="mt-0.5 flex items-center gap-2 font-mono text-[11.5px]"
                          style={{ color: pal.sub }}
                        >
                          {o.id}
                        </span>
                      </span>
                      <span
                        role="cell"
                        className="flex flex-col items-end gap-1"
                      >
                        <span className="font-semibold tabular-nums">
                          {money(totalOf(o))}
                        </span>
                        {badge}
                      </span>
                    </>
                  ) : (
                    <>
                      <span
                        role="cell"
                        className="font-mono text-[12px]"
                        style={{ color: pal.sub }}
                      >
                        {o.id}
                      </span>
                      <span
                        role="cell"
                        className="flex min-w-0 items-center gap-2.5"
                      >
                        <span
                          className="grid size-7 shrink-0 place-items-center rounded-full text-[10.5px] font-semibold"
                          style={{ background: pal.chip }}
                        >
                          {o.customer
                            .split(" ")
                            .map((w) => w[0])
                            .join("")
                            .slice(0, 2)}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate font-medium">
                            {o.customer}
                          </span>
                          <span
                            className="block truncate text-[11.5px]"
                            style={{ color: pal.sub }}
                          >
                            {o.email}
                          </span>
                        </span>
                      </span>
                      <span role="cell" style={{ color: pal.sub }}>
                        {o.date}
                      </span>
                      <span
                        role="cell"
                        className="text-right tabular-nums"
                        style={{ color: pal.sub }}
                      >
                        {items}
                      </span>
                      <span
                        role="cell"
                        className="text-right font-semibold tabular-nums"
                      >
                        {money(totalOf(o))}
                      </span>
                      <span role="cell" className="text-right">
                        {badge}
                      </span>
                    </>
                  )}
                </div>
                {/* Grid-rows 0fr → 1fr animates the panel to its natural height. */}
                <div
                  id={panelId}
                  role="region"
                  aria-label={`Order ${o.id} details`}
                  className="grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none"
                  style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
                  inert={!isOpen}
                >
                  {/* Same tint as the open row, so row and panel read as one block. */}
                  <div className="overflow-hidden transition-colors duration-300" style={{ background: isOpen ? pal.open : undefined }}>
                    <div
                      className={cn(
                        "mx-5 mt-1 mb-4 grid gap-5 rounded-xl p-4 sm:mx-6 sm:p-5",
                        compact ? "grid-cols-1" : "grid-cols-[1.4fr_1fr]",
                      )}
                      style={{
                        background: pal.panel,
                        border: `1px solid ${pal.border}`,
                        opacity: isOpen ? 1 : 0,
                        transform: isOpen ? "none" : "translateY(-6px)",
                        transition: "opacity 300ms, transform 300ms",
                      }}
                    >
                      <div>
                        <p
                          className="text-[11px] font-medium tracking-[0.04em] uppercase"
                          style={{ color: pal.faint }}
                        >
                          Items
                        </p>
                        <ul
                          className="mt-2 divide-y"
                          style={{ borderColor: pal.border }}
                        >
                          {o.lines.map((l) => (
                            <li
                              key={l.name + l.variant}
                              className="flex items-center justify-between gap-3 py-2 text-[12.5px]"
                              style={{ borderColor: pal.border }}
                            >
                              <span className="min-w-0">
                                <span className="block truncate font-medium">
                                  {l.name}
                                </span>
                                {l.variant && (
                                  <span
                                    className="block truncate text-[11.5px]"
                                    style={{ color: pal.sub }}
                                  >
                                    {l.variant}
                                  </span>
                                )}
                              </span>
                              <span
                                className="shrink-0 tabular-nums"
                                style={{ color: pal.sub }}
                              >
                                {l.qty} × {money(l.price)}
                              </span>
                              <span className="w-16 shrink-0 text-right font-medium tabular-nums">
                                {money(l.qty * l.price)}
                              </span>
                            </li>
                          ))}
                        </ul>
                        <div
                          className="mt-2 space-y-1 border-t pt-2 text-[12.5px] tabular-nums"
                          style={{ borderColor: pal.border }}
                        >
                          <div
                            className="flex justify-between"
                            style={{ color: pal.sub }}
                          >
                            <span>Shipping</span>
                            <span>
                              {o.shipping ? money(o.shipping) : "Free"}
                            </span>
                          </div>
                          <div className="flex justify-between font-semibold">
                            <span>Total</span>
                            <span>{money(totalOf(o))}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col gap-4">
                        <div>
                          <p
                            className="text-[11px] font-medium tracking-[0.04em] uppercase"
                            style={{ color: pal.faint }}
                          >
                            Progress
                          </p>
                          <ol className="mt-3 flex items-start">
                            {STEPS.map((s, k) => {
                              const done = k <= step && o.status !== "Refunded";
                              const refunded = o.status === "Refunded";
                              return (
                                <li
                                  key={s}
                                  className="relative flex flex-1 flex-col items-center text-center"
                                >
                                  {k > 0 && (
                                    <span
                                      className="absolute top-[7px] right-1/2 h-0.5 w-full"
                                      style={{
                                        background:
                                          done || (refunded && k <= step)
                                            ? pal.accent
                                            : pal.rail,
                                        opacity: refunded ? 0.4 : 1,
                                      }}
                                    />
                                  )}
                                  <span
                                    className="relative z-10 grid size-4 place-items-center rounded-full"
                                    style={{
                                      background:
                                        done || (refunded && k <= step)
                                          ? pal.accent
                                          : pal.panel,
                                      border: `2px solid ${done || (refunded && k <= step) ? pal.accent : pal.rail}`,
                                      opacity: refunded ? 0.4 : 1,
                                    }}
                                  />
                                  <span
                                    className="mt-1.5 text-[10.5px]"
                                    style={{
                                      color: k <= step ? pal.text : pal.faint,
                                    }}
                                  >
                                    {s}
                                  </span>
                                </li>
                              );
                            })}
                          </ol>
                        </div>
                        {o.address && (
                          <div>
                            <p
                              className="text-[11px] font-medium tracking-[0.04em] uppercase"
                              style={{ color: pal.faint }}
                            >
                              Ship to
                            </p>
                            <p className="mt-1 text-[12.5px] leading-relaxed">
                              {o.address}
                            </p>
                          </div>
                        )}
                        {o.note && (
                          <p
                            className="rounded-lg px-3 py-2 text-[12px] leading-relaxed"
                            style={{ background: pal.chip, color: pal.sub }}
                          >
                            {o.note}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
