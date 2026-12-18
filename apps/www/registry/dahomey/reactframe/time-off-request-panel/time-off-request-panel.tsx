"use client";

/**
 * Time Off Request Panel, from ReactFrame (https://reactframe.com).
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

type Kind = "vacation" | "sick" | "personal";

export interface TimeOffRequest {
  id: string;
  kind: Kind;
  start: string; // YYYY-MM-DD
  end: string;
  days: number;
  status: "approved" | "pending" | "declined";
  note?: string;
}

export interface TimeOffRequestPanelProps {
  balances?: Record<Kind, { used: number; total: number }>;
  requests?: TimeOffRequest[];
  approver?: string;
  /** First month shown, as YYYY-MM. */
  month?: string;
  holidays?: Record<string, string>;
  teamOff?: Record<string, string[]>;
  onSubmit?: (r: Omit<TimeOffRequest, "id" | "status">) => void | Promise<void>;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 62%, transparent)", faint: "color-mix(in srgb, var(--foreground) 34%, transparent)", card: "var(--surface-1)", well: "color-mix(in srgb, var(--foreground) 4%, transparent)", hover: "color-mix(in srgb, var(--foreground) 6%, transparent)", border: "color-mix(in srgb, var(--foreground) 8%, transparent)", input: "var(--surface-1)", track: "color-mix(in srgb, var(--foreground) 8%, transparent)", on: "var(--foreground)", onText: "var(--background)", green: "var(--brand-3)", amber: "var(--primary)", red: "var(--destructive)", ring: "color-mix(in srgb, var(--foreground) 60%, transparent)" },
  light: { bg: "var(--background)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 62%, transparent)", faint: "color-mix(in srgb, var(--foreground) 38%, transparent)", card: "var(--surface-1)", well: "color-mix(in srgb, var(--foreground) 3%, transparent)", hover: "color-mix(in srgb, var(--foreground) 5%, transparent)", border: "color-mix(in srgb, var(--foreground) 9%, transparent)", input: "var(--background)", track: "color-mix(in srgb, var(--foreground) 8%, transparent)", on: "var(--foreground)", onText: "var(--background)", green: "var(--brand-3)", amber: "var(--primary)", red: "var(--destructive)", ring: "color-mix(in srgb, var(--foreground) 50%, transparent)" },
};
const KINDS: Record<Kind, { label: string; color: string }> = {
  vacation: { label: "Vacation", color: "var(--primary)" },
  sick: { label: "Sick leave", color: "var(--brand-2)" },
  personal: { label: "Personal", color: "var(--brand-2)" },
};
const BALANCES: Record<Kind, { used: number; total: number }> = { vacation: { used: 11, total: 25 }, sick: { used: 2, total: 10 }, personal: { used: 1, total: 3 } };
const REQUESTS: TimeOffRequest[] = [
  { id: "r1", kind: "vacation", start: "2026-12-28", end: "2026-12-31", days: 4, status: "approved", note: "Family trip" },
  { id: "r2", kind: "personal", start: "2026-11-13", end: "2026-11-13", days: 1, status: "pending" },
  { id: "r3", kind: "vacation", start: "2026-08-10", end: "2026-08-21", days: 10, status: "approved" },
  { id: "r4", kind: "sick", start: "2026-10-05", end: "2026-10-06", days: 2, status: "approved" },
];
const HOLIDAYS: Record<string, string> = { "2026-12-24": "Christmas Eve", "2026-12-25": "Christmas Day", "2026-12-26": "Boxing Day", "2026-12-31": "New Year's Eve", "2027-01-01": "New Year's Day" };
const TEAM_OFF: Record<string, string[]> = { "2026-11-23": ["Amara"], "2026-11-24": ["Amara", "Ben"], "2026-11-25": ["Amara", "Ben"], "2026-11-26": ["Ben"] };
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DOW = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;
const parse = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return { y, m: m - 1, d };
};
const dow = (s: string) => {
  const { y, m, d } = parse(s);
  return (new Date(Date.UTC(y, m, d)).getUTCDay() + 6) % 7; // Mon = 0
};
const addDays = (s: string, n: number) => {
  const { y, m, d } = parse(s);
  const t = new Date(Date.UTC(y, m, d + n));
  return iso(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate());
};
const short = (s: string) => {
  const { m, d } = parse(s);
  return `${MONTHS[m].slice(0, 3)} ${d}`;
};
const range = (a: string, b: string) => (a === b ? short(a) : parse(a).m === parse(b).m ? `${short(a)}–${parse(b).d}` : `${short(a)} – ${short(b)}`);

