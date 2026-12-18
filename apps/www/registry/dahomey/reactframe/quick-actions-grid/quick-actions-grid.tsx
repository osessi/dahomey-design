"use client";

/**
 * Quick Actions Grid, from ReactFrame (https://reactframe.com).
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

export type ActionIcon = "project" | "invite" | "invoice" | "import" | "schedule" | "connect" | "report" | "ticket" | "doc" | "meeting" | "payment" | "export";

export interface QuickAction {
  id: string;
  label: string;
  description?: string;
  icon: ActionIcon;
  color?: string;
}

export interface QuickActionsGridProps {
  title?: string;
  /** Every action people can pin. */
  library?: QuickAction[];
  /** Ids pinned to the grid, in order. */
  pinned?: string[];
  onAction?: (id: string) => void;
  onPinnedChange?: (ids: string[]) => void;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 62%, transparent)", faint: "color-mix(in srgb, var(--foreground) 36%, transparent)", card: "var(--surface-1)", tile: "var(--surface-2)", border: "color-mix(in srgb, var(--foreground) 9%, transparent)", chip: "color-mix(in srgb, var(--foreground) 6%, transparent)", hover: "color-mix(in srgb, var(--foreground) 5%, transparent)", on: "var(--foreground)", onText: "var(--background)", ring: "color-mix(in srgb, var(--foreground) 60%, transparent)", red: "var(--destructive)" },
  light: { bg: "var(--background)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 62%, transparent)", faint: "color-mix(in srgb, var(--foreground) 40%, transparent)", card: "var(--surface-1)", tile: "var(--background)", border: "color-mix(in srgb, var(--foreground) 9%, transparent)", chip: "color-mix(in srgb, var(--foreground) 5%, transparent)", hover: "color-mix(in srgb, var(--foreground) 3%, transparent)", on: "var(--foreground)", onText: "var(--background)", ring: "color-mix(in srgb, var(--foreground) 50%, transparent)", red: "var(--destructive)" },
};

const DEFAULT_LIBRARY: QuickAction[] = [
  { id: "project", label: "New project", description: "Start from a blank board", icon: "project", color: "var(--primary)" },
  { id: "invite", label: "Invite teammate", description: "Send an email invite", icon: "invite", color: "var(--primary)" },
  { id: "invoice", label: "Create invoice", description: "Bill a client", icon: "invoice", color: "var(--brand-3)" },
  { id: "import", label: "Import CSV", description: "Contacts, deals or tasks", icon: "import", color: "var(--brand-2)" },
  { id: "schedule", label: "Schedule post", description: "Plan social content", icon: "schedule", color: "var(--brand-2)" },
  { id: "connect", label: "Connect app", description: "Browse integrations", icon: "connect", color: "var(--brand-3)" },
  { id: "report", label: "Weekly report", description: "Share a summary", icon: "report", color: "var(--primary)" },
  { id: "ticket", label: "Open ticket", description: "Ask support for help", icon: "ticket", color: "var(--destructive)" },
  { id: "doc", label: "New doc", description: "Write a spec or note", icon: "doc", color: "var(--primary)" },
  { id: "meeting", label: "Book meeting", description: "Find a free slot", icon: "meeting", color: "var(--brand-2)" },
  { id: "payment", label: "Request payment", description: "Send a payment link", icon: "payment", color: "var(--brand-3)" },
  { id: "export", label: "Export data", description: "Download as CSV", icon: "export", color: "var(--primary)" },
];

const ICONS: Record<ActionIcon, React.ReactNode> = {
  project: <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Zm9 3v6m-3-3h6" />,
  invite: <path d="M15 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm10-2v6m3-3h-6" />,
  invoice: <path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Zm3 5h6m-6 4h6m-6 4h3" />,
  import: <path d="M12 3v12m0 0-4-4m4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />,
  schedule: <path d="M8 3v3m8-3v3M4 9h16M5 6h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Zm7 7v3l2 1" />,
  connect: <path d="M9 7V3m6 4V3M7 7h10v4a5 5 0 0 1-10 0V7Zm5 9v5" />,
  report: <path d="M4 20V10m6 10V4m6 16v-7m4 7H2" />,
  ticket: <path d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4V7Zm10-2v12" />,
  doc: <path d="M14 3H6v18h12V7l-4-4Zm0 0v4h4M9 13h6m-6 4h4" />,
  meeting: <path d="M3 7a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Zm13 3 5-3v10l-5-3" />,
  payment: <path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Zm0 3h18M7 15h3" />,
  export: <path d="M12 15V3m0 0L8 7m4-4 4 4M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" />,
};
function glyph(icon: ActionIcon, size = 18) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[icon]}
    </svg>
  );
}

