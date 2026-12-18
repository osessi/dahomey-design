"use client";

/**
 * Invoice List Block, from ReactFrame (https://reactframe.com).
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

export type InvoiceStatus = "draft" | "open" | "paid" | "void";

export interface Invoice {
  id: string;
  number: string;
  customer: string;
  email?: string;
  /** YYYY-MM-DD */
  issued: string;
  /** YYYY-MM-DD */
  due: string;
  amount: number;
  status: InvoiceStatus;
  /** Line items, used for the PDF. */
  items?: { description: string; quantity: number; price: number }[];
}

export interface InvoiceListProps {
  title?: string;
  invoices?: Invoice[];
  currency?: string;
  /** Today as YYYY-MM-DD, for overdue days. Defaults to 2026-11-01. */
  today?: string;
  /** Your business, printed on the PDF. */
  seller?: string;
  /** Called when reminders are sent. Return a promise; the toast waits for it. */
  onRemind?: (ids: string[]) => void | Promise<void>;
  /** Called when invoices are marked as paid. */
  onMarkPaid?: (ids: string[]) => void | Promise<void>;
  /** Replace the built-in PDF with your own download. */
  onDownload?: (invoice: Invoice) => void;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 60%, transparent)", faint: "color-mix(in srgb, var(--foreground) 36%, transparent)", card: "var(--surface-1)", border: "color-mix(in srgb, var(--foreground) 9%, transparent)", row: "color-mix(in srgb, var(--foreground) 3%, transparent)", chip: "color-mix(in srgb, var(--foreground) 5%, transparent)", on: "var(--foreground)", onText: "var(--background)", paid: "var(--brand-3)", open: "var(--primary)", late: "var(--destructive)", draft: "color-mix(in srgb, var(--foreground) 50%, transparent)", warn: "var(--primary)", ring: "color-mix(in srgb, var(--foreground) 60%, transparent)" },
  light: { bg: "var(--background)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 60%, transparent)", faint: "color-mix(in srgb, var(--foreground) 40%, transparent)", card: "var(--surface-1)", border: "color-mix(in srgb, var(--foreground) 9%, transparent)", row: "color-mix(in srgb, var(--foreground) 2.5%, transparent)", chip: "color-mix(in srgb, var(--foreground) 4%, transparent)", on: "var(--foreground)", onText: "var(--background)", paid: "var(--brand-3)", open: "var(--primary)", late: "var(--destructive)", draft: "color-mix(in srgb, var(--foreground) 50%, transparent)", warn: "var(--primary)", ring: "color-mix(in srgb, var(--foreground) 50%, transparent)" },
};

/* Seats at 79 plus a support line, so the PDF lines add up to the amount exactly. */
function seatLines(amount: number) {
  const seats = Math.floor(amount / 79);
  const rest = amount - seats * 79;
  return [...(seats ? [{ description: "Team plan seats", quantity: seats, price: 79 }] : []), ...(rest ? [{ description: "Onboarding and support", quantity: 1, price: rest }] : [])];
}

const DEFAULT_INVOICES: Invoice[] = [
  ["Halcyon", "2026-10-28", "2026-11-27", 8640, "open"],
  ["Atlantique", "2026-10-15", "2026-10-29", 3160, "open"],
  ["Kestrel", "2026-09-20", "2026-10-04", 12480, "open"],
  ["Parallel Studio", "2026-08-10", "2026-08-24", 2280, "open"],
  ["Lumen", "2026-10-22", "2026-11-21", 2528, "paid"],
  ["Brightline", "2026-10-01", "2026-10-31", 18240, "paid"],
  ["Fieldnote", "2026-10-30", "2026-11-29", 432, "draft"],
  ["Oakline", "2026-10-05", "2026-10-19", 1740, "paid"],
  ["Copperleaf", "2026-10-10", "2026-10-24", 696, "open"],
  ["Tessellate", "2026-09-12", "2026-10-12", 1422, "paid"],
  ["Morrow Labs", "2026-10-31", "2026-11-30", 5400, "draft"],
  ["Harbor Health", "2026-07-15", "2026-08-14", 24600, "void"],
].map(([customer, issued, due, amount, status], i) => ({
  id: `inv-${i + 1}`,
  number: `NX-${2026}-${String(318 + i).padStart(4, "0")}`,
  customer: customer as string,
  email: `billing@${(customer as string).toLowerCase().replace(/[^a-z]/g, "")}.com`,
  issued: issued as string,
  due: due as string,
  amount: amount as number,
  status: status as InvoiceStatus,
  items: seatLines(amount as number),
}));

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const short = (d: string) => `${Number(d.slice(8, 10))} ${MONTHS[Number(d.slice(5, 7)) - 1]}`;
const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);

