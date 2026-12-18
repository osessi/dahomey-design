"use client";

/**
 * Stacked List, from ReactFrame (https://reactframe.com).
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

export interface StackedContact {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  avatar?: string;
  lastContact: string;
  tags?: string[];
}

export interface StackedListProps {
  title?: string;
  contacts?: StackedContact[];
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 62%, transparent)", faint: "color-mix(in srgb, var(--foreground) 36%, transparent)", card: "var(--surface-1)", head: "var(--surface-1)", border: "color-mix(in srgb, var(--foreground) 8%, transparent)", chip: "color-mix(in srgb, var(--foreground) 6%, transparent)", hover: "color-mix(in srgb, var(--foreground) 3.5%, transparent)", sel: "color-mix(in srgb, var(--foreground) 6%, transparent)", on: "var(--foreground)", onText: "var(--background)", accent: "var(--primary)", ring: "color-mix(in srgb, var(--foreground) 60%, transparent)" },
  light: { bg: "var(--background)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 62%, transparent)", faint: "color-mix(in srgb, var(--foreground) 40%, transparent)", card: "var(--surface-1)", head: "var(--background)", border: "color-mix(in srgb, var(--foreground) 8%, transparent)", chip: "color-mix(in srgb, var(--foreground) 5%, transparent)", hover: "color-mix(in srgb, var(--foreground) 2.5%, transparent)", sel: "color-mix(in srgb, var(--foreground) 4%, transparent)", on: "var(--foreground)", onText: "var(--background)", accent: "var(--primary)", ring: "color-mix(in srgb, var(--foreground) 50%, transparent)" },
};

const NAMES: [string, string, string?][] = [
  ["Aminata Adjaho", "Halcyon", "/demo-media/avatars/bot-capsule.webp"],
  ["Didier Fanou", "Kestrel"],
  ["Florence Akpo", "Lumen", "/demo-media/avatars/bot-monitor.webp"],
  ["Wilfried Padonou", "Oakline"],
  ["Koffi Houngbo", "Atlantique", "/demo-media/avatars/bot-cube.webp"],
  ["Nadia Bello", "Fieldnote"],
  ["Carine Bello", "Copperleaf", "/demo-media/avatars/bot-android.webp"],
  ["Josué Houngbo", "Tessellate"],
  ["Yasmine Padonou", "Halcyon", "/demo-media/avatars/bot-drone.webp"],
  ["Mathilde Hountondji", "Brightline"],
  ["Cyrille Houngbo", "Kestrel"],
  ["Aïcha Bello", "Atlantique", "/demo-media/avatars/bot-orb.webp"],
  ["Arnaud Tchibozo", "Oakline"],
  ["Awa Hountondji", "Atlantique", "/demo-media/avatars/bot-kinetic.webp"],
  ["Solange Hounsa", "Morrow Labs", "/demo-media/avatars/bot-cube.webp"],
  ["Constant Codjia", "Atlantique", "/demo-media/avatars/bot-orb.webp"],
  ["Yao Tchibozo", "Halcyon", "/demo-media/avatars/bot-monitor.webp"],
  ["Diane Adjaho", "Lumen"],
  ["Habib Fanou", "Brightline", "/demo-media/avatars/bot-blob.webp"],
  ["Moussa Codjia", "Fieldnote"],
  ["Adjoa Tchibozo", "Atlantique", "/demo-media/avatars/bot-android.webp"],
  ["Noël Akpo", "Tessellate"],
  ["Patricia Padonou", "Copperleaf"],
];
const DEFAULT_CONTACTS: StackedContact[] = NAMES.map(([name, company, avatar], i) => ({
  id: String(i + 1),
  name,
  company,
  avatar,
  email: `${name.split(" ")[0].toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")}@${company.toLowerCase().replace(/\s/g, "")}.com`,
  phone: `+49 30 5550 ${String(200 + i * 7).padStart(3, "0")}`,
  lastContact: ["Today", "Yesterday", "3 days ago", "Last week", "2 weeks ago", "Last month"][i % 6],
  tags: [["Customer"], ["Lead"], ["Partner"], ["Customer", "VIP"], ["Lead"], []][i % 6],
}));
const TAG_COLOR: Record<string, string> = { Customer: "var(--brand-3)", Lead: "var(--primary)", Partner: "var(--brand-2)", VIP: "var(--primary)" };

export function StackedList({ title = "Contacts", contacts = DEFAULT_CONTACTS, theme: themeProp, className }: StackedListProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId().replace(/:/g, "");
  const [q, setQ] = React.useState("");
  const [open, setOpen] = React.useState<string | null>(null);
  const [activeLetter, setActiveLetter] = React.useState<string | null>(null);
  const scroller = React.useRef<HTMLDivElement>(null);
  const jumpTarget = React.useRef<string | null>(null);

  const query = q.trim().toLowerCase();
  const filtered = contacts.filter((c) => !query || `${c.name} ${c.company} ${c.email}`.toLowerCase().includes(query)).sort((a, b) => a.name.localeCompare(b.name));
  const groups: { letter: string; items: StackedContact[] }[] = [];
  filtered.forEach((c) => {
    const l = c.name[0].toUpperCase();
    const g = groups[groups.length - 1];
    if (g?.letter === l) g.items.push(c);
    else groups.push({ letter: l, items: [c] });
  });
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  const has = new Set(groups.map((g) => g.letter));

  const jump = (l: string) => {
    const el = scroller.current?.querySelector<HTMLElement>(`#${uid}-${l}`);
    if (!el || !scroller.current) return;
    jumpTarget.current = l;
    scroller.current.scrollTo({ top: el.offsetTop, behavior: reduce ? "auto" : "smooth" });
    setActiveLetter(l);
  };
  const onScroll = () => {
    const sc = scroller.current;
    if (!sc) return;
    const atBottom = sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 2;
    // While a letter jump scrolls the list, ignore the letters passed on the way.
    if (jumpTarget.current) {
      const t = sc.querySelector<HTMLElement>(`#${uid}-${jumpTarget.current}`);
      if (atBottom || !t || Math.abs(t.offsetTop - sc.scrollTop) <= 4) jumpTarget.current = null;
      return;
    }
    let cur: string | null = null;
    for (const g of groups) {
      const el = sc.querySelector<HTMLElement>(`#${uid}-${g.letter}`);
      if (el && el.offsetTop - sc.scrollTop <= 4) cur = g.letter;
    }
    // At the very bottom the last sections can't reach the top: keep the current letter if it is on screen.
    if (atBottom) {
      setActiveLetter((prev) => {
        const el = prev ? sc.querySelector<HTMLElement>(`#${uid}-${prev}`) : null;
        return el && el.offsetTop - sc.scrollTop < sc.clientHeight ? prev : (groups[groups.length - 1]?.letter ?? null);
      });
      return;
    }
    setActiveLetter(cur ?? groups[0]?.letter ?? null);
  };
  const moveFocus = (e: React.KeyboardEvent<HTMLButtonElement>, dir: 1 | -1) => {
    const all = Array.from(scroller.current?.querySelectorAll<HTMLButtonElement>("[data-row]") ?? []);
    const i = all.indexOf(e.currentTarget);
    const next = all[i + dir];
    if (next) {
      e.preventDefault();
      next.focus();
      next.scrollIntoView({ block: "nearest" });
    }
  };

  const ring = { ["--tw-ring-color" as string]: p.ring, ["--tw-ring-offset-color" as string]: p.card } as React.CSSProperties;
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
  const current = activeLetter && has.has(activeLetter) ? activeLetter : groups[0]?.letter;

  return (
    <section className={cn("@container w-full", className)} style={{ background: p.bg, color: p.text }}>
      <div className="mx-auto max-w-3xl px-4 py-10 @[640px]:px-6 @[640px]:py-14">
        <div className="overflow-hidden rounded-xl border" style={{ background: p.card, borderColor: p.border }}>
          <div className="flex items-center justify-between gap-3 border-b p-4" style={{ borderColor: p.border }}>
            <h2 className="m-0 text-[17px] font-semibold tracking-[-0.01em]">
              {title} <span className="text-[13px] font-normal tabular-nums" style={{ color: p.faint }}>{filtered.length}</span>
            </h2>
            <label className="relative w-48 @[560px]:w-60">
              <span className="sr-only">Search contacts</span>
              <svg className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" style={{ color: p.faint }}>
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input
                type="search"
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setActiveLetter(null);
                  scroller.current?.scrollTo({ top: 0 });
                }} placeholder="Search" className={cn("h-9 w-full rounded-lg border pr-3 pl-8 text-[13px]", focus)} style={{ borderColor: p.border, background: "transparent", color: p.text, ...ring }} />
            </label>
          </div>
          <div className="relative flex">
            <div ref={scroller} onScroll={onScroll} className="relative h-[520px] min-w-0 flex-1 overflow-y-auto" role="region" aria-label={`${title} list`} tabIndex={-1}>
              {groups.map((g) => (
                <section key={g.letter} id={`${uid}-${g.letter}`} aria-labelledby={`${uid}-h-${g.letter}`}>
                  <h3 id={`${uid}-h-${g.letter}`} className="sticky top-0 z-10 m-0 border-y px-5 py-1.5 text-[12px] font-semibold " style={{ background: `color-mix(in srgb, ${p.head} 90.2%, transparent)`, borderColor: p.border, color: current === g.letter ? p.accent : p.faint }}>
                    {g.letter}
                  </h3>
                  <ul className="m-0 list-none p-0">
                    {g.items.map((c) => {
                      const isOpen = open === c.id;
                      return (
                        <li key={c.id} className="border-b last:border-b-0" style={{ borderColor: p.border }}>
                          <button
                            type="button"
                            data-row
                            aria-expanded={isOpen}
                            aria-controls={`${uid}-d-${c.id}`}
                            onClick={() => setOpen(isOpen ? null : c.id)}
                            onKeyDown={(e) => {
                              if (e.key === "ArrowDown") moveFocus(e, 1);
                              if (e.key === "ArrowUp") moveFocus(e, -1);
                            }}
                            className={cn("flex w-full cursor-pointer items-center gap-3 border-0 px-5 py-3 text-left transition-colors hover:bg-[var(--sl-h)]", focus, "focus-visible:ring-inset")}
                            style={{ background: isOpen ? p.sel : "transparent", color: p.text, ["--sl-h" as string]: p.hover, ...ring }}
                          >
                            {c.avatar ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={c.avatar} alt="" className="h-10 w-10 shrink-0 rounded-full object-cover" />
                            ) : (
                              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold" style={{ background: p.chip, color: p.muted }} aria-hidden="true">
                                {c.name
                                  .split(" ")
                                  .map((w) => w[0])
                                  .join("")}
                              </span>
                            )}
                            <span className="min-w-0 flex-1">
                              <span className="flex items-center gap-2">
                                <span className="truncate text-[14px] font-medium">{c.name}</span>
                                {c.tags?.map((t) => (
                                  <span key={t} className="hidden rounded px-1.5 text-[10.5px] font-medium @[480px]:inline" style={{ background: p.chip, color: TAG_COLOR[t] ?? p.muted }}>
                                    {t}
                                  </span>
                                ))}
                              </span>
                              <span className="block truncate text-[12.5px]" style={{ color: p.faint }}>
                                {c.company} · {c.email}
                              </span>
                            </span>
                            <span className="hidden shrink-0 text-[12px] @[560px]:block" style={{ color: p.faint }}>
                              {c.lastContact}
                            </span>
                            <motion.svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="shrink-0" style={{ color: p.faint }} animate={{ rotate: isOpen ? 90 : 0 }} aria-hidden="true">
                              <path d="m6 3 5 5-5 5" />
                            </motion.svg>
                          </button>
                          <AnimatePresence initial={false}>
                            {isOpen && (
                              <motion.div id={`${uid}-d-${c.id}`} initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={reduce ? undefined : { height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden" style={{ background: p.sel }}>
                                <div className="flex flex-wrap items-center gap-2 px-5 pb-4 pl-[72px]">
                                  <a href={`mailto:${c.email}`} className={cn("flex h-8 items-center gap-1.5 rounded-lg border px-3 text-[12.5px] no-underline", focus)} style={{ borderColor: p.border, color: p.text, ...ring }}>
                                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                      <path d="M3 7l9 6 9-6M4 5h16v14H4z" />
                                    </svg>
                                    Email
                                  </a>
                                  <a href={`tel:${c.phone.replace(/\s/g, "")}`} className={cn("flex h-8 items-center gap-1.5 rounded-lg border px-3 text-[12.5px] no-underline", focus)} style={{ borderColor: p.border, color: p.text, ...ring }}>
                                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                      <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />
                                    </svg>
                                    {c.phone}
                                  </a>
                                  <span className="text-[12px]" style={{ color: p.faint }}>
                                    Last contact: {c.lastContact}
                                  </span>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
              {groups.length === 0 && (
                <p className="m-0 px-6 py-16 text-center text-[13.5px]" style={{ color: p.muted }}>
                  No contacts match “{q}”.
                </p>
              )}
            </div>
            {/* A–Z index */}
            <nav aria-label="Jump to letter" className="flex w-7 shrink-0 flex-col items-center justify-center border-l py-2" style={{ borderColor: p.border }}>
              {letters.map((l) => (
                <button key={l} type="button" disabled={!has.has(l)} onClick={() => jump(l)} aria-label={`Jump to ${l}`} aria-current={current === l ? "true" : undefined} className={cn("relative flex h-[18px] w-6 cursor-pointer items-center justify-center rounded border-0 bg-transparent p-0 text-[10px] font-semibold disabled:cursor-default", focus)} style={{ color: current === l ? p.onText : has.has(l) ? p.muted : p.faint, opacity: has.has(l) ? 1 : 0.35, ...ring }}>
                  {current === l && <motion.span layoutId={`${uid}-letter`} className="absolute inset-0 rounded" style={{ background: p.accent }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 38 }} />}
                  <span className="relative">{l}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>
      </div>
    </section>
  );
}

export default StackedList;