export function QuickActionsGrid({ title = "Quick actions", library = DEFAULT_LIBRARY, pinned: pinnedProp = ["project", "invite", "invoice", "import", "schedule", "connect", "report", "ticket"], onAction, onPinnedChange, theme: themeProp, className }: QuickActionsGridProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [pinned, setPinned] = React.useState<string[]>(pinnedProp);
  const [editing, setEditing] = React.useState(false);
  const [recent, setRecent] = React.useState<string[]>(["invoice", "invite"]);
  const [pressed, setPressed] = React.useState<{ id: string; n: number } | null>(null);
  const [toast, setToast] = React.useState<string | null>(null);
  const [q, setQ] = React.useState("");
  const pressN = React.useRef(0);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  React.useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const byId = (id: string) => library.find((a) => a.id === id);
  const query = q.trim().toLowerCase();
  const grid = pinned.map(byId).filter((a): a is QuickAction => !!a && (!query || `${a.label} ${a.description ?? ""}`.toLowerCase().includes(query)));
  const unpinned = library.filter((a) => !pinned.includes(a.id));

  const run = (a: QuickAction) => {
    if (editing) return;
    pressN.current += 1;
    setPressed({ id: a.id, n: pressN.current });
    setRecent((r) => [a.id, ...r.filter((x) => x !== a.id)].slice(0, 4));
    onAction?.(a.id);
    setToast(`${a.label} started`);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 1800);
  };
  const setPins = (next: string[]) => {
    setPinned(next);
    onPinnedChange?.(next);
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (editing || e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = (e.target as HTMLElement).tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    const n = Number(e.key);
    if (n >= 1 && n <= 9 && grid[n - 1]) {
      e.preventDefault();
      run(grid[n - 1]);
    }
  };

  const ring = { ["--tw-ring-color" as string]: p.ring, ["--tw-ring-offset-color" as string]: p.card } as React.CSSProperties;
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";

  return (
    <section className={cn("@container w-full", className)} style={{ background: p.bg, color: p.text }}>
      <div className="relative mx-auto max-w-4xl px-4 py-10 @[640px]:px-6 @[640px]:py-14">
        <div className="rounded-xl border p-5 @[640px]:p-6" style={{ background: p.card, borderColor: p.border }} onKeyDown={onKey}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="m-0 text-[18px] font-semibold tracking-[-0.01em]">{title}</h2>
              <p className="m-0 mt-0.5 text-[12.5px]" style={{ color: p.faint }}>
                {editing ? "Remove or add actions, then press Done." : "Click an action, or press 1–9 while the grid has focus."}
              </p>
            </div>
            <div className="flex w-full gap-2 @[560px]:w-auto">
              {!editing && (
                <label className="relative min-w-0 flex-1 @[560px]:w-48 @[560px]:flex-none">
                  <span className="sr-only">Filter actions</span>
                  <svg className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" style={{ color: p.faint }}>
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-3.5-3.5" />
                  </svg>
                  <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter" className={cn("h-9 w-full rounded-lg border pr-3 pl-8 text-[13px]", focus)} style={{ borderColor: p.border, background: "transparent", color: p.text, ...ring }} />
                </label>
              )}
              <button
                type="button"
                aria-pressed={editing}
                onClick={() => {
                  setEditing((e) => !e);
                  setQ("");
                }}
                className={cn("h-9 shrink-0 cursor-pointer rounded-lg border px-3.5 text-[13px] font-medium", focus)}
                style={{ borderColor: editing ? "transparent" : p.border, background: editing ? p.on : "transparent", color: editing ? p.onText : p.text, ...ring }}
              >
                {editing ? "Done" : "Edit"}
              </button>
            </div>
          </div>

          <ul className="m-0 mt-5 grid list-none grid-cols-2 gap-2.5 p-0 @[560px]:grid-cols-3 @[760px]:grid-cols-4">
            <AnimatePresence initial={false} mode="popLayout">
              {grid.map((a, i) => (
                <motion.li key={a.id} layout={!reduce} initial={reduce ? false : { opacity: 0, scale: 0.9 }} animate={editing && !reduce ? { opacity: 1, scale: 1, rotate: [0, -1.2, 1.2, 0] } : { opacity: 1, scale: 1, rotate: 0 }} exit={reduce ? undefined : { opacity: 0, scale: 0.85, transition: { duration: 0.15 } }} transition={editing && !reduce ? { rotate: { duration: 0.35, repeat: Infinity, delay: (i % 3) * 0.08 }, default: { duration: 0.2 } } : { duration: 0.2 }} className="relative">
                  <motion.button
                    type="button"
                    onClick={() => run(a)}
                    disabled={editing}
                    whileTap={reduce || editing ? undefined : { scale: 0.96 }}
                    aria-keyshortcuts={!editing && i < 9 ? String(i + 1) : undefined}
                    className={cn("group relative flex h-full w-full cursor-pointer flex-col items-start gap-3 overflow-hidden rounded-xl border p-3.5 text-left transition-colors disabled:cursor-default", focus)}
                    style={{ borderColor: p.border, background: p.tile, color: p.text, ...ring }}
                  >
                    <span className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" style={{ background: `transparent` }} aria-hidden="true" />
                    {pressed?.id === a.id && (
                      <motion.span key={pressed.n} className="pointer-events-none absolute top-1/2 left-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: a.color ?? p.on }} initial={{ scale: 0, opacity: 0.35 }} animate={{ scale: 8, opacity: 0 }} transition={{ duration: reduce ? 0 : 0.6, ease: "easeOut" }} aria-hidden="true" />
                    )}
                    <span className="relative flex w-full items-start justify-between">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg" style={{ background: `color-mix(in srgb, ${a.color ?? p.on} 12.2%, transparent)`, color: a.color ?? p.text }}>
                        {glyph(a.icon)}
                      </span>
                      {!editing && i < 9 && (
                        <kbd className="rounded border px-1.5 font-mono text-[10.5px]" style={{ borderColor: p.border, color: p.faint }}>
                          {i + 1}
                        </kbd>
                      )}
                    </span>
                    <span className="relative min-w-0">
                      <span className="block text-[13.5px] font-medium">{a.label}</span>
                      {a.description && (
                        <span className="mt-0.5 block text-[12px] leading-snug" style={{ color: p.faint }}>
                          {a.description}
                        </span>
                      )}
                    </span>
                  </motion.button>
                  <AnimatePresence>
                    {editing && (
                      <motion.button type="button" initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} exit={reduce ? undefined : { scale: 0 }} onClick={() => setPins(pinned.filter((x) => x !== a.id))} disabled={pinned.length <= 1} aria-label={`Remove ${a.label}`} className={cn("absolute -top-2 -right-2 z-10 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border-0 text-[13px] leading-none disabled:opacity-40", focus)} style={{ background: p.red, color: "var(--surface-1)", ...ring }}>
                        ×
                      </motion.button>
                    )}
                  </AnimatePresence>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          {grid.length === 0 && (
            <p className="m-0 py-8 text-center text-[13.5px]" style={{ color: p.muted }}>
              No pinned action matches “{q}”.
            </p>
          )}

          <AnimatePresence initial={false}>
            {editing && (
              <motion.div initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={reduce ? undefined : { height: 0, opacity: 0 }} className="overflow-hidden">
                <div className="mt-5 border-t pt-4" style={{ borderColor: p.border }}>
                  <p className="m-0 mb-2.5 text-[12.5px]" style={{ color: p.faint }}>
                    {unpinned.length ? "Add an action" : "Every action is pinned."}
                  </p>
                  <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
                    <AnimatePresence initial={false} mode="popLayout">
                      {unpinned.map((a) => (
                        <motion.li key={a.id} layout={!reduce} initial={reduce ? false : { opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={reduce ? undefined : { opacity: 0, scale: 0.9 }}>
                          <button type="button" onClick={() => setPins([...pinned, a.id])} className={cn("flex h-9 cursor-pointer items-center gap-2 rounded-full border border-dashed bg-transparent pr-3.5 pl-2 text-[13px]", focus)} style={{ borderColor: p.faint, color: p.text, ...ring }} aria-label={`Add ${a.label}`}>
                            <span className="flex h-6 w-6 items-center justify-center rounded-full" style={{ background: `color-mix(in srgb, ${a.color ?? p.on} 12.2%, transparent)`, color: a.color ?? p.text }}>
                              {glyph(a.icon, 13)}
                            </span>
                            {a.label}
                            <span style={{ color: p.faint }} aria-hidden="true">
                              +
                            </span>
                          </button>
                        </motion.li>
                      ))}
                    </AnimatePresence>
                  </ul>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {!editing && recent.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center gap-2 border-t pt-4" style={{ borderColor: p.border }}>
              <span className="text-[12.5px]" style={{ color: p.faint }} id={`${uid}-recent`}>
                Recent
              </span>
              <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0" aria-labelledby={`${uid}-recent`}>
                <AnimatePresence initial={false} mode="popLayout">
                  {recent.map((id) => {
                    const a = byId(id);
                    if (!a) return null;
                    return (
                      <motion.li key={id} layout={!reduce} initial={reduce ? false : { opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} exit={reduce ? undefined : { opacity: 0 }}>
                        <button type="button" onClick={() => run(a)} className={cn("flex h-7 cursor-pointer items-center gap-1.5 rounded-full border-0 px-2.5 text-[12.5px]", focus)} style={{ background: p.chip, color: p.muted, ...ring }}>
                          <span style={{ color: a.color }}>{glyph(a.icon, 12)}</span>
                          {a.label}
                        </button>
                      </motion.li>
                    );
                  })}
                </AnimatePresence>
              </ul>
            </div>
          )}
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center px-4" aria-live="polite">
          <AnimatePresence>
            {toast && (
              <motion.div key={toast + (pressed?.n ?? 0)} initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: 6 }} className="rounded-full px-4 py-2 text-[13px] font-medium " style={{ background: p.on, color: p.onText }}>
                {toast}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

export default QuickActionsGrid;