/* A tiny one-page PDF so Download works without a library. ASCII text only. */
function invoicePdf(inv: Invoice, seller: string, currency: string) {
  const cur = currency === "$" ? "USD " : currency === "€" ? "EUR " : currency === "£" ? "GBP " : `${currency} `;
  const esc = (s: string) => s.replace(/[^\x20-\x7E]/g, "-").replace(/([()\\])/g, "\\$1");
  const lines: [number, number, number, string][] = [
    [56, 780, 22, seller],
    [56, 750, 11, `Invoice ${inv.number}`],
    [56, 734, 11, `Issued ${inv.issued}   Due ${inv.due}`],
    [56, 700, 11, "Bill to"],
    [56, 684, 13, inv.customer],
    ...(inv.email ? [[56, 668, 11, inv.email] as [number, number, number, string]] : []),
    [56, 620, 11, "Description"],
    [360, 620, 11, "Qty"],
    [420, 620, 11, "Price"],
    [490, 620, 11, "Amount"],
  ];
  let y = 596;
  for (const it of inv.items ?? [{ description: "Services", quantity: 1, price: inv.amount }]) {
    lines.push([56, y, 11, it.description], [360, y, 11, String(it.quantity)], [420, y, 11, it.price.toFixed(2)], [490, y, 11, (it.quantity * it.price).toFixed(2)]);
    y -= 18;
  }
  lines.push([360, y - 20, 13, "Total"], [440, y - 20, 13, `${cur}${inv.amount.toFixed(2)}`], [56, 80, 9, inv.status === "paid" ? "Paid in full. Thank you." : "Please pay by bank transfer before the due date."]);
  const content = `0.85 g 56 ${y - 6} 484 0.6 re f 0 g\n` + lines.map(([x, yy, size, t]) => `BT /F1 ${size} Tf ${x} ${yy} Td (${esc(t)}) Tj ET`).join("\n");
  const objs = ["<< /Type /Catalog /Pages 2 0 R >>", "<< /Type /Pages /Kids [3 0 R] /Count 1 >>", "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>", `<< /Length ${content.length} >>\nstream\n${content}\nendstream`, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"];
  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [];
  objs.forEach((o, i) => {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${o}\nendobj\n`;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("")}trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new Blob([pdf], { type: "application/pdf" });
}

type Tab = "all" | "draft" | "outstanding" | "overdue" | "paid";

export function InvoiceList({ title = "Invoices", invoices, currency = "$", today = "2026-11-01", seller = "Atlantique GmbH", onRemind, onMarkPaid, onDownload, theme: themeProp, className }: InvoiceListProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [list, setList] = React.useState<Invoice[]>(() => invoices ?? DEFAULT_INVOICES);
  const [tab, setTab] = React.useState<Tab>("all");
  const [sel, setSel] = React.useState<string[]>([]);
  const [toast, setToast] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  React.useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const late = (i: Invoice) => (i.status === "open" ? Math.max(0, daysBetween(i.due, today)) : 0);
  const isOverdue = (i: Invoice) => i.status === "open" && late(i) > 0;
  const match: Record<Tab, (i: Invoice) => boolean> = {
    all: (i) => i.status !== "void",
    draft: (i) => i.status === "draft",
    outstanding: (i) => i.status === "open",
    overdue: isOverdue,
    paid: (i) => i.status === "paid",
  };
  const sum = (f: (i: Invoice) => boolean) => list.filter(f).reduce((s, i) => s + i.amount, 0);
  const rows = list.filter(match[tab]).sort((a, b) => b.issued.localeCompare(a.issued));
  const money = (n: number) => `${currency}${n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;

  const open = list.filter((i) => i.status === "open");
  const buckets = [
    { label: "Not due", f: (i: Invoice) => late(i) === 0, color: p.open },
    { label: "1–30 days", f: (i: Invoice) => late(i) >= 1 && late(i) <= 30, color: p.warn },
    { label: "31–60 days", f: (i: Invoice) => late(i) > 30 && late(i) <= 60, color: "var(--primary)" },
    { label: "60+ days", f: (i: Invoice) => late(i) > 60, color: p.late },
  ].map((b) => ({ ...b, total: open.filter(b.f).reduce((s, i) => s + i.amount, 0) }));
  const openTotal = buckets.reduce((s, b) => s + b.total, 0) || 1;

  const visibleIds = rows.map((r) => r.id);
  const allOn = visibleIds.length > 0 && visibleIds.every((id) => sel.includes(id));
  const someOn = visibleIds.some((id) => sel.includes(id));
  const chosen = list.filter((i) => sel.includes(i.id));
  const remindable = chosen.filter((i) => i.status === "open");
  const payable = chosen.filter((i) => i.status === "open" || i.status === "draft");

  const say = (t: string) => {
    setToast(t);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 2600);
  };
  const remind = async (ids: string[]) => {
    setBusy(true);
    await onRemind?.(ids);
    setBusy(false);
    setSel([]);
    say(`Reminder sent to ${ids.length} ${ids.length === 1 ? "customer" : "customers"}`);
  };
  const markPaid = async (ids: string[]) => {
    setBusy(true);
    await onMarkPaid?.(ids);
    setBusy(false);
    setList((l) => l.map((i) => (ids.includes(i.id) ? { ...i, status: "paid" } : i)));
    setSel([]);
    say(`${ids.length} ${ids.length === 1 ? "invoice" : "invoices"} marked as paid`);
  };
  const download = (inv: Invoice) => {
    if (onDownload) return onDownload(inv);
    const url = URL.createObjectURL(invoicePdf(inv, seller, currency));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${inv.number}.pdf`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const ring = { ["--tw-ring-color" as string]: p.ring, ["--tw-ring-offset-color" as string]: p.card } as React.CSSProperties;
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
  const tabs: { id: Tab; label: string; total: number; n: number }[] = (["all", "draft", "outstanding", "overdue", "paid"] as Tab[]).map((id) => ({ id, label: id === "all" ? "All" : id === "outstanding" ? "Outstanding" : id[0].toUpperCase() + id.slice(1), total: sum(match[id]), n: list.filter(match[id]).length }));
  const pill = (i: Invoice) => {
    if (isOverdue(i)) return { text: `Overdue ${late(i)}d`, color: p.late };
    if (i.status === "open") return { text: daysBetween(today, i.due) === 0 ? "Due today" : `Due in ${daysBetween(today, i.due)}d`, color: p.open };
    if (i.status === "paid") return { text: "Paid", color: p.paid };
    if (i.status === "void") return { text: "Void", color: p.draft };
    return { text: "Draft", color: p.draft };
  };
  const box = (on: boolean, mixed = false) => (
    <span className="flex h-4 w-4 items-center justify-center rounded-[5px] border" style={{ borderColor: on || mixed ? p.on : p.faint, background: on || mixed ? p.on : "transparent", color: p.onText }} aria-hidden="true">
      {on ? (
        <svg width="10" height="10" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="m3 8.5 3 3 7-7" />
        </svg>
      ) : mixed ? (
        <span className="h-0.5 w-2 rounded" style={{ background: p.onText }} />
      ) : null}
    </span>
  );

  return (
    <section className={cn("@container w-full", className)} style={{ background: p.bg, color: p.text }}>
      <div className="relative mx-auto max-w-6xl px-4 py-10 @[640px]:px-6 @[640px]:py-14">
        <div className="overflow-hidden rounded-xl border" style={{ background: p.card, borderColor: p.border }}>
          <div className="flex items-center justify-between gap-3 border-b p-5" style={{ borderColor: p.border }}>
            <h2 className="m-0 text-[20px] font-semibold tracking-[-0.02em]">{title}</h2>
            <span className="text-[13px] tabular-nums" style={{ color: p.faint }}>
              {money(sum((i) => i.status === "open"))} outstanding
            </span>
          </div>

          {/* Status tabs with totals */}
          <div role="tablist" aria-label="Invoice status" className="grid grid-cols-2 border-b @[560px]:grid-cols-5" style={{ borderColor: p.border }}>
            {tabs.map((t, i) => {
              const on = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  aria-controls={`${uid}-panel`}
                  onClick={() => {
                    setTab(t.id);
                    setSel([]);
                  }}
                  className={cn("relative cursor-pointer border-0 bg-transparent p-4 text-left", focus, "focus-visible:ring-inset", i % 2 === 0 && i < 4 && "border-r @[560px]:border-r-0", i < 4 && "@[560px]:border-r", i === 4 && "col-span-2 @[560px]:col-span-1")}
                  style={{ borderColor: p.border, color: p.text, ...ring }}
                >
                  <span className="flex items-center gap-1.5 text-[12.5px]" style={{ color: on ? p.text : p.muted }}>
                    {t.id === "overdue" && t.n > 0 && <span className="h-1.5 w-1.5 rounded-full" style={{ background: p.late }} aria-hidden="true" />}
                    {t.label} <span className="tabular-nums" style={{ color: p.faint }}>{t.n}</span>
                  </span>
                  <span className="mt-1 block text-[18px] font-semibold tracking-[-0.01em] tabular-nums" style={{ color: on ? p.text : p.muted }}>
                    {money(t.total)}
                  </span>
                  {on && <motion.span layoutId={`${uid}-tab`} className="absolute inset-x-0 bottom-0 h-[2px]" style={{ background: p.on }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 34 }} />}
                </button>
              );
            })}
          </div>

          {/* Aging */}
          <div className="border-b px-5 py-4" style={{ borderColor: p.border }}>
            <p className="m-0 mb-2 text-[12.5px]" style={{ color: p.faint }}>
              Outstanding by age
            </p>
            <div className="flex h-2.5 gap-0.5 overflow-hidden rounded-full" role="img" aria-label={buckets.map((b) => `${b.label} ${money(b.total)}`).join(", ")}>
              {buckets.map((b) =>
                b.total ? <motion.span key={b.label} className="h-full first:rounded-l-full last:rounded-r-full" style={{ background: b.color }} initial={false} animate={{ width: `${(b.total / openTotal) * 100}%` }} transition={{ duration: reduce ? 0 : 0.5 }} /> : null,
              )}
            </div>
            <ul className="m-0 mt-3 flex list-none flex-wrap gap-x-5 gap-y-1.5 p-0 text-[12.5px]">
              {buckets.map((b) => (
                <li key={b.label} className="flex items-center gap-1.5" style={{ color: p.muted }}>
                  <span className="h-2 w-2 rounded-full" style={{ background: b.color }} aria-hidden="true" />
                  {b.label} <span className="tabular-nums" style={{ color: p.text }}>{money(b.total)}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Bulk bar */}
          <AnimatePresence initial={false}>
            {sel.length > 0 && (
              <motion.div initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={reduce ? undefined : { height: 0, opacity: 0 }} className="overflow-hidden border-b" style={{ borderColor: p.border, background: p.row }}>
                <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-2.5">
                  <span className="text-[13px] tabular-nums" aria-live="polite">
                    {sel.length} selected · {money(chosen.reduce((s, i) => s + i.amount, 0))}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    <button type="button" disabled={!remindable.length || busy} onClick={() => remind(remindable.map((i) => i.id))} className={cn("h-8 cursor-pointer rounded-lg border px-3 text-[13px] disabled:cursor-not-allowed disabled:opacity-40", focus)} style={{ borderColor: p.border, background: "transparent", color: p.text, ...ring }}>
                      Send reminder{remindable.length ? ` (${remindable.length})` : ""}
                    </button>
                    <button type="button" disabled={!payable.length || busy} onClick={() => markPaid(payable.map((i) => i.id))} className={cn("h-8 cursor-pointer rounded-lg border-0 px-3 text-[13px] font-medium disabled:cursor-not-allowed disabled:opacity-40", focus)} style={{ background: p.on, color: p.onText, ...ring }}>
                      Mark as paid{payable.length ? ` (${payable.length})` : ""}
                    </button>
                    <button type="button" onClick={() => setSel([])} className={cn("h-8 cursor-pointer rounded-lg border-0 bg-transparent px-2 text-[13px]", focus)} style={{ color: p.muted, ...ring }}>
                      Clear
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Table */}
          <div id={`${uid}-panel`} role="tabpanel" className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-[14px]">
              <caption className="sr-only">{tabs.find((t) => t.id === tab)?.label} invoices</caption>
              <thead>
                <tr className="text-[12px]" style={{ color: p.faint, background: p.row }}>
                  <th scope="col" className="w-10 py-2.5 pl-5">
                    <label className="flex cursor-pointer items-center">
                      <input type="checkbox" checked={allOn} onChange={() => setSel(allOn ? sel.filter((id) => !visibleIds.includes(id)) : Array.from(new Set([...sel, ...visibleIds])))} className="peer sr-only" aria-label="Select all shown invoices" />
                      <span className="rounded-[5px] peer-focus-visible:ring-2" style={ring}>
                        {box(allOn, !allOn && someOn)}
                      </span>
                    </label>
                  </th>
                  {["Customer", "Invoice", "Issued", "Status", "Amount", ""].map((h, i) => (
                    <th key={i} scope="col" className={cn("px-3 py-2.5 font-medium whitespace-nowrap", i === 4 && "text-right", i === 5 && "w-20 @[640px]:w-24", (i === 1 || i === 2 || i === 3) && "hidden @[640px]:table-cell")}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <AnimatePresence initial={false}>
                  {rows.map((inv) => {
                    const on = sel.includes(inv.id);
                    const st = pill(inv);
                    return (
                      <motion.tr key={inv.id} layout={!reduce} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={reduce ? undefined : { opacity: 0 }} className="border-t" style={{ borderColor: p.border, background: on ? p.row : "transparent" }}>
                        <td className="py-3 pl-5">
                          <label className="flex cursor-pointer items-center">
                            <input type="checkbox" checked={on} onChange={() => setSel((v) => (on ? v.filter((x) => x !== inv.id) : [...v, inv.id]))} className="peer sr-only" aria-label={`Select ${inv.number}, ${inv.customer}`} />
                            <span className="rounded-[5px] peer-focus-visible:ring-2" style={ring}>
                              {box(on)}
                            </span>
                          </label>
                        </td>
                        <td className="px-3 py-3">
                          <span className="block font-medium">{inv.customer}</span>
                          <span className="hidden truncate text-[12px] @[640px]:block" style={{ color: p.faint }}>
                            {inv.email}
                          </span>
                          <span className="block text-[12px] tabular-nums @[640px]:hidden" style={{ color: p.faint }}>
                            {inv.number.slice(-4)} · due {short(inv.due)}
                          </span>
                          <span className="mt-1.5 inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11.5px] font-medium @[640px]:hidden" style={{ background: p.chip, color: st.color }}>
                            <span className="h-1.5 w-1.5 rounded-full" style={{ background: st.color }} aria-hidden="true" />
                            {st.text}
                          </span>
                        </td>
                        <td className="hidden px-3 py-3 font-mono text-[12.5px] whitespace-nowrap @[640px]:table-cell" style={{ color: p.muted }}>
                          {inv.number}
                        </td>
                        <td className="hidden px-3 py-3 whitespace-nowrap tabular-nums @[640px]:table-cell" style={{ color: p.muted }}>
                          {short(inv.issued)}
                          <span className="block text-[12px]" style={{ color: p.faint }}>
                            due {short(inv.due)}
                          </span>
                        </td>
                        <td className="hidden px-3 py-3 whitespace-nowrap @[640px]:table-cell">
                          <span className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[12px] font-medium" style={{ background: p.chip, color: st.color }}>
                            <span className="h-1.5 w-1.5 rounded-full" style={{ background: st.color }} aria-hidden="true" />
                            {st.text}
                          </span>
                        </td>
                        <td className="px-2 py-3 text-right font-medium whitespace-nowrap tabular-nums @[640px]:px-3" style={{ textDecoration: inv.status === "void" ? "line-through" : undefined }}>
                          {money(inv.amount)}
                        </td>
                        <td className="py-3 pr-3 pl-1 @[640px]:pr-4 @[640px]:pl-3">
                          <span className="flex justify-end gap-0.5 @[640px]:gap-1">
                            {isOverdue(inv) && (
                              <button type="button" disabled={busy} onClick={() => remind([inv.id])} aria-label={`Send a reminder for ${inv.number}`} title="Send reminder" className={cn("flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent", focus)} style={{ color: p.late, ...ring }}>
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                  <path d="M6 9a6 6 0 1 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9Z" />
                                  <path d="M10 20a2 2 0 0 0 4 0" />
                                </svg>
                              </button>
                            )}
                            <button type="button" onClick={() => download(inv)} aria-label={`Download ${inv.number} as PDF`} title="Download PDF" className={cn("flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent", focus)} style={{ color: p.muted, ...ring }}>
                              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14" />
                              </svg>
                            </button>
                          </span>
                        </td>
                      </motion.tr>
                    );
                  })}
                </AnimatePresence>
              </tbody>
            </table>
            {rows.length === 0 && (
              <p className="m-0 px-5 py-12 text-center text-[14px]" style={{ color: p.muted }}>
                No {tab === "all" ? "" : tabs.find((t) => t.id === tab)?.label.toLowerCase()} invoices. Nice.
              </p>
            )}
          </div>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center px-4" aria-live="polite">
          <AnimatePresence>
            {toast && (
              <motion.div key={toast} initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: 6 }} className="flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-medium " style={{ background: p.on, color: p.onText }}>
                <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m3 8.5 3 3 7-7" />
                </svg>
                {toast}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

export default InvoiceList;
