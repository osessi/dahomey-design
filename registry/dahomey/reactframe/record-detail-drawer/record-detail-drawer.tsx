"use client";

/**
 * Record Detail Drawer, from ReactFrame (https://reactframe.com).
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

type Stage = "Lead" | "Qualified" | "Proposal" | "Won" | "Lost";
type Field = "email" | "phone" | "owner" | "value" | "location";
export interface DrawerRecord {
  id: string;
  name: string;
  company: string;
  stage: Stage;
  value: number;
  owner: string;
  email: string;
  phone: string;
  location: string;
  lastContact: string;
  color: string;
  activity: { id: string; kind: "email" | "call" | "meeting" | "stage"; text: string; when: string }[];
  notes: { id: string; text: string; when: string; by: string }[];
}

export interface RecordDetailDrawerProps {
  records?: DrawerRecord[];
  owners?: string[];
  defaultOpenId?: string | null;
  onRecordChange?: (record: DrawerRecord) => void;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 62%, transparent)", faint: "color-mix(in srgb, var(--foreground) 36%, transparent)", panel: "var(--surface-1)", row: "color-mix(in srgb, var(--foreground) 3%, transparent)", sel: "color-mix(in srgb, var(--foreground) 6%, transparent)", border: "color-mix(in srgb, var(--foreground) 8%, transparent)", input: "var(--surface-1)", on: "var(--foreground)", onText: "var(--background)", green: "var(--brand-3)", ring: "color-mix(in srgb, var(--foreground) 60%, transparent)", scrim: "color-mix(in srgb, var(--foreground) 45%, transparent)" },
  light: { bg: "var(--background)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 62%, transparent)", faint: "color-mix(in srgb, var(--foreground) 40%, transparent)", panel: "var(--surface-1)", row: "color-mix(in srgb, var(--foreground) 2%, transparent)", sel: "color-mix(in srgb, var(--foreground) 5%, transparent)", border: "color-mix(in srgb, var(--foreground) 9%, transparent)", input: "var(--background)", on: "var(--foreground)", onText: "var(--background)", green: "var(--brand-3)", ring: "color-mix(in srgb, var(--foreground) 50%, transparent)", scrim: "color-mix(in srgb, var(--foreground) 18%, transparent)" },
};
const STAGES: Stage[] = ["Lead", "Qualified", "Proposal", "Won", "Lost"];
const STAGE_COLOR: Record<Stage, string> = { Lead: "var(--muted-foreground)", Qualified: "var(--primary)", Proposal: "var(--primary)", Won: "var(--brand-3)", Lost: "var(--destructive)" };
const OWNERS = ["Aïcha Bello", "Koffi Houngbo", "Rokia Hountondji", "Adjoa Tchibozo"];
const rec = (id: string, name: string, company: string, stage: Stage, value: number, owner: string, location: string, lastContact: string, color: string): DrawerRecord => ({
  id,
  name,
  company,
  stage,
  value,
  owner,
  email: `${name.split(" ")[0].toLowerCase()}@${company.toLowerCase().replace(/[^a-z]/g, "")}.com`,
  phone: `+1 415 555 0${id.padStart(3, "1").slice(-3)}`,
  location,
  lastContact,
  color,
  activity: [
    { id: `color-mix(in srgb, ${id} 63.1%, transparent)`, kind: "email", text: `Sent pricing for ${company}`, when: "2h ago" },
    { id: `color-mix(in srgb, ${id} 63.5%, transparent)`, kind: "call", text: "Discovery call, 32 min", when: "Yesterday" },
    { id: `color-mix(in srgb, ${id} 63.9%, transparent)`, kind: "stage", text: `Moved to ${stage}`, when: "Nov 6" },
    { id: `color-mix(in srgb, ${id} 64.3%, transparent)`, kind: "meeting", text: "Demo with their ops team", when: "Nov 3" },
  ],
  notes: [{ id: `${id}n1`, text: "Budget is approved for Q1. Decision maker is the COO; legal review takes about two weeks.", when: "Nov 8", by: owner }],
});
const RECORDS: DrawerRecord[] = [
  rec("1", "Hervé Bello", "Golfe Studio", "Proposal", 48000, "Aïcha Bello", "Oakland, CA", "2h ago", "var(--primary)"),
  rec("2", "Cyrille Houngbo", "Ferro & Co", "Qualified", 22000, "Koffi Houngbo", "Berlin, DE", "Yesterday", "var(--brand-2)"),
  rec("3", "Chantal Houngbo", "Atlantique Fret", "Won", 76000, "Rokia Hountondji", "Austin, TX", "Nov 9", "var(--brand-3)"),
  rec("4", "Sylvie Bello", "Vento Bikes", "Lead", 9000, "Adjoa Tchibozo", "Milan, IT", "Nov 8", "var(--primary)"),
  rec("5", "Yasmine Padonou", "Mirai Health", "Proposal", 54000, "Aïcha Bello", "Osaka, JP", "Nov 7", "var(--brand-2)"),
  rec("6", "Nadia Bello", "Solaria Energy", "Lost", 31000, "Koffi Houngbo", "Madrid, ES", "Nov 2", "var(--destructive)"),
  rec("7", "Basile Houngbo", "Northpine Studio", "Qualified", 18500, "Rokia Hountondji", "Seattle, WA", "Oct 30", "var(--brand-3)"),
];
const money = (n: number) => `$${n.toLocaleString("en-US")}`;
const initials = (n: string) =>
  n
    .split(" ")
    .map((w) => w[0])
    .join("");
const ACT_ICON = { email: "M3 7l9 6 9-6M3 6h18v12H3z", call: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2", meeting: "M4 5h16v14H4zM4 10h16M9 3v4M15 3v4", stage: "M5 12h14m-5-5 5 5-5 5" } as const;

export function RecordDetailDrawer({ records: initial = RECORDS, owners = OWNERS, defaultOpenId = "1", onRecordChange, theme: themeProp, className }: RecordDetailDrawerProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [records, setRecords] = React.useState(initial);
  const [openId, setOpenId] = React.useState<string | null>(defaultOpenId);
  const [tab, setTab] = React.useState<"overview" | "activity" | "notes">("overview");
  const [editing, setEditing] = React.useState<Field | null>(null);
  const [draft, setDraft] = React.useState("");
  const [saved, setSaved] = React.useState<Field | "stage" | null>(null);
  const [note, setNote] = React.useState("");
  const [copied, setCopied] = React.useState(false);
  const rootRef = React.useRef<HTMLElement>(null);
  const counter = React.useRef(0);
  const focusSelect = React.useCallback((el: HTMLInputElement | HTMLSelectElement | null) => {
    el?.focus({ preventScroll: true });
    if (el instanceof HTMLInputElement) el.select();
  }, []);

  const idx = records.findIndex((r) => r.id === openId);
  const r = idx >= 0 ? records[idx] : null;

  React.useEffect(() => {
    if (!saved && !copied) return;
    const t = setTimeout(() => {
      setSaved(null);
      setCopied(false);
    }, 1400);
    return () => clearTimeout(t);
  }, [saved, copied]);
  React.useEffect(() => {
    if (!openId) return;
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest("input, textarea, select");
      if (e.key === "Escape" && !typing) setOpenId(null);
      if (typing || !rootRef.current?.contains(document.activeElement ?? null)) return;
      if (e.key === "j" || e.key === "k") {
        setOpenId((cur) => {
          const i = records.findIndex((x) => x.id === cur);
          return records[(i + (e.key === "j" ? 1 : -1) + records.length) % records.length].id;
        });
        setEditing(null);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [openId, records]);

  const update = (patch: Partial<DrawerRecord>, flag?: Field | "stage") => {
    if (!r) return;
    const next = { ...r, ...patch };
    setRecords((rs) => rs.map((x) => (x.id === r.id ? next : x)));
    if (flag) setSaved(flag);
    onRecordChange?.(next);
  };
  const commit = () => {
    if (!r || !editing) return;
    const v = draft.trim();
    if (editing === "value") {
      const n = Number(v.replace(/[^0-9.]/g, ""));
      if (!Number.isNaN(n) && n !== r.value) update({ value: n }, "value");
    } else if (v && v !== r[editing]) update({ [editing]: v } as Partial<DrawerRecord>, editing);
    setEditing(null);
  };
  const open = (id: string) => {
    setOpenId(id);
    setEditing(null);
  };
  const go = (d: number) => open(records[(idx + d + records.length) % records.length].id);

  const ring = { ["--tw-ring-color" as string]: p.ring, ["--tw-ring-offset-color" as string]: p.panel } as React.CSSProperties;
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
  const iconBtn = cn("grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-lg border bg-transparent", focus);
  const pill = (s: Stage) => (
    <span className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11.5px] font-medium" style={{ background: `color-mix(in srgb, ${STAGE_COLOR[s]} 12.2%, transparent)`, color: STAGE_COLOR[s] }}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: STAGE_COLOR[s] }} />
      {s}
    </span>
  );
  const avatar = (x: DrawerRecord, size = 32) => (
    <span className="grid shrink-0 place-items-center rounded-full font-semibold" style={{ width: size, height: size, fontSize: size * 0.36, background: `color-mix(in srgb, ${x.color} 18%, transparent)`, color: x.color }}>
      {initials(x.name)}
    </span>
  );
  const field = (k: Field, label: string, display: string) => (
    <div className="grid grid-cols-[96px_minmax(0,1fr)] items-center gap-3 py-1.5">
      <span className="text-[12.5px]" style={{ color: p.faint }}>
        {label}
      </span>
      {editing === k ? (
        k === "owner" ? (
          <select ref={focusSelect} value={draft} onChange={(e) => setDraft(e.target.value)} onBlur={commit} onKeyDown={(e) => (e.key === "Enter" ? commit() : e.key === "Escape" && setEditing(null))} aria-label={label} className={cn("h-8 w-full rounded-md border px-2 text-[13px]", focus)} style={{ borderColor: p.border, background: p.input, color: p.text, ...ring }}>
            {owners.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        ) : (
          <input ref={focusSelect} value={draft} onChange={(e) => setDraft(e.target.value)} onBlur={commit} onKeyDown={(e) => (e.key === "Enter" ? commit() : e.key === "Escape" && setEditing(null))} aria-label={label} inputMode={k === "value" ? "numeric" : undefined} className={cn("h-8 w-full min-w-0 rounded-md border px-2 text-[13px]", focus)} style={{ borderColor: p.border, background: p.input, color: p.text, ...ring }} />
        )
      ) : (
        <button
          type="button"
          onClick={() => {
            setEditing(k);
            setDraft(k === "value" ? String(r?.value ?? "") : (r?.[k] as string));
          }}
          className={cn("group flex h-8 min-w-0 cursor-text items-center justify-between gap-2 rounded-md border border-transparent bg-transparent px-2 text-left text-[13px] hover:border-[var(--b)]", focus)}
          style={{ color: p.text, ["--b" as string]: p.border, ...ring }}
          aria-label={`${label}: ${display}. Edit`}
        >
          <span className="truncate">{display}</span>
          <AnimatePresence mode="popLayout" initial={false}>
            {saved === k ? (
              <motion.span key="s" initial={reduce ? false : { opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={reduce ? undefined : { opacity: 0 }} className="shrink-0 text-[11.5px]" style={{ color: p.green }}>
                Saved
              </motion.span>
            ) : (
              <motion.svg key="e" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={p.faint} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 opacity-0 group-hover:opacity-100" aria-hidden="true">
                <path d="M4 20h4L19 9l-4-4L4 16v4Z" />
              </motion.svg>
            )}
          </AnimatePresence>
        </button>
      )}
    </div>
  );

  return (
    <section ref={rootRef} className={cn("@container relative h-[640px] w-full overflow-hidden", className)} style={{ background: p.bg, color: p.text }}>
      {/* Table */}
      <div className={cn("flex h-full flex-col px-4 py-6 transition-[padding] duration-300 @[640px]:px-6", r && "@[1000px]:pr-[444px]")}>
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="m-0 text-[20px] font-semibold tracking-[-0.01em]">Accounts</h2>
            <p className="m-0 mt-1 text-[13px]" style={{ color: p.muted }}>
              {records.length} accounts · {money(records.filter((x) => x.stage !== "Lost").reduce((s, x) => s + x.value, 0))} open pipeline
            </p>
          </div>
          <p className="m-0 hidden text-[12px] @[640px]:block" style={{ color: p.faint }}>
            Click a row · J / K to move · Esc to close
          </p>
        </div>
        <div className="mt-5 min-h-0 flex-1 overflow-auto rounded-xl border" style={{ borderColor: p.border }}>
          <table className="w-full border-collapse text-left text-[13px]">
            <thead className="sticky top-0 z-[1]" style={{ background: p.bg }}>
              <tr style={{ color: p.faint }}>
                {["Contact", "Stage", "Value", "Owner", "Last contact"].map((h, i) => (
                  <th key={h} className={cn("border-b px-3 py-2.5 text-[11.5px] font-medium tracking-[0.04em] uppercase", i > 1 && "hidden @[640px]:table-cell", i === 4 && "@[640px]:hidden @[900px]:table-cell")} style={{ borderColor: p.border }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {records.map((x) => (
                <tr
                  key={x.id}
                  tabIndex={0}
                  onClick={() => open(x.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      open(x.id);
                    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                      e.preventDefault();
                      ((e.key === "ArrowDown" ? e.currentTarget.nextElementSibling : e.currentTarget.previousElementSibling) as HTMLElement | null)?.focus();
                    }
                  }}
                  aria-selected={openId === x.id}
                  className="cursor-pointer outline-none focus-visible:bg-[var(--s)]"
                  style={{ background: openId === x.id ? p.sel : "transparent", ["--s" as string]: p.sel }}
                >
                  <td className="border-b px-3 py-2.5" style={{ borderColor: p.border }}>
                    <span className="flex items-center gap-2.5">
                      {avatar(x, 28)}
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{x.name}</span>
                        <span className="block truncate text-[12px]" style={{ color: p.faint }}>
                          {x.company}
                        </span>
                      </span>
                    </span>
                  </td>
                  <td className="border-b px-3 py-2.5" style={{ borderColor: p.border }}>
                    {pill(x.stage)}
                  </td>
                  <td className="hidden border-b px-3 py-2.5 tabular-nums @[640px]:table-cell" style={{ borderColor: p.border }}>
                    {money(x.value)}
                  </td>
                  <td className="hidden border-b px-3 py-2.5 @[640px]:table-cell" style={{ borderColor: p.border, color: p.muted }}>
                    {x.owner}
                  </td>
                  <td className="hidden border-b px-3 py-2.5 @[900px]:table-cell" style={{ borderColor: p.border, color: p.faint }}>
                    {x.lastContact}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Drawer */}
      <AnimatePresence>
        {r && (
          <>
            <motion.div key="scrim" className="absolute inset-0 z-10 @[1000px]:hidden" style={{ background: p.scrim }} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={reduce ? undefined : { opacity: 0 }} onClick={() => setOpenId(null)} aria-hidden="true" />
            <motion.aside
              key="drawer"
              role="dialog"
              aria-labelledby={`${uid}-t`}
              initial={reduce ? false : { x: "100%" }}
              animate={{ x: 0 }}
              exit={reduce ? undefined : { x: "100%" }}
              transition={{ type: "spring", stiffness: 380, damping: 38 }}
              className="absolute inset-y-0 right-0 z-20 flex w-full max-w-[420px] flex-col border-l "
              style={{ background: p.panel, borderColor: p.border }}
            >
              <div className="flex items-center gap-2 border-b px-4 py-3" style={{ borderColor: p.border }}>
                <button type="button" onClick={() => go(-1)} aria-label="Previous record (K)" className={iconBtn} style={{ borderColor: p.border, color: p.text, ...ring }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m18 15-6-6-6 6" />
                  </svg>
                </button>
                <button type="button" onClick={() => go(1)} aria-label="Next record (J)" className={iconBtn} style={{ borderColor: p.border, color: p.text, ...ring }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </button>
                <span className="text-[12px] tabular-nums" style={{ color: p.faint }}>
                  {idx + 1} of {records.length}
                </span>
                <button type="button" onClick={() => setOpenId(null)} aria-label="Close (Esc)" className={cn(iconBtn, "ml-auto border-0")} style={{ color: p.muted, ...ring }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <path d="M6 6l12 12M18 6 6 18" />
                  </svg>
                </button>
              </div>

              <motion.div key={r.id} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }} className="flex min-h-0 flex-1 flex-col">
                  <div className="px-5 pt-5">
                    <div className="flex items-start gap-3">
                      {avatar(r, 48)}
                      <div className="min-w-0 flex-1">
                        <h3 id={`${uid}-t`} className="m-0 truncate text-[17px] font-semibold">
                          {r.name}
                        </h3>
                        <p className="m-0 truncate text-[13px]" style={{ color: p.muted }}>
                          {r.company} · {r.location}
                        </p>
                      </div>
                    </div>
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <label className="relative">
                        <span className="sr-only">Stage</span>
                        <select value={r.stage} onChange={(e) => update({ stage: e.target.value as Stage, activity: [{ id: `s${++counter.current}`, kind: "stage", text: `Moved to ${e.target.value}`, when: "just now" }, ...r.activity] }, "stage")} className={cn("h-8 cursor-pointer appearance-none rounded-full border-0 pr-7 pl-3 text-[12.5px] font-medium", focus)} style={{ background: `color-mix(in srgb, ${STAGE_COLOR[r.stage]} 12.2%, transparent)`, color: STAGE_COLOR[r.stage], ...ring }}>
                          {STAGES.map((s) => (
                            <option key={s}>{s}</option>
                          ))}
                        </select>
                        <svg className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke={STAGE_COLOR[r.stage]} strokeWidth="3" strokeLinecap="round" aria-hidden="true">
                          <path d="m6 9 6 6 6-6" />
                        </svg>
                      </label>
                      <span className="text-[13px] font-semibold tabular-nums">{money(r.value)}</span>
                      {saved === "stage" && (
                        <span className="text-[11.5px]" style={{ color: p.green }} role="status">
                          Stage saved
                        </span>
                      )}
                      <div className="ml-auto flex gap-1.5">
                        <a href={`mailto:${r.email}`} aria-label={`Email ${r.name}`} className={iconBtn} style={{ borderColor: p.border, color: p.text, ...ring }}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d={ACT_ICON.email} />
                          </svg>
                        </a>
                        <a href={`tel:${r.phone.replace(/\s/g, "")}`} aria-label={`Call ${r.name}`} className={iconBtn} style={{ borderColor: p.border, color: p.text, ...ring }}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d={ACT_ICON.call} />
                          </svg>
                        </a>
                      </div>
                    </div>
                    <div role="tablist" aria-label="Record sections" className="mt-5 flex gap-1 border-b" style={{ borderColor: p.border }}>
                      {(["overview", "activity", "notes"] as const).map((k) => (
                        <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={cn("relative cursor-pointer border-0 bg-transparent px-2.5 pb-2.5 text-[13px] capitalize", focus)} style={{ color: tab === k ? p.text : p.muted, fontWeight: tab === k ? 500 : 400, ...ring }}>
                          {k}
                          {k === "notes" && <span className="ml-1 text-[11px] tabular-nums" style={{ color: p.faint }}>{r.notes.length}</span>}
                          {tab === k && <motion.span layoutId={`${uid}-tab`} className="absolute inset-x-1 -bottom-px h-[2px] rounded-full" style={{ background: p.on }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 40 }} />}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div role="tabpanel" className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
                    {tab === "overview" && (
                      <div>
                        <div className="relative">
                          {field("email", "Email", r.email)}
                          {editing !== "email" && (
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard?.writeText(r.email).catch(() => {});
                                setCopied(true);
                              }}
                              aria-label="Copy email"
                              className={cn("absolute top-1/2 right-0 grid h-7 w-7 -translate-y-1/2 cursor-pointer place-items-center rounded-md border-0 bg-transparent text-[11px]", focus)}
                              style={{ color: copied ? p.green : p.faint, ...ring }}
                            >
                              {copied ? "✓" : (
                                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                  <rect x="8" y="8" width="12" height="12" rx="2" />
                                  <path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" />
                                </svg>
                              )}
                            </button>
                          )}
                        </div>
                        {field("phone", "Phone", r.phone)}
                        {field("owner", "Owner", r.owner)}
                        {field("value", "Deal value", money(r.value))}
                        {field("location", "Location", r.location)}
                        <div className="mt-4 rounded-xl p-3.5" style={{ background: p.row }}>
                          <p className="m-0 text-[12px]" style={{ color: p.faint }}>
                            Latest note
                          </p>
                          <p className="m-0 mt-1 text-[13px] leading-[1.5]" style={{ color: p.muted }}>
                            {r.notes[0]?.text ?? "No notes yet."}
                          </p>
                        </div>
                      </div>
                    )}
                    {tab === "activity" && (
                      <ol className="relative m-0 list-none p-0">
                        <span className="absolute top-2 bottom-2 left-[13px] w-px" style={{ background: p.border }} aria-hidden="true" />
                        <AnimatePresence initial={false}>
                          {r.activity.map((a) => (
                            <motion.li key={a.id} layout={!reduce} initial={reduce ? false : { opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} className="relative flex gap-3 pb-4">
                              <span className="relative grid h-7 w-7 shrink-0 place-items-center rounded-full border" style={{ borderColor: p.border, background: p.panel, color: a.kind === "stage" ? STAGE_COLOR[r.stage] : p.muted }}>
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                  <path d={ACT_ICON[a.kind]} />
                                </svg>
                              </span>
                              <span className="min-w-0 pt-1">
                                <span className="block text-[13px]">{a.text}</span>
                                <span className="block text-[11.5px]" style={{ color: p.faint }}>
                                  {a.when}
                                </span>
                              </span>
                            </motion.li>
                          ))}
                        </AnimatePresence>
                      </ol>
                    )}
                    {tab === "notes" && (
                      <div>
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            if (!note.trim()) return;
                            update({ notes: [{ id: `n${++counter.current}`, text: note.trim(), when: "just now", by: "You" }, ...r.notes] });
                            setNote("");
                          }}
                        >
                          <label htmlFor={`${uid}-note`} className="sr-only">
                            Add a note
                          </label>
                          <textarea id={`${uid}-note`} value={note} onChange={(e) => setNote(e.target.value)} onKeyDown={(e) => (e.metaKey || e.ctrlKey) && e.key === "Enter" && e.currentTarget.form?.requestSubmit()} rows={3} placeholder="Add a note… (⌘↵ to save)" className={cn("block w-full resize-none rounded-xl border px-3 py-2.5 text-[13px] leading-[1.5]", focus)} style={{ borderColor: p.border, background: p.input, color: p.text, ...ring }} />
                          <div className="mt-2 flex justify-end">
                            <button type="submit" disabled={!note.trim()} className={cn("h-8 cursor-pointer rounded-lg border-0 px-3 text-[12.5px] font-medium disabled:opacity-40", focus)} style={{ background: p.on, color: p.onText, ...ring }}>
                              Add note
                            </button>
                          </div>
                        </form>
                        <ul className="m-0 mt-3 flex list-none flex-col gap-2.5 p-0">
                          <AnimatePresence initial={false}>
                            {r.notes.map((n) => (
                              <motion.li key={n.id} layout={!reduce} initial={reduce ? false : { opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl border p-3" style={{ borderColor: p.border }}>
                                <p className="m-0 text-[13px] leading-[1.5]">{n.text}</p>
                                <p className="m-0 mt-1.5 text-[11.5px]" style={{ color: p.faint }}>
                                  {n.by} · {n.when}
                                </p>
                              </motion.li>
                            ))}
                          </AnimatePresence>
                        </ul>
                      </div>
                    )}
                  </div>
                </motion.div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </section>
  );
}

export default RecordDetailDrawer;
