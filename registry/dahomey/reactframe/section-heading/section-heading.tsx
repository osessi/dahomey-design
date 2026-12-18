"use client";

/**
 * Section Heading, from ReactFrame (https://reactframe.com).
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

export interface SectionItem {
  id: string;
  title: string;
  owner: string;
  status: "active" | "paused" | "archived";
  updated: number;
  color: string;
  progress: number;
}

export interface SectionHeadingProps {
  title?: string;
  description?: string;
  items?: SectionItem[];
  actionLabel?: string;
  onAction?: () => void;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 62%, transparent)", faint: "color-mix(in srgb, var(--foreground) 36%, transparent)", card: "var(--surface-1)", tile: "var(--surface-2)", border: "color-mix(in srgb, var(--foreground) 9%, transparent)", chip: "color-mix(in srgb, var(--foreground) 6%, transparent)", hover: "color-mix(in srgb, var(--foreground) 4%, transparent)", on: "var(--foreground)", onText: "var(--background)", green: "var(--brand-3)", amber: "var(--primary)", ring: "color-mix(in srgb, var(--foreground) 60%, transparent)", pop: "var(--surface-2)", shadow: "var(--foreground) 80%, transparent)", track: "color-mix(in srgb, var(--foreground) 8%, transparent)" },
  light: { bg: "var(--background)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 62%, transparent)", faint: "color-mix(in srgb, var(--foreground) 40%, transparent)", card: "var(--surface-1)", tile: "var(--background)", border: "color-mix(in srgb, var(--foreground) 9%, transparent)", chip: "color-mix(in srgb, var(--foreground) 5%, transparent)", hover: "color-mix(in srgb, var(--foreground) 3%, transparent)", on: "var(--foreground)", onText: "var(--background)", green: "var(--brand-3)", amber: "var(--primary)", ring: "color-mix(in srgb, var(--foreground) 50%, transparent)", pop: "var(--surface-1)", shadow: "var(--foreground) 25%, transparent)", track: "color-mix(in srgb, var(--foreground) 7%, transparent)" },
};

const DEFAULT_ITEMS: SectionItem[] = [
  { id: "1", title: "Website v3", owner: "Mara", status: "active", updated: 1, color: "var(--primary)", progress: 64 },
  { id: "2", title: "Mobile app", owner: "Daniel", status: "active", updated: 3, color: "var(--brand-2)", progress: 41 },
  { id: "3", title: "Brand refresh", owner: "Lena", status: "active", updated: 0, color: "var(--brand-3)", progress: 88 },
  { id: "4", title: "Data warehouse", owner: "Tomás", status: "paused", updated: 12, color: "var(--primary)", progress: 22 },
  { id: "5", title: "Help center", owner: "Noor", status: "active", updated: 5, color: "var(--brand-2)", progress: 53 },
  { id: "6", title: "Partner portal", owner: "Priya", status: "archived", updated: 40, color: "var(--primary)", progress: 100 },
];
const SORTS = [
  { id: "updated", label: "Last updated" },
  { id: "name", label: "Name" },
  { id: "progress", label: "Progress" },
] as const;
type SortId = (typeof SORTS)[number]["id"];
type Tab = "all" | "active" | "paused" | "archived";

const ago = (d: number) => (d === 0 ? "Today" : d === 1 ? "Yesterday" : `${d}d ago`);

export function SectionHeading({ title = "Projects", description = "Everything your team is working on, in one place.", items = DEFAULT_ITEMS, actionLabel = "New project", onAction, theme: themeProp, className }: SectionHeadingProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [tab, setTab] = React.useState<Tab>("all");
  const [sort, setSort] = React.useState<SortId>("updated");
  const [view, setView] = React.useState<"grid" | "list">("grid");
  const [sortOpen, setSortOpen] = React.useState(false);
  const [q, setQ] = React.useState("");
  const [searchOpen, setSearchOpen] = React.useState(false);
  const focusSearch = React.useCallback((el: HTMLInputElement | null) => el?.focus(), []);

  React.useEffect(() => {
    if (!sortOpen) return;
    const down = (e: MouseEvent) => !(e.target as HTMLElement).closest("[data-sort]") && setSortOpen(false);
    const key = (e: KeyboardEvent) => e.key === "Escape" && setSortOpen(false);
    document.addEventListener("mousedown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("mousedown", down);
      document.removeEventListener("keydown", key);
    };
  }, [sortOpen]);

  const count = (t: Tab) => items.filter((i) => t === "all" || i.status === t).length;
  const query = q.trim().toLowerCase();
  const rows = items
    .filter((i) => (tab === "all" || i.status === tab) && (!query || `${i.title} ${i.owner}`.toLowerCase().includes(query)))
    .sort((a, b) => (sort === "name" ? a.title.localeCompare(b.title) : sort === "progress" ? b.progress - a.progress : a.updated - b.updated));

  const ring = { ["--tw-ring-color" as string]: p.ring, ["--tw-ring-offset-color" as string]: p.card } as React.CSSProperties;
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
  const statusColor = (s: SectionItem["status"]) => (s === "active" ? p.green : s === "paused" ? p.amber : p.faint);

  return (
    <section className={cn("@container w-full", className)} style={{ background: p.bg, color: p.text }}>
      <div className="mx-auto max-w-5xl px-4 py-10 @[640px]:px-6 @[640px]:py-14">
        <div className="rounded-xl border p-5 @[640px]:p-6" style={{ background: p.card, borderColor: p.border }}>
          {/* Heading */}
          <div className="flex flex-col gap-4 @[640px]:flex-row @[640px]:items-start @[640px]:justify-between">
            <div className="min-w-0">
              <h2 className="m-0 flex items-center gap-2 text-[19px] font-semibold tracking-[-0.015em]">
                {title}
                <span className="rounded-full px-2 py-0.5 text-[12px] font-medium tabular-nums" style={{ background: p.chip, color: p.muted }}>
                  {items.length}
                </span>
              </h2>
              <p className="m-0 mt-1 text-[13.5px]" style={{ color: p.muted }}>
                {description}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <AnimatePresence initial={false} mode="popLayout">
                {searchOpen ? (
                  <motion.label key="search" initial={reduce ? false : { width: 36, opacity: 0 }} animate={{ width: 200, opacity: 1 }} exit={reduce ? undefined : { width: 36, opacity: 0 }} className="relative block overflow-hidden">
                    <span className="sr-only">Search {title.toLowerCase()}</span>
                    <input ref={focusSearch} type="search" value={q} onChange={(e) => setQ(e.target.value)} onBlur={() => !q && setSearchOpen(false)} onKeyDown={(e) => {
                        if (e.key === "Escape") {
                          setQ("");
                          setSearchOpen(false);
                        }
                      }} placeholder="Search" className={cn("h-9 w-full rounded-lg border px-3 text-[13px]", focus)} style={{ borderColor: p.border, background: "transparent", color: p.text, ...ring }} />
                  </motion.label>
                ) : (
                  <motion.button key="sbtn" type="button" aria-label="Search" onClick={() => setSearchOpen(true)} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} className={cn("flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border bg-transparent", focus)} style={{ borderColor: p.border, color: p.muted, ...ring }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                      <circle cx="11" cy="11" r="7" />
                      <path d="m20 20-3.5-3.5" />
                    </svg>
                  </motion.button>
                )}
              </AnimatePresence>
              <button type="button" onClick={onAction} className={cn("flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border-0 px-3.5 text-[13px] font-medium", focus)} style={{ background: p.on, color: p.onText, ...ring }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                  <path d="M12 5v14M5 12h14" />
                </svg>
                {actionLabel}
              </button>
            </div>
          </div>

          {/* Toolbar */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-b" style={{ borderColor: p.border }}>
            <div role="tablist" aria-label={`Filter ${title.toLowerCase()}`} className="-mb-px flex gap-1 overflow-x-auto">
              {(["all", "active", "paused", "archived"] as Tab[]).map((t) => (
                <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={cn("relative shrink-0 cursor-pointer border-0 bg-transparent px-2.5 pt-1 pb-3 text-[13px] capitalize", focus)} style={{ color: tab === t ? p.text : p.muted, ...ring }}>
                  {t} <span className="tabular-nums" style={{ color: p.faint }}>{count(t)}</span>
                  {tab === t && <motion.span layoutId={`${uid}-tab`} className="absolute inset-x-1.5 bottom-0 h-[2px] rounded-full" style={{ background: p.on }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 38 }} />}
                </button>
              ))}
            </div>
            <div className="mb-2 flex items-center gap-2">
              <div className="relative" data-sort>
                <button type="button" aria-haspopup="listbox" aria-expanded={sortOpen} onClick={() => setSortOpen((o) => !o)} className={cn("flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border-0 bg-transparent px-2 text-[12.5px]", focus)} style={{ color: p.muted, ...ring }}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                    <path d="M7 4v16m0 0-3-3m3 3 3-3M17 20V4m0 0-3 3m3-3 3 3" />
                  </svg>
                  {SORTS.find((s) => s.id === sort)?.label}
                </button>
                <AnimatePresence>
                  {sortOpen && (
                    <motion.ul initial={reduce ? false : { opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: -4 }} transition={{ duration: 0.14 }} role="listbox" aria-label="Sort by" className="absolute right-0 z-20 m-0 mt-1 w-44 list-none rounded-xl border p-1.5" style={{ background: p.pop, borderColor: p.border, boxShadow: p.shadow }}>
                      {SORTS.map((s) => (
                        <li key={s.id} role="option" aria-selected={sort === s.id}>
                          <button
                            type="button"
                            onClick={() => {
                              setSort(s.id);
                              setSortOpen(false);
                            }}
                            className={cn("flex w-full cursor-pointer items-center justify-between rounded-lg border-0 bg-transparent px-2.5 py-1.5 text-left text-[13px] hover:bg-[var(--sh-h)]", focus)}
                            style={{ color: p.text, ["--sh-h" as string]: p.hover, ...ring }}
                          >
                            {s.label}
                            {sort === s.id && (
                              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d="m3 8.5 3 3 7-7" />
                              </svg>
                            )}
                          </button>
                        </li>
                      ))}
                    </motion.ul>
                  )}
                </AnimatePresence>
              </div>
              <div role="radiogroup" aria-label="Layout" className="flex rounded-lg border p-0.5" style={{ borderColor: p.border }}>
                {(["grid", "list"] as const).map((v) => (
                  <button key={v} type="button" role="radio" aria-checked={view === v} aria-label={v === "grid" ? "Grid" : "List"} onClick={() => setView(v)} className={cn("relative flex h-7 w-8 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent", focus)} style={{ color: view === v ? p.text : p.faint, ...ring }}>
                    {view === v && <motion.span layoutId={`${uid}-view`} className="absolute inset-0 rounded-md" style={{ background: p.chip }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 38 }} />}
                    <svg className="relative" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                      {v === "grid" ? <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" /> : <path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" />}
                    </svg>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Content that follows the heading */}
          <ul className={cn("m-0 mt-4 list-none p-0", view === "grid" ? "grid gap-2.5 @[480px]:grid-cols-2 @[760px]:grid-cols-3" : "flex flex-col gap-1.5")} aria-live="polite">
            <AnimatePresence initial={false} mode="popLayout">
              {rows.map((i) => (
                <motion.li key={i.id} layout={!reduce} initial={reduce ? false : { opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={reduce ? undefined : { opacity: 0, scale: 0.97, transition: { duration: 0.12 } }} transition={{ duration: 0.22 }} className={cn("rounded-xl border", view === "grid" ? "p-4" : "flex items-center gap-4 px-4 py-3")} style={{ borderColor: p.border, background: p.tile }}>
                  <div className={cn("flex items-center gap-3", view === "list" && "min-w-0 flex-1")}>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[12px] font-bold" style={{ background: `color-mix(in srgb, ${i.color} 13.3%, transparent)`, color: i.color }}>
                      {i.title[0]}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-[13.5px] font-medium">{i.title}</span>
                      <span className="block text-[12px]" style={{ color: p.faint }}>
                        {i.owner} · {ago(i.updated)}
                      </span>
                    </span>
                  </div>
                  <div className={cn("flex items-center gap-2", view === "grid" ? "mt-4" : "w-40 shrink-0")}>
                    <span className="h-1.5 flex-1 overflow-hidden rounded-full" style={{ background: p.track }}>
                      <span className="block h-full rounded-full" style={{ width: `${i.progress}%`, background: i.color }} />
                    </span>
                    <span className="w-9 text-right text-[12px] tabular-nums" style={{ color: p.muted }}>
                      {i.progress}%
                    </span>
                  </div>
                  {view === "list" && (
                    <span className="hidden w-20 items-center gap-1.5 text-[12px] capitalize @[560px]:flex" style={{ color: statusColor(i.status) }}>
                      <span className="h-1.5 w-1.5 rounded-full" style={{ background: statusColor(i.status) }} aria-hidden="true" />
                      {i.status}
                    </span>
                  )}
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          {rows.length === 0 && (
            <p className="m-0 py-10 text-center text-[13.5px]" style={{ color: p.muted }}>
              Nothing here{query ? ` for “${q}”` : ""}.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

export default SectionHeading;
