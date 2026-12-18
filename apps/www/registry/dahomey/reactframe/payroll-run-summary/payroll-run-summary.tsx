"use client";

/**
 * Payroll Run Summary, from ReactFrame (https://reactframe.com).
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

interface Employee {
  name: string;
  role: string;
  gross: number;
  note?: string;
}
interface Department {
  id: string;
  name: string;
  employees: Employee[];
}
interface Issue {
  id: string;
  level: "warn" | "error";
  title: string;
  detail: string;
  action: string;
}

export interface PayrollRunSummaryProps {
  period?: string;
  payDate?: string;
  daysUntilPay?: number;
  departments?: Department[];
  lastRunGross?: number;
  taxRate?: number;
  deductionRate?: number;
  issues?: Issue[];
  currency?: string;
  /** Return a Promise; the run shows Processing until it resolves. */
  onApprove?: () => void | Promise<void>;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 62%, transparent)", faint: "color-mix(in srgb, var(--foreground) 36%, transparent)", card: "var(--surface-1)", well: "color-mix(in srgb, var(--foreground) 3.5%, transparent)", hover: "color-mix(in srgb, var(--foreground) 3%, transparent)", border: "color-mix(in srgb, var(--foreground) 8%, transparent)", track: "color-mix(in srgb, var(--foreground) 8%, transparent)", on: "var(--foreground)", onText: "var(--background)", green: "var(--brand-3)", amber: "var(--primary)", red: "var(--destructive)", net: "var(--brand-3)", tax: "var(--primary)", ded: "var(--brand-2)", ring: "color-mix(in srgb, var(--foreground) 60%, transparent)" },
  light: { bg: "var(--background)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 62%, transparent)", faint: "color-mix(in srgb, var(--foreground) 40%, transparent)", card: "var(--surface-1)", well: "color-mix(in srgb, var(--foreground) 3%, transparent)", hover: "color-mix(in srgb, var(--foreground) 2.5%, transparent)", border: "color-mix(in srgb, var(--foreground) 9%, transparent)", track: "color-mix(in srgb, var(--foreground) 8%, transparent)", on: "var(--foreground)", onText: "var(--background)", green: "var(--brand-3)", amber: "var(--primary)", red: "var(--destructive)", net: "var(--brand-3)", tax: "var(--primary)", ded: "var(--brand-2)", ring: "color-mix(in srgb, var(--foreground) 50%, transparent)" },
};
const E = (name: string, role: string, gross: number, note?: string): Employee => ({ name, role, gross, note });
const DEPARTMENTS: Department[] = [
  { id: "eng", name: "Engineering", employees: [E("Ezin Tchibozo", "VP Engineering", 14200), E("Inès Tchibozo", "Engineering Lead", 11800), E("Yao Tchibozo", "Solutions Architect", 10400), E("Gisèle Codjia", "Backend Engineer", 8600), E("Henri Adjaho", "Frontend Engineer", 4100, "On leave · 50%"), E("Serge Adjaho", "Data Scientist", 9200)] },
  { id: "design", name: "Design", employees: [E("Ibrahim Padonou", "Head of Design", 10900), E("Prisca Padonou", "Brand Designer", 7300), E("Pascal Hounsa", "Product Designer", 2400, "New hire · prorated 4 days")] },
  { id: "sales", name: "Sales", employees: [E("Edwige Fanou", "Sales Director", 11200, "Incl. Q3 commission €2,400"), E("Brice Hountondji", "Account Executive", 6800), E("Irène Fanou", "Account Executive", 6500)] },
  { id: "ops", name: "Operations", employees: [E("Bintou Codjia", "Finance Manager", 9100), E("Romaric Bello", "Ops Manager", 7600), E("Armel Hountondji", "Legal Counsel", 9800), E("Lydie Akpo", "Office Manager", 4900)] },
  { id: "people", name: "People & Support", employees: [E("Marius Padonou", "Head of People", 9600), E("Félicien Akpo", "CS Lead", 7400), E("Clarisse Houngbo", "Recruiter", 5900), E("Paulette Bello", "Support Engineer", 1600, "New hire · prorated 3 days")] },
];
const ISSUES: Issue[] = [
  { id: "bank", level: "error", title: "Missing bank details", detail: "Paulette Bello has no IBAN on file", action: "Request details" },
  { id: "tax", level: "warn", title: "Tax class not confirmed", detail: "Pascal Hounsa started Oct 28", action: "Mark as confirmed" },
];
const STEPS = ["Draft", "Review", "Approved", "Scheduled"];

