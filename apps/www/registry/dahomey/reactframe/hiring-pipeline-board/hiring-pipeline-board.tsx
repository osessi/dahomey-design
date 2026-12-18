"use client";

/**
 * Hiring Pipeline Board, from ReactFrame (https://reactframe.com).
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

export type Stage = "applied" | "screen" | "interview" | "offer" | "hired";

export interface Candidate {
  id: string;
  name: string;
  current: string;
  stage: Stage;
  rating: number;
  source: string;
  days: number;
  tags?: string[];
  color: string;
  next?: string;
}

export interface HiringPipelineBoardProps {
  role?: string;
  team?: string;
  candidates?: Candidate[];
  onMove?: (id: string, stage: Stage) => void;
  onReject?: (id: string) => void;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 62%, transparent)", faint: "color-mix(in srgb, var(--foreground) 36%, transparent)", col: "var(--surface-1)", card: "var(--surface-2)", cardHover: "var(--surface-2)", border: "color-mix(in srgb, var(--foreground) 8%, transparent)", input: "var(--surface-1)", track: "color-mix(in srgb, var(--foreground) 8%, transparent)", on: "var(--foreground)", onText: "var(--background)", green: "var(--brand-3)", amber: "var(--primary)", red: "var(--destructive)", star: "var(--primary)", ring: "color-mix(in srgb, var(--foreground) 60%, transparent)" },
  light: { bg: "var(--background)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 62%, transparent)", faint: "color-mix(in srgb, var(--foreground) 40%, transparent)", col: "var(--surface-2)", card: "var(--surface-1)", cardHover: "var(--surface-1)", border: "color-mix(in srgb, var(--foreground) 9%, transparent)", input: "var(--surface-1)", track: "color-mix(in srgb, var(--foreground) 8%, transparent)", on: "var(--foreground)", onText: "var(--background)", green: "var(--brand-3)", amber: "var(--primary)", red: "var(--destructive)", star: "var(--primary)", ring: "color-mix(in srgb, var(--foreground) 50%, transparent)" },
};
const STAGES: { id: Stage; label: string; color: string }[] = [
  { id: "applied", label: "Applied", color: "var(--muted-foreground)" },
  { id: "screen", label: "Screening", color: "var(--primary)" },
  { id: "interview", label: "Interview", color: "var(--brand-2)" },
  { id: "offer", label: "Offer", color: "var(--primary)" },
  { id: "hired", label: "Hired", color: "var(--brand-3)" },
];
const COLORS = ["var(--brand-2)", "var(--primary)", "var(--brand-3)", "var(--muted-foreground)", "var(--foreground)", "var(--destructive)", "var(--brand-3)", "var(--destructive)"];
const RAW: [string, string, Stage, number, string, number, string[], string?][] = [
  ["Rémi Houngbo", "Product Designer at Lagune", "applied", 0, "Referral", 1, ["Fintech"]],
  ["Sarah Hountondji", "UI Designer at Kiteworks", "applied", 0, "Careers page", 2, []],
  ["Tobi Tchibozo", "Designer at Orbitly", "applied", 0, "Job board", 3, ["Motion"]],
  ["Nadia Bello", "Freelance", "applied", 0, "Careers page", 9, []],
  ["Viviane Hounsa", "Senior Designer at Pellucid", "screen", 4, "Referral", 2, ["Design systems"], "Call today 15:00"],
  ["Aïcha Codjia", "Product Designer at Atlantique", "screen", 3, "Job board", 5, []],
  ["Koffi Adjaho", "UX Lead at Halden", "screen", 4, "Sourced", 8, ["Lead"]],
  ["Awa Fanou", "Senior Designer at Lagune", "interview", 5, "Referral", 3, ["Design systems", "B2B"], "Panel Thu 10:00"],
  ["Yao Akpo", "Product Designer at Orbitly", "interview", 4, "Careers page", 6, ["Research"], "Portfolio review Fri"],
  ["Fatou Padonou", "Designer at Kiteworks", "interview", 3, "Job board", 11, []],
  ["Kodjo Bello", "Senior Designer at Atlantique", "offer", 5, "Referral", 2, ["B2B"], "Offer sent · expires Mon"],
  ["Léa Hounsa", "Product Designer at Pellucid", "hired", 5, "Sourced", 0, [], "Starts Dec 1"],
];
const CANDIDATES: Candidate[] = RAW.map(([name, current, stage, rating, source, days, tags, next], i) => ({ id: `c${i + 1}`, name, current, stage, rating, source, days, tags, next, color: COLORS[i % COLORS.length] }));
const initials = (n: string) =>
  n
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2);

type Drag = { id: string; x: number; y: number; offX: number; offY: number; w: number; startX: number; startY: number; active: boolean; over: Stage | null };

export function HiringPipelineBoard({ role = "Senior Product Designer", team = "Design · Berlin or remote", candidates: initial = CANDIDATES, onMove, onReject, theme: themeProp, className }: HiringPipelineBoardProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const [items, setItems] = React.useState(initial);
  const [query, setQuery] = React.useState("");
  const [selected, setSelected] = React.useState<string | null>(null);
  const [drag, setDrag] = React.useState<Drag | null>(null);
  const [toast, setToast] = React.useState<{ text: string; undo?: Candidate[] } | null>(null);
  const boardRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const q = query.trim().toLowerCase();
  const visible = items.filter((c) => !q || `${c.name} ${c.current} ${c.source} ${(c.tags ?? []).join(" ")}`.toLowerCase().includes(q));
  const counts = STAGES.map((s) => items.filter((c) => c.stage === s.id).length);
  const total = items.length;
  const stuck = items.filter((c) => c.days > 7 && c.stage !== "hired").length;

  const move = (id: string, stage: Stage) => {
    const c = items.find((x) => x.id === id);
    if (!c || c.stage === stage) return;
    const before = items;
    setItems((list) => [{ ...c, stage, days: 0, next: stage === "hired" ? "Starts in 2 weeks" : stage === "offer" ? "Offer being drafted" : undefined }, ...list.filter((x) => x.id !== id)]);
    onMove?.(id, stage);
    setToast({ text: `${c.name.split(" ")[0]} moved to ${STAGES.find((s) => s.id === stage)!.label}`, undo: before });
  };
  const advance = (c: Candidate) => {
    const i = STAGES.findIndex((s) => s.id === c.stage);
    if (i < STAGES.length - 1) move(c.id, STAGES[i + 1].id);
  };
  const reject = (c: Candidate) => {
    const before = items;
    setItems((list) => list.filter((x) => x.id !== c.id));
    setSelected(null);
    onReject?.(c.id);
    setToast({ text: `${c.name.split(" ")[0]} rejected · email queued`, undo: before });
  };

  // Board-relative coordinates work inside zoomed or scaled containers.
  const local = (clientX: number, clientY: number) => {
    const b = boardRef.current;
    if (!b) return { x: clientX, y: clientY, s: 1 };
    const r = b.getBoundingClientRect();
    const s = r.width / b.offsetWidth || 1;
    return { x: (clientX - r.left) / s + b.scrollLeft, y: (clientY - r.top) / s, s };
  };
  const onDown = (e: React.PointerEvent<HTMLElement>, c: Candidate) => {
    if (e.button !== 0 || e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pt = local(e.clientX, e.clientY);
    const s = pt.s;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag({ id: c.id, x: pt.x, y: pt.y, offX: (e.clientX - rect.left) / s, offY: (e.clientY - rect.top) / s, w: rect.width / s, startX: e.clientX, startY: e.clientY, active: false, over: c.stage });
  };
  const onMoveP = (e: React.PointerEvent<HTMLElement>) => {
    if (!drag) return;
    const pt = local(e.clientX, e.clientY);
    const active = drag.active || Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > 5;
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-col]");
    setDrag({ ...drag, x: pt.x, y: pt.y, active, over: (el?.dataset.col as Stage) ?? null });
  };
  const onUp = (c: Candidate) => {
    if (!drag) return;
    if (drag.active) {
      if (drag.over) move(c.id, drag.over);
    } else setSelected((s) => (s === c.id ? null : c.id));
    setDrag(null);
  };

  const ring = { ["--tw-ring-color" as string]: p.ring, ["--tw-ring-offset-color" as string]: p.col } as React.CSSProperties;
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
  const dragged = drag?.active ? items.find((c) => c.id === drag.id) : null;

  const cardBody = (c: Candidate, ghost = false) => (
    <>
      <div className="flex items-start gap-2.5">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-[11.5px] font-semibold text-foreground" style={{ background: c.color }} aria-hidden="true">
          {initials(c.name)}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13px] font-medium">{c.name}</span>
          <span className="block truncate text-[11.5px]" style={{ color: p.faint }}>
            {c.current}
          </span>
        </span>
      </div>
      {c.next && (
        <p className="m-0 mt-2 truncate rounded-md px-2 py-1 text-[11.5px]" style={{ background: p.track, color: p.muted }}>
          {c.next}
        </p>
      )}
      <div className="mt-2.5 flex items-center gap-2 text-[11px]">
        <span className="flex gap-px" aria-label={c.rating ? `${c.rating} of 5` : "Not rated"} role="img">
          {[1, 2, 3, 4, 5].map((i) => (
            <svg key={i} width="10" height="10" viewBox="0 0 24 24" fill={i <= c.rating ? p.star : "none"} stroke={i <= c.rating ? p.star : p.faint} strokeWidth="2" aria-hidden="true">
              <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.5 2.9 1-6.1L3.2 9.5l6.1-.9z" />
            </svg>
          ))}
        </span>
        <span className="truncate" style={{ color: p.faint }}>
          {c.source}
        </span>
        {c.stage !== "hired" && (
          <span className="ml-auto shrink-0 tabular-nums" style={{ color: c.days > 7 ? p.red : p.faint }} title="Days in stage">
            {c.days === 0 ? "new" : `${c.days}d`}
          </span>
        )}
      </div>
      {!ghost && (c.tags?.length ?? 0) > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {c.tags!.map((t) => (
            <span key={t} className="rounded px-1.5 py-px text-[10.5px]" style={{ background: p.track, color: p.muted }}>
              {t}
            </span>
          ))}
        </div>
      )}
    </>
  );

  return (
    <section className={cn("@container relative w-full", className)} style={{ background: p.bg, color: p.text }}>
      <div className="mx-auto max-w-7xl px-4 py-10 @[640px]:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="m-0 text-[12px]" style={{ color: p.faint }}>
              {team}
            </p>
            <h2 className="m-0 mt-0.5 text-[22px] font-semibold tracking-[-0.01em]">{role}</h2>
            <p className="m-0 mt-1 text-[13px]" style={{ color: p.muted }}>
              {total} candidates · {counts[4]} hired of 1 opening
              {stuck > 0 && <span style={{ color: p.red }}> · {stuck} waiting over a week</span>}
            </p>
          </div>
          <label className="flex h-9 w-full items-center gap-2 rounded-lg border px-2.5 focus-within:ring-2 @[640px]:w-60" style={{ borderColor: p.border, background: p.input, color: p.faint, ...ring }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-4.3-4.3" />
            </svg>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search candidates or tags" aria-label="Search candidates" className="h-full min-w-0 flex-1 border-0 bg-transparent text-[13px] outline-none" style={{ color: p.text }} />
          </label>
        </div>

        {/* Funnel */}
        <div className="mt-4 flex h-1.5 gap-0.5 overflow-hidden rounded-full" role="img" aria-label={STAGES.map((s, i) => `${s.label} ${counts[i]}`).join(", ")}>
          {STAGES.map((s, i) => (
            <motion.span key={s.id} className="h-full" initial={false} animate={{ flexGrow: Math.max(counts[i], 0.15) }} transition={{ duration: reduce ? 0 : 0.4 }} style={{ background: s.color, flexBasis: 0 }} />
          ))}
        </div>

        <div ref={boardRef} className="relative mt-4 -mx-4 overflow-x-auto px-4 pb-2 [scrollbar-width:thin] @[640px]:-mx-6 @[640px]:px-6">
          <div className="grid min-w-[880px] grid-cols-5 gap-3">
            {STAGES.map((s, i) => {
              const list = visible.filter((c) => c.stage === s.id);
              const isOver = drag?.active && drag.over === s.id && dragged?.stage !== s.id;
              return (
                <div key={s.id} data-col={s.id} role="group" aria-label={`${s.label}, ${counts[i]} candidates`} className="flex min-h-[420px] flex-col rounded-xl border p-2 transition-colors" style={{ background: isOver ? `color-mix(in srgb, ${s.color} 7.8%, transparent)` : p.col, borderColor: isOver ? `color-mix(in srgb, ${s.color} 53.3%, transparent)` : p.border }}>
                  <div className="flex items-center gap-2 px-1.5 pt-1 pb-2.5">
                    <span className="h-2 w-2 rounded-full" style={{ background: s.color }} />
                    <span className="text-[12.5px] font-semibold">{s.label}</span>
                    <motion.span key={counts[i]} initial={reduce ? false : { scale: 1.4 }} animate={{ scale: 1 }} className="rounded-full px-1.5 text-[11px] tabular-nums" style={{ background: p.track, color: p.muted }}>
                      {counts[i]}
                    </motion.span>
                    {i > 0 && counts[i - 1] + counts[i] > 0 && (
                      <span className="ml-auto text-[10.5px] tabular-nums" style={{ color: p.faint }} title="Share of candidates who reached this stage">
                        {Math.round((STAGES.slice(i).reduce((a, _, j) => a + counts[i + j], 0) / total) * 100)}%
                      </span>
                    )}
                  </div>
                  <ul className="m-0 flex flex-1 list-none flex-col gap-2 p-0">
                    <AnimatePresence initial={false}>
                      {list.map((c) => {
                        const isSel = selected === c.id;
                        const lifted = drag?.active && drag.id === c.id;
                        return (
                          <motion.li key={c.id} layout={reduce ? false : "position"} initial={reduce ? false : { opacity: 0, scale: 0.96 }} animate={{ opacity: lifted ? 0.35 : 1, scale: 1 }} exit={reduce ? undefined : { opacity: 0, scale: 0.96 }} transition={{ duration: 0.2 }}>
                            <div
                              role="button"
                              tabIndex={0}
                              aria-expanded={isSel}
                              aria-label={`${c.name}, ${s.label}`}
                              onPointerDown={(e) => onDown(e, c)}
                              onPointerMove={onMoveP}
                              onPointerUp={() => onUp(c)}
                              onPointerCancel={() => setDrag(null)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === " ") {
                                  e.preventDefault();
                                  setSelected(isSel ? null : c.id);
                                } else if (e.key === "ArrowRight" && e.shiftKey) advance(c);
                              }}
                              className={cn("cursor-grab touch-pan-x touch-pan-y rounded-lg border p-2.5 select-none active:cursor-grabbing", focus)}
                              style={{ background: isSel ? p.cardHover : p.card, borderColor: isSel ? p.ring.replace(/[\d.]+\)$/, "0.35)") : p.border, ...ring }}
                            >
                              {cardBody(c)}
                            </div>
                            <AnimatePresence initial={false}>
                              {isSel && (
                                <motion.div key="act" initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={reduce ? undefined : { height: 0, opacity: 0 }} className="overflow-hidden">
                                  <div className="flex gap-1.5 pt-1.5">
                                    {s.id !== "hired" && (
                                      <button type="button" onClick={() => advance(c)} className={cn("h-7 flex-1 cursor-pointer rounded-md border-0 text-[11.5px] font-medium", focus)} style={{ background: p.on, color: p.onText, ...ring }}>
                                        Move to {STAGES[i + 1].label} →
                                      </button>
                                    )}
                                    <button type="button" onClick={() => reject(c)} className={cn("h-7 cursor-pointer rounded-md border bg-transparent px-2 text-[11.5px] font-medium", focus, s.id === "hired" && "flex-1")} style={{ borderColor: p.border, color: p.red, ...ring }}>
                                      Reject
                                    </button>
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </motion.li>
                        );
                      })}
                    </AnimatePresence>
                    {list.length === 0 && (
                      <li className="grid flex-1 place-items-center rounded-lg border border-dashed text-[11.5px]" style={{ borderColor: p.border, color: p.faint }}>
                        {q ? "No matches" : "Drop candidates here"}
                      </li>
                    )}
                  </ul>
                </div>
              );
            })}
          </div>
          {dragged && drag && (
            <div className="pointer-events-none absolute top-0 left-0 z-20 rounded-lg border p-2.5 " style={{ width: drag.w, transform: `translate(${drag.x - drag.offX}px, ${drag.y - drag.offY}px) rotate(2deg)`, background: p.cardHover, borderColor: p.ring.replace(/[\d.]+\)$/, "0.4)"), color: p.text }} aria-hidden="true">
              {cardBody(dragged, true)}
            </div>
          )}
        </div>
        <p className="m-0 mt-2 text-[11.5px]" style={{ color: p.faint }}>
          Drag cards between stages, or select one and use Move to. Shift + → also advances a focused card.
        </p>
      </div>
      <AnimatePresence>
        {toast && (
          <motion.div key={toast.text} role="status" initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0 }} className="absolute bottom-5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-3 rounded-full border py-1.5 pr-1.5 pl-3.5 text-[12.5px] whitespace-nowrap " style={{ background: p.card, borderColor: p.border }}>
            {toast.text}
            {toast.undo && (
              <button
                type="button"
                onClick={() => {
                  setItems(toast.undo!);
                  setToast(null);
                }}
                className={cn("h-6 cursor-pointer rounded-full border-0 px-2.5 text-[12px] font-medium", focus)}
                style={{ background: p.on, color: p.onText, ...ring }}
              >
                Undo
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

export default HiringPipelineBoard;