export function TimeOffRequestPanel({ balances = BALANCES, requests: initial = REQUESTS, approver = "Franck Hounsa", month = "2026-11", holidays = HOLIDAYS, teamOff = TEAM_OFF, onSubmit, theme: themeProp, className }: TimeOffRequestPanelProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [view, setView] = React.useState(() => ({ y: Number(month.slice(0, 4)), m: Number(month.slice(5, 7)) - 1 }));
  const [dir, setDir] = React.useState(1);
  const [kind, setKind] = React.useState<Kind>("vacation");
  const [start, setStart] = React.useState<string | null>(null);
  const [end, setEnd] = React.useState<string | null>(null);
  const [hover, setHover] = React.useState<string | null>(null);
  const [halfStart, setHalfStart] = React.useState(false);
  const [halfEnd, setHalfEnd] = React.useState(false);
  const [note, setNote] = React.useState("");
  const [requests, setRequests] = React.useState(initial);
  const [sending, setSending] = React.useState(false);
  const [sent, setSent] = React.useState<string | null>(null);

  const taken = React.useMemo(() => {
    const map: Record<string, TimeOffRequest> = {};
    requests.filter((r) => r.status !== "declined").forEach((r) => {
      for (let d = r.start; d <= r.end; d = addDays(d, 1)) map[d] = r;
    });
    return map;
  }, [requests]);

  const lo = start && (end ?? hover) ? (start < (end ?? hover)! ? start : (end ?? hover)!) : start;
  const hi = start && (end ?? hover) ? (start < (end ?? hover)! ? (end ?? hover)! : start) : start;
  const workDays: string[] = [];
  if (lo && hi) for (let d = lo; d <= hi; d = addDays(d, 1)) if (dow(d) < 5 && !holidays[d]) workDays.push(d);
  const single = lo === hi;
  const days = Math.max(0, workDays.length - (halfStart && workDays.length ? 0.5 : 0) - (halfEnd && !single && workDays.length > 1 ? 0.5 : 0));
  const bal = balances[kind];
  const pendingUsed = requests.filter((r) => r.kind === kind && r.status === "pending").reduce((a, r) => a + r.days, 0);
  const left = bal.total - bal.used - pendingUsed;
  const after = left - days;
  const overlaps = lo && hi ? Array.from(new Set(workDays.flatMap((d) => teamOff[d] ?? []))) : [];
  const clash = lo && hi ? workDays.some((d) => taken[d]) : false;
  const ready = !!(start && end) && days > 0 && after >= 0 && !clash;

  const first = iso(view.y, view.m, 1);
  const lead = dow(first);
  const dim = new Date(Date.UTC(view.y, view.m + 1, 0)).getUTCDate();
  const cells = [...Array(lead).fill(null), ...Array.from({ length: dim }, (_, i) => iso(view.y, view.m, i + 1))];
  while (cells.length % 7) cells.push(null);

  const shift = (n: number) => {
    setDir(n);
    setView((v) => {
      const m = v.m + n;
      return { y: v.y + Math.floor(m / 12), m: ((m % 12) + 12) % 12 };
    });
  };
  const pick = (d: string) => {
    setSent(null);
    if (!start || end) {
      setStart(d);
      setEnd(null);
      setHalfStart(false);
      setHalfEnd(false);
    } else if (d < start) {
      setEnd(start);
      setStart(d);
    } else setEnd(d);
  };
  const submit = async () => {
    if (!ready || !start || !end || sending) return;
    setSending(true);
    const r = { kind, start, end, days, note: note.trim() || undefined };
    try {
      await (onSubmit ? onSubmit(r) : new Promise((res) => setTimeout(res, reduce ? 0 : 800)));
      const id = `n${requests.length + 1}`;
      setRequests((list) => [{ ...r, id, status: "pending" }, ...list]);
      setSent(id);
      setStart(null);
      setEnd(null);
      setNote("");
    } finally {
      setSending(false);
    }
  };

  const ring = { ["--tw-ring-color" as string]: p.ring, ["--tw-ring-offset-color" as string]: p.card } as React.CSSProperties;
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
  const kc = KINDS[kind].color;
  const statusColor = { approved: p.green, pending: p.amber, declined: p.red };

  return (
    <section className={cn("@container w-full", className)} style={{ background: p.bg, color: p.text }}>
      <div className="mx-auto max-w-5xl px-4 py-10 @[640px]:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="m-0 text-[22px] font-semibold tracking-[-0.01em]">Time off</h2>
            <p className="m-0 mt-1 text-[13.5px]" style={{ color: p.muted }}>
              Requests go to {approver} for approval.
            </p>
          </div>
        </div>

        {/* Balances */}
        <div className="mt-5 grid grid-cols-1 gap-2.5 @[560px]:grid-cols-3">
          {(Object.keys(KINDS) as Kind[]).map((k) => {
            const b = balances[k];
            const pend = requests.filter((r) => r.kind === k && r.status === "pending").reduce((a, r) => a + r.days, 0);
            const preview = k === kind ? days : 0;
            const avail = b.total - b.used - pend;
            return (
              <button key={k} type="button" onClick={() => setKind(k)} aria-pressed={kind === k} className={cn("cursor-pointer rounded-xl border p-3.5 text-left transition-colors", focus)} style={{ borderColor: kind === k ? `color-mix(in srgb, ${KINDS[k].color} 53.3%, transparent)` : p.border, background: kind === k ? `color-mix(in srgb, ${KINDS[k].color} 5.9%, transparent)` : p.card, color: p.text, ...ring }}>
                <span className="flex items-center justify-between text-[12.5px]" style={{ color: p.muted }}>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full" style={{ background: KINDS[k].color }} />
                    {KINDS[k].label}
                  </span>
                  <span className="tabular-nums" style={{ color: p.faint }}>
                    of {b.total}
                  </span>
                </span>
                <span className="mt-1.5 block text-[22px] font-semibold tabular-nums">
                  {avail - preview}
                  <span className="ml-1 text-[12.5px] font-normal" style={{ color: p.faint }}>
                    {avail - preview === 1 ? "day" : "days"} left
                  </span>
                </span>
                <span className="mt-2 flex h-1.5 overflow-hidden rounded-full" style={{ background: p.track }} aria-hidden="true">
                  <span className="h-full" style={{ width: `${(b.used / b.total) * 100}%`, background: KINDS[k].color }} />
                  <span className="h-full opacity-50" style={{ width: `${(pend / b.total) * 100}%`, background: KINDS[k].color }} />
                  <motion.span className="h-full" initial={false} animate={{ width: `${(preview / b.total) * 100}%` }} transition={{ duration: reduce ? 0 : 0.3 }} style={{ background: `repeating-linear-gradient(135deg, ${KINDS[k].color} 0 3px, transparent 3px 6px)` }} />
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 @[760px]:grid-cols-[minmax(0,1fr)_300px]">
          {/* Calendar + form */}
          <div className="rounded-xl border p-4 @[480px]:p-5" style={{ background: p.card, borderColor: p.border }}>
            <div className="flex items-center justify-between">
              <h3 className="m-0 text-[14px] font-semibold" aria-live="polite">
                {MONTHS[view.m]} {view.y}
              </h3>
              <div className="flex gap-1">
                {[-1, 1].map((n) => (
                  <button key={n} type="button" onClick={() => shift(n)} aria-label={n < 0 ? "Previous month" : "Next month"} className={cn("grid h-7 w-7 cursor-pointer place-items-center rounded-md border bg-transparent", focus)} style={{ borderColor: p.border, color: p.text, ...ring }}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                      <path d={n < 0 ? "M15 18 9 12l6-6" : "m9 18 6-6-6-6"} />
                    </svg>
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-3 grid grid-cols-7 text-center text-[11px] font-medium" style={{ color: p.faint }} aria-hidden="true">
              {DOW.map((d) => (
                <span key={d} className="py-1">
                  {d}
                </span>
              ))}
            </div>
            <div className="overflow-hidden">
              <motion.div key={`${view.y}-${view.m}`} initial={reduce ? false : { opacity: 0, x: dir * 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }} role="grid" aria-label={`${MONTHS[view.m]} ${view.y}`} className="grid grid-cols-7 gap-y-1" onMouseLeave={() => setHover(null)}>
                {cells.map((d, i) => {
                  if (!d) return <span key={`e${i}`} />;
                  const weekend = dow(d) >= 5;
                  const hol = holidays[d];
                  const mine = taken[d];
                  const team = teamOff[d];
                  const inRange = !!(lo && hi && d >= lo && d <= hi);
                  const edge = d === lo || d === hi;
                  const disabled = weekend || !!hol || !!mine;
                  const label = `${short(d)}${hol ? `, ${hol}` : ""}${mine ? `, ${KINDS[mine.kind].label} ${mine.status}` : ""}${team ? `, off: ${team.join(", ")}` : ""}`;
                  return (
                    <span key={d} role="gridcell" className="relative flex h-10 items-center justify-center">
                      {inRange && !edge && <span className="absolute inset-x-0 inset-y-1" style={{ background: `color-mix(in srgb, ${kc} 13.3%, transparent)` }} />}
                      {inRange && edge && !single && <span className={cn("absolute inset-y-1 w-1/2", d === lo ? "right-0" : "left-0")} style={{ background: `color-mix(in srgb, ${kc} 13.3%, transparent)` }} />}
                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() => pick(d)}
                        onMouseEnter={() => start && !end && setHover(d)}
                        onFocus={() => start && !end && setHover(d)}
                        aria-label={label}
                        aria-pressed={edge && inRange}
                        className={cn("relative grid h-9 w-9 place-items-center rounded-full border-0 text-[13px] tabular-nums transition-colors disabled:cursor-not-allowed", !disabled && "cursor-pointer", focus)}
                        style={{
                          background: edge && inRange ? kc : mine ? `${KINDS[mine.kind].color}${mine.status === "pending" ? "22" : "33"}` : "transparent",
                          color: edge && inRange ? "var(--foreground)" : weekend || hol ? p.faint : mine ? KINDS[mine.kind].color : p.text,
                          fontWeight: edge && inRange ? 600 : 400,
                          textDecoration: hol ? "line-through" : undefined,
                          outline: mine?.status === "pending" ? `1px dashed ${KINDS[mine.kind].color}` : undefined,
                          ...ring,
                        }}
                      >
                        {parse(d).d}
                        {team && !(edge && inRange) && (
                          <span className="absolute bottom-0.5 flex gap-px" aria-hidden="true">
                            {team.map((n) => (
                              <span key={n} className="h-1 w-1 rounded-full" style={{ background: p.amber }} />
                            ))}
                          </span>
                        )}
                      </button>
                    </span>
                  );
                })}
              </motion.div>
            </div>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11.5px]" style={{ color: p.faint }}>
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: p.amber }} /> Teammate off
              </span>
              <span>
                <span className="line-through">25</span> Holiday
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full" style={{ outline: `1px dashed ${p.muted}` }} /> Pending
              </span>
            </div>

            <AnimatePresence initial={false}>
              {start && (
                <motion.div key="form" initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={reduce ? undefined : { height: 0, opacity: 0 }} className="overflow-hidden">
                  <div className="mt-4 flex flex-col gap-3 border-t pt-4" style={{ borderColor: p.border }}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="m-0 text-[14px] font-semibold" aria-live="polite">
                        {KINDS[kind].label} · {lo && hi ? range(lo, hi) : short(start)}
                        <span className="ml-2 font-normal tabular-nums" style={{ color: p.muted }}>
                          {days} {days === 1 ? "work day" : "work days"}
                        </span>
                      </p>
                      {!end && (
                        <span className="text-[12px]" style={{ color: p.faint }}>
                          Pick an end date
                        </span>
                      )}
                    </div>
                    {end && (
                      <div className="flex flex-wrap gap-2">
                        {[
                          { on: halfStart, set: setHalfStart, label: single ? "Half day" : `Half day on ${short(lo!)}` },
                          ...(single ? [] : [{ on: halfEnd, set: setHalfEnd, label: `Half day on ${short(hi!)}` }]),
                        ].map((h) => (
                          <button key={h.label} type="button" aria-pressed={h.on} onClick={() => h.set(!h.on)} className={cn("h-7 cursor-pointer rounded-full border px-2.5 text-[12px]", focus)} style={{ borderColor: h.on ? kc : p.border, background: h.on ? `color-mix(in srgb, ${kc} 10.2%, transparent)` : "transparent", color: h.on ? p.text : p.muted, ...ring }}>
                            {h.on ? "✓ " : ""}
                            {h.label}
                          </button>
                        ))}
                      </div>
                    )}
                    {overlaps.length > 0 && (
                      <p className="m-0 rounded-lg px-3 py-2 text-[12.5px]" style={{ background: `color-mix(in srgb, ${p.amber} 7.8%, transparent)`, color: p.amber }}>
                        {overlaps.join(" and ")} {overlaps.length === 1 ? "is" : "are"} also off during this time.
                      </p>
                    )}
                    {(after < 0 || clash) && (
                      <p className="m-0 rounded-lg px-3 py-2 text-[12.5px]" role="alert" style={{ background: `color-mix(in srgb, ${p.red} 7.8%, transparent)`, color: p.red }}>
                        {clash ? "These dates overlap a request you already made." : `That's ${-after} ${-after === 1 ? "day" : "days"} more than your ${KINDS[kind].label.toLowerCase()} balance.`}
                      </p>
                    )}
                    <div>
                      <label htmlFor={`${uid}-note`} className="mb-1.5 block text-[12.5px]" style={{ color: p.muted }}>
                        Note for {approver.split(" ")[0]} <span style={{ color: p.faint }}>(optional)</span>
                      </label>
                      <input id={`${uid}-note`} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Visiting family" className="h-9 w-full rounded-lg border px-3 text-[13px] outline-none focus-visible:ring-2" style={{ borderColor: p.border, background: p.input, color: p.text, ...ring }} />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[12.5px] tabular-nums" style={{ color: after < 0 ? p.red : p.muted }}>
                        Balance after: <span style={{ color: after < 0 ? p.red : p.text }}>{after}</span> {after === 1 ? "day" : "days"}
                      </span>
                      <span className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setStart(null);
                            setEnd(null);
                          }}
                          className={cn("h-9 cursor-pointer rounded-lg border bg-transparent px-3.5 text-[13px] font-medium", focus)}
                          style={{ borderColor: p.border, color: p.text, ...ring }}
                        >
                          Cancel
                        </button>
                        <button type="button" onClick={submit} disabled={!ready} className={cn("flex h-9 min-w-[128px] cursor-pointer items-center justify-center gap-2 rounded-lg border-0 px-3.5 text-[13px] font-medium disabled:cursor-not-allowed disabled:opacity-40", focus)} style={{ background: p.on, color: p.onText, ...ring }}>
                          {sending ? (
                            <>
                              <motion.span className="h-3.5 w-3.5 rounded-full border-2 border-current border-t-transparent" animate={reduce ? undefined : { rotate: 360 }} transition={{ repeat: Infinity, duration: 0.7, ease: "linear" }} aria-hidden="true" />
                              Sending…
                            </>
                          ) : (
                            "Send request"
                          )}
                        </button>
                      </span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            {!start && (
              <p className="m-0 mt-4 border-t pt-4 text-[12.5px]" style={{ color: sent ? p.green : p.faint, borderColor: p.border }} role={sent ? "status" : undefined}>
                {sent ? `✓ Request sent to ${approver}. You'll get an email when it's reviewed.` : "Pick a start date to begin a request."}
              </p>
            )}
          </div>

          {/* Requests */}
          <div className="rounded-xl border p-4" style={{ background: p.card, borderColor: p.border }}>
            <h3 className="m-0 text-[14px] font-semibold">Your requests</h3>
            <ul className="m-0 mt-3 flex list-none flex-col gap-1.5 p-0">
              <AnimatePresence initial={false}>
                {[...requests]
                  .sort((a, b) => (a.status === "pending" ? -1 : 0) - (b.status === "pending" ? -1 : 0) || b.start.localeCompare(a.start))
                  .map((r) => (
                    <motion.li key={r.id} initial={reduce ? false : { opacity: 0, y: -6, backgroundColor: `color-mix(in srgb, ${KINDS[r.kind].color} 14.9%, transparent)` }} animate={{ opacity: 1, y: 0, backgroundColor: "color-mix(in srgb, var(--foreground) 0%, transparent)" }} exit={reduce ? undefined : { opacity: 0, height: 0 }} transition={{ duration: 0.5 }} className="flex items-center gap-3 overflow-hidden rounded-lg px-2 py-2">
                      <span className="h-8 w-1 shrink-0 rounded-full" style={{ background: KINDS[r.kind].color }} />
                      <span className="min-w-0 flex-1">
                        <span className="block text-[13px] font-medium">{range(r.start, r.end)}</span>
                        <span className="block truncate text-[11.5px]" style={{ color: p.faint }}>
                          {KINDS[r.kind].label} · {r.days} {r.days === 1 ? "day" : "days"}
                          {r.note ? ` · ${r.note}` : ""}
                        </span>
                      </span>
                      {r.status === "pending" ? (
                        <span className="flex items-center gap-1.5">
                          <span className="rounded-full px-2 py-0.5 text-[11px] font-medium" style={{ background: `color-mix(in srgb, ${p.amber} 10.2%, transparent)`, color: p.amber }}>
                            Pending
                          </span>
                          <button type="button" onClick={() => setRequests((l) => l.filter((x) => x.id !== r.id))} aria-label={`Cancel request for ${range(r.start, r.end)}`} className={cn("grid h-6 w-6 cursor-pointer place-items-center rounded-md border-0 bg-transparent text-[14px]", focus)} style={{ color: p.faint, ...ring }}>
                            ×
                          </button>
                        </span>
                      ) : (
                        <span className="rounded-full px-2 py-0.5 text-[11px] font-medium capitalize" style={{ background: `color-mix(in srgb, ${statusColor[r.status]} 10.2%, transparent)`, color: statusColor[r.status] }}>
                          {r.status}
                        </span>
                      )}
                    </motion.li>
                  ))}
              </AnimatePresence>
            </ul>
            <div className="mt-3 rounded-lg p-3 text-[12px]" style={{ background: p.well, color: p.muted }}>
              <p className="m-0 font-medium" style={{ color: p.text }}>
                Coming up
              </p>
              <ul className="m-0 mt-1.5 flex list-none flex-col gap-1 p-0">
                {Object.entries(holidays)
                  .slice(0, 3)
                  .map(([d, n]) => (
                    <li key={d} className="flex justify-between gap-2">
                      <span>{n}</span>
                      <span className="tabular-nums" style={{ color: p.faint }}>
                        {short(d)}
                      </span>
                    </li>
                  ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default TimeOffRequestPanel;