function Money({ value, currency, reduce }: { value: number; currency: string; reduce: boolean }) {
  const mv = useMotionValue(reduce ? value : 0);
  const text = useTransform(mv, (v) => `${currency}${Math.round(v).toLocaleString("en-US")}`);
  React.useEffect(() => {
    if (reduce) {
      mv.set(value);
      return;
    }
    const c = animate(mv, value, { duration: 0.9, ease: [0.22, 1, 0.36, 1] });
    return () => c.stop();
  }, [value, reduce, mv]);
  return <motion.span>{text}</motion.span>;
}

export function PayrollRunSummary({ period = "November 2026", payDate = "Nov 27", daysUntilPay = 4, departments = DEPARTMENTS, lastRunGross = 153000, taxRate = 0.24, deductionRate = 0.09, issues: initialIssues = ISSUES, currency = "€", onApprove, theme: themeProp, className }: PayrollRunSummaryProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const [open, setOpen] = React.useState<string | null>("design");
  const [issues, setIssues] = React.useState(initialIssues);
  const [fixing, setFixing] = React.useState<string | null>(null);
  const [step, setStep] = React.useState(1);
  const [confirm, setConfirm] = React.useState(false);
  const [progress, setProgress] = React.useState<number | null>(null);
  const timers = React.useRef<ReturnType<typeof setTimeout>[]>([]);
  const focusOnce = React.useCallback((el: HTMLButtonElement | null) => el?.focus({ preventScroll: true }), []);

  React.useEffect(() => {
    const list = timers.current;
    return () => list.forEach(clearTimeout);
  }, []);

  const fmt = (n: number) => `${currency}${Math.round(n).toLocaleString("en-US")}`;
  const headcount = departments.reduce((a, d) => a + d.employees.length, 0);
  const gross = departments.reduce((a, d) => a + d.employees.reduce((b, e) => b + e.gross, 0), 0);
  const tax = gross * taxRate;
  const ded = gross * deductionRate;
  const net = gross - tax - ded;
  const delta = (gross - lastRunGross) / lastRunGross;
  const maxDept = Math.max(...departments.map((d) => d.employees.reduce((b, e) => b + e.gross, 0)));
  const blocking = issues.some((i) => i.level === "error");

  const fix = (id: string) => {
    setFixing(id);
    timers.current.push(
      setTimeout(
        () => {
          setIssues((l) => l.filter((i) => i.id !== id));
          setFixing(null);
        },
        reduce ? 0 : 700,
      ),
    );
  };
  const approve = async () => {
    setConfirm(false);
    setStep(2);
    setProgress(0);
    const n = reduce ? 1 : 12;
    const run = onApprove ? Promise.resolve(onApprove()) : Promise.resolve();
    for (let i = 1; i <= n; i++) timers.current.push(setTimeout(() => setProgress(i / n), i * 110));
    await Promise.all([run, new Promise((r) => timers.current.push(setTimeout(r, n * 110 + 150)))]);
    setProgress(null);
    setStep(3);
  };

  const ring = { ["--tw-ring-color" as string]: p.ring, ["--tw-ring-offset-color" as string]: p.card } as React.CSSProperties;
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
  const split = [
    { k: "Net pay", v: net, c: p.net },
    { k: "Taxes", v: tax, c: p.tax },
    { k: "Deductions", v: ded, c: p.ded },
  ];

  return (
    <section className={cn("@container w-full", className)} style={{ background: p.bg, color: p.text }}>
      <div className="mx-auto max-w-5xl px-4 py-10 @[640px]:px-6">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="m-0 text-[12px] font-medium tracking-[0.06em] uppercase" style={{ color: p.faint }}>
              Payroll run
            </p>
            <h2 className="m-0 mt-1 text-[22px] font-semibold tracking-[-0.01em]">{period}</h2>
            <p className="m-0 mt-1 text-[13px]" style={{ color: p.muted }}>
              {headcount} employees · pays {payDate}
              {step < 3 && <span style={{ color: daysUntilPay <= 3 ? p.amber : p.muted }}> · approve within {daysUntilPay} days</span>}
            </p>
          </div>
          <ol className="m-0 flex list-none items-center gap-1 p-0" aria-label="Run status">
            {STEPS.map((s, i) => (
              <li key={s} className="flex items-center gap-1" aria-current={i === step ? "step" : undefined}>
                <span className="flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-medium transition-colors" style={{ background: i < step ? `color-mix(in srgb, ${p.green} 10.2%, transparent)` : i === step ? p.on : p.well, color: i < step ? p.green : i === step ? p.onText : p.faint }}>
                  {i < step ? "✓" : null}
                  {s}
                </span>
                {i < STEPS.length - 1 && <span className="h-px w-3" style={{ background: i < step ? p.green : p.border }} />}
              </li>
            ))}
          </ol>
        </div>

        {/* Totals */}
        <div className="mt-5 rounded-xl border p-5" style={{ background: p.card, borderColor: p.border }}>
          <div className="grid grid-cols-2 gap-4 @[640px]:grid-cols-4">
            <div>
              <p className="m-0 text-[12px]" style={{ color: p.muted }}>
                Gross pay
              </p>
              <p className="m-0 mt-1 text-[24px] font-semibold tracking-[-0.02em] tabular-nums">
                <Money value={gross} currency={currency} reduce={reduce} />
              </p>
              <p className="m-0 mt-0.5 text-[12px] tabular-nums" style={{ color: delta >= 0 ? p.amber : p.green }}>
                {delta >= 0 ? "▲" : "▼"} {(Math.abs(delta) * 100).toFixed(1)}% vs October
              </p>
            </div>
            {split.map((s) => (
              <div key={s.k}>
                <p className="m-0 flex items-center gap-1.5 text-[12px]" style={{ color: p.muted }}>
                  <span className="h-2 w-2 rounded-sm" style={{ background: s.c }} />
                  {s.k}
                </p>
                <p className="m-0 mt-1 text-[20px] font-semibold tracking-[-0.02em] tabular-nums">
                  <Money value={s.v} currency={currency} reduce={reduce} />
                </p>
                <p className="m-0 mt-0.5 text-[12px] tabular-nums" style={{ color: p.faint }}>
                  {Math.round((s.v / gross) * 100)}% of gross
                </p>
              </div>
            ))}
          </div>
          <div className="mt-4 flex h-2.5 gap-0.5 overflow-hidden rounded-full" role="img" aria-label={`Net ${fmt(net)}, taxes ${fmt(tax)}, deductions ${fmt(ded)}`}>
            {split.map((s, i) => (
              <motion.span key={s.k} className="h-full first:rounded-l-full last:rounded-r-full" style={{ background: s.c }} initial={reduce ? false : { width: 0 }} animate={{ width: `${(s.v / gross) * 100}%` }} transition={{ duration: 0.8, delay: reduce ? 0 : 0.2 + i * 0.1, ease: [0.22, 1, 0.36, 1] }} />
            ))}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 @[800px]:grid-cols-[minmax(0,1fr)_320px]">
          {/* Departments */}
          <div className="rounded-xl border" style={{ background: p.card, borderColor: p.border }}>
            <div className="flex items-baseline justify-between px-5 pt-4 pb-2">
              <h3 className="m-0 text-[14px] font-semibold">By department</h3>
              <span className="text-[12px]" style={{ color: p.faint }}>
                Gross
              </span>
            </div>
            <ul className="m-0 list-none p-0 pb-2">
              {departments.map((d) => {
                const total = d.employees.reduce((b, e) => b + e.gross, 0);
                const isOpen = open === d.id;
                return (
                  <li key={d.id} className="border-t first:border-t-0" style={{ borderColor: p.border }}>
                    <button type="button" onClick={() => setOpen(isOpen ? null : d.id)} aria-expanded={isOpen} className={cn("grid w-full cursor-pointer grid-cols-[16px_minmax(0,1fr)_auto] items-center gap-3 border-0 bg-transparent px-5 py-3 text-left", focus)} style={{ color: p.text, ...ring }}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" className="transition-transform" style={{ color: p.faint, transform: isOpen ? "rotate(90deg)" : undefined }} aria-hidden="true">
                        <path d="m9 6 6 6-6 6" />
                      </svg>
                      <span className="min-w-0">
                        <span className="flex items-baseline gap-2 text-[13.5px] font-medium">
                          {d.name}
                          <span className="text-[12px] font-normal" style={{ color: p.faint }}>
                            {d.employees.length}
                          </span>
                        </span>
                        <span className="mt-1.5 block h-1 overflow-hidden rounded-full" style={{ background: p.track }}>
                          <motion.span className="block h-full rounded-full" style={{ background: p.muted }} initial={reduce ? false : { width: 0 }} animate={{ width: `${(total / maxDept) * 100}%` }} transition={{ duration: 0.7, delay: reduce ? 0 : 0.3 }} />
                        </span>
                      </span>
                      <span className="text-[13px] font-medium tabular-nums">{fmt(total)}</span>
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.ul key="emps" initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={reduce ? undefined : { height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="m-0 list-none overflow-hidden p-0">
                          {d.employees.map((e) => (
                            <li key={e.name} className="flex items-center gap-3 py-2 pr-5 pl-12 text-[12.5px]">
                              <span className="min-w-0 flex-1">
                                <span className="block truncate">{e.name}</span>
                                <span className="block truncate text-[11.5px]" style={{ color: e.note ? p.amber : p.faint }}>
                                  {e.note ?? e.role}
                                </span>
                              </span>
                              <span className="tabular-nums" style={{ color: p.muted }}>
                                {fmt(e.gross)}
                              </span>
                            </li>
                          ))}
                        </motion.ul>
                      )}
                    </AnimatePresence>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Checks + approve */}
          <div className="flex flex-col gap-4">
            <div className="rounded-xl border p-4" style={{ background: p.card, borderColor: p.border }}>
              <div className="flex items-center justify-between">
                <h3 className="m-0 text-[14px] font-semibold">Pre-run checks</h3>
                <span className="text-[12px] tabular-nums" style={{ color: issues.length ? p.amber : p.green }} aria-live="polite">
                  {issues.length ? `${issues.length} to review` : "✓ All clear"}
                </span>
              </div>
              <ul className="m-0 mt-3 flex list-none flex-col gap-2 p-0">
                <AnimatePresence initial={false}>
                  {issues.map((i) => (
                    <motion.li key={i.id} layout={!reduce} exit={reduce ? undefined : { opacity: 0, x: 24, height: 0, marginTop: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden rounded-xl border p-3" style={{ borderColor: `color-mix(in srgb, ${i.level === "error" ? p.red : p.amber} 26.7%, transparent)`, background: `color-mix(in srgb, ${i.level === "error" ? p.red : p.amber} 5.1%, transparent)` }}>
                      <p className="m-0 flex items-center gap-1.5 text-[13px] font-medium" style={{ color: i.level === "error" ? p.red : p.amber }}>
                        {i.level === "error" ? "●" : "▲"} {i.title}
                      </p>
                      <p className="m-0 mt-0.5 text-[12px]" style={{ color: p.muted }}>
                        {i.detail}
                      </p>
                      <button type="button" onClick={() => fix(i.id)} disabled={fixing === i.id} className={cn("mt-2 flex h-7 cursor-pointer items-center gap-1.5 rounded-md border bg-transparent px-2.5 text-[12px] font-medium disabled:opacity-60", focus)} style={{ borderColor: p.border, color: p.text, ...ring }}>
                        {fixing === i.id && <motion.span className="h-3 w-3 rounded-full border-2 border-current border-t-transparent" animate={reduce ? undefined : { rotate: 360 }} transition={{ repeat: Infinity, duration: 0.7, ease: "linear" }} aria-hidden="true" />}
                        {i.action}
                      </button>
                    </motion.li>
                  ))}
                </AnimatePresence>
                {issues.length === 0 && (
                  <motion.li initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} className="rounded-xl p-3 text-[12.5px]" style={{ background: `color-mix(in srgb, ${p.green} 5.9%, transparent)`, color: p.green }}>
                    Bank details, tax classes and new hires are all set.
                  </motion.li>
                )}
              </ul>
            </div>

            <div className="rounded-xl border p-4" style={{ background: p.card, borderColor: p.border }}>
              <AnimatePresence mode="popLayout" initial={false}>
                {step === 3 ? (
                  <motion.div key="paid" role="status" initial={reduce ? false : { opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
                    <motion.span initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 400, damping: 16 }} className="mx-auto grid h-11 w-11 place-items-center rounded-full text-[18px]" style={{ background: p.green, color: "var(--foreground)" }} aria-hidden="true">
                      ✓
                    </motion.span>
                    <p className="m-0 mt-3 text-[15px] font-semibold">Payroll scheduled</p>
                    <p className="m-0 mt-1 text-[12.5px]" style={{ color: p.muted }}>
                      {fmt(net)} goes out to {headcount} people on {payDate}. Payslips are emailed the same morning.
                    </p>
                  </motion.div>
                ) : progress !== null ? (
                  <motion.div key="prog" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} aria-live="polite">
                    <p className="m-0 flex justify-between text-[13px] font-medium">
                      Processing payments
                      <span className="tabular-nums" style={{ color: p.muted }}>
                        {Math.round(progress * headcount)} / {headcount}
                      </span>
                    </p>
                    <div className="mt-3 h-2 overflow-hidden rounded-full" style={{ background: p.track }}>
                      <motion.div className="h-full rounded-full" style={{ background: p.green }} animate={{ width: `${progress * 100}%` }} transition={{ duration: 0.12 }} />
                    </div>
                  </motion.div>
                ) : (
                  <motion.div key="approve" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }}>
                    <div className="flex items-baseline justify-between text-[13px]">
                      <span style={{ color: p.muted }}>Total to fund</span>
                      <span className="text-[16px] font-semibold tabular-nums">{fmt(gross + gross * 0.21)}</span>
                    </div>
                    <p className="m-0 mt-0.5 text-[11.5px]" style={{ color: p.faint }}>
                      Gross pay plus {fmt(gross * 0.21)} employer contributions
                    </p>
                    {confirm ? (
                      <div className="mt-3 flex gap-2" role="alertdialog" aria-label="Approve payroll?">
                        <button type="button" onClick={() => setConfirm(false)} className={cn("h-9 flex-1 cursor-pointer rounded-lg border bg-transparent text-[13px] font-medium", focus)} style={{ borderColor: p.border, color: p.text, ...ring }}>
                          Cancel
                        </button>
                        <button type="button" ref={focusOnce} onClick={approve} className={cn("h-9 flex-[2] cursor-pointer rounded-lg border-0 text-[13px] font-semibold", focus)} style={{ background: p.green, color: "var(--foreground)", ...ring }}>
                          Confirm & pay {payDate}
                        </button>
                      </div>
                    ) : (
                      <button type="button" onClick={() => setConfirm(true)} disabled={blocking} className={cn("mt-3 h-9 w-full cursor-pointer rounded-lg border-0 text-[13px] font-semibold disabled:cursor-not-allowed disabled:opacity-40", focus)} style={{ background: p.on, color: p.onText, ...ring }}>
                        Approve payroll
                      </button>
                    )}
                    {blocking && (
                      <p className="m-0 mt-2 text-center text-[11.5px]" style={{ color: p.red }}>
                        Fix the missing bank details first
                      </p>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default PayrollRunSummary;
