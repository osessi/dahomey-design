"use client";

/**
 * Card Heading, from ReactFrame (https://reactframe.com).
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

export interface CardHeadingProps {
  author?: { name: string; role: string; avatar?: string };
  post?: string;
  metric?: { title: string; description: string; periods: { id: string; label: string; values: number[]; total: string; delta: string }[] };
  setting?: { title: string; description: string; enabled: boolean };
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 62%, transparent)", faint: "color-mix(in srgb, var(--foreground) 36%, transparent)", card: "var(--surface-1)", border: "color-mix(in srgb, var(--foreground) 9%, transparent)", chip: "color-mix(in srgb, var(--foreground) 6%, transparent)", hover: "color-mix(in srgb, var(--foreground) 4%, transparent)", input: "var(--surface-1)", on: "var(--foreground)", onText: "var(--background)", green: "var(--brand-3)", accent: "var(--primary)", ring: "color-mix(in srgb, var(--foreground) 60%, transparent)", pop: "var(--surface-2)", shadow: "var(--foreground) 80%, transparent)", bar: "color-mix(in srgb, var(--foreground) 14%, transparent)" },
  light: { bg: "var(--background)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 62%, transparent)", faint: "color-mix(in srgb, var(--foreground) 40%, transparent)", card: "var(--surface-1)", border: "color-mix(in srgb, var(--foreground) 9%, transparent)", chip: "color-mix(in srgb, var(--foreground) 5%, transparent)", hover: "color-mix(in srgb, var(--foreground) 3%, transparent)", input: "var(--background)", on: "var(--foreground)", onText: "var(--background)", green: "var(--brand-3)", accent: "var(--primary)", ring: "color-mix(in srgb, var(--foreground) 50%, transparent)", pop: "var(--surface-1)", shadow: "var(--foreground) 25%, transparent)", bar: "color-mix(in srgb, var(--foreground) 12%, transparent)" },
};

const DEFAULT_METRIC = {
  title: "Revenue",
  description: "Net of refunds and taxes",
  periods: [
    { id: "7d", label: "Last 7 days", values: [42, 55, 38, 61, 70, 52, 78], total: "$48,210", delta: "+12.4%" },
    { id: "30d", label: "Last 30 days", values: [30, 44, 52, 40, 58, 66, 49, 72, 61, 80, 74, 88], total: "$186,940", delta: "+8.1%" },
    { id: "12m", label: "Last 12 months", values: [40, 48, 45, 52, 60, 58, 66, 70, 68, 76, 82, 90], total: "$2.1M", delta: "+31.6%" },
  ],
};

export function CardHeading({ author = { name: "Aïcha Bello", role: "Design lead", avatar: "/demo-media/avatars/bot-orb.webp" }, post = "Shipped the new onboarding flow today. Activation is up 18% in the first cohort, and support tickets about setup dropped by a third. Huge thanks to everyone who tested it.", metric = DEFAULT_METRIC, setting = { title: "Weekly digest", description: "A Monday email with what changed in your workspace.", enabled: true }, theme: themeProp, className }: CardHeadingProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [following, setFollowing] = React.useState(false);
  const [menu, setMenu] = React.useState<"post" | "period" | null>(null);
  const [pinned, setPinned] = React.useState(false);
  const [hidden, setHidden] = React.useState(false);
  const [toast, setToast] = React.useState<string | null>(null);
  const [period, setPeriod] = React.useState(metric.periods[0].id);
  const [enabled, setEnabled] = React.useState(setting.enabled);
  const [expanded, setExpanded] = React.useState(true);
  const [day, setDay] = React.useState("Monday");
  // Toasts clear themselves; no ref needed, so handlers that show one can be built during render.
  React.useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 1800);
    return () => clearTimeout(t);
  }, [toast]);
  React.useEffect(() => {
    if (!menu) return;
    const down = (e: MouseEvent) => !(e.target as HTMLElement).closest("[data-menu]") && setMenu(null);
    const key = (e: KeyboardEvent) => e.key === "Escape" && setMenu(null);
    document.addEventListener("mousedown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("mousedown", down);
      document.removeEventListener("keydown", key);
    };
  }, [menu]);

  const say = (t: string) => setToast(t);
  const per = metric.periods.find((x) => x.id === period) ?? metric.periods[0];
  const max = Math.max(...per.values);

  const ring = { ["--tw-ring-color" as string]: p.ring, ["--tw-ring-offset-color" as string]: p.card } as React.CSSProperties;
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
  const card = "relative rounded-xl border";
  const menuBox = (children: React.ReactNode, label: string) => (
    <motion.div initial={reduce ? false : { opacity: 0, y: -4, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={reduce ? undefined : { opacity: 0, y: -4 }} transition={{ duration: 0.14 }} className="absolute right-0 z-20 mt-1.5 w-48 origin-top-right rounded-xl border p-1.5" style={{ background: p.pop, borderColor: p.border, boxShadow: p.shadow }} role="menu" aria-label={label}>
      {children}
    </motion.div>
  );
  const menuItem = (label: string, onClick: () => void, danger = false, checked?: boolean) => (
    <button
      key={label}
      type="button"
      role={checked === undefined ? "menuitem" : "menuitemradio"}
      aria-checked={checked}
      onClick={() => {
        onClick();
        setMenu(null);
      }}
      className={cn("flex w-full cursor-pointer items-center justify-between rounded-lg border-0 bg-transparent px-2.5 py-1.5 text-left text-[13px] hover:bg-[var(--ch-h)]", focus)}
      style={{ color: danger ? "var(--destructive)" : p.text, ["--ch-h" as string]: p.hover, ...ring }}
    >
      {label}
      {checked && (
        <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m3 8.5 3 3 7-7" />
        </svg>
      )}
    </button>
  );

  return (
    <section className={cn("@container w-full", className)} style={{ background: p.bg, color: p.text }}>
      <div className="relative mx-auto max-w-6xl px-4 py-10 @[640px]:px-6 @[640px]:py-14">
        <div className="grid items-start gap-4 @[900px]:grid-cols-3">
          {/* 1 · Person heading */}
          <AnimatePresence initial={false} mode="popLayout">
            {hidden ? (
              <motion.div key="hidden" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center justify-between gap-3 rounded-xl border border-dashed px-5 py-4 text-[13px]" style={{ borderColor: p.border, color: p.muted }}>
                Post hidden from your feed.
                <button type="button" onClick={() => setHidden(false)} className={cn("cursor-pointer rounded border-0 bg-transparent text-[13px] font-medium underline-offset-2 hover:underline", focus)} style={{ color: p.text, ...ring }}>
                  Undo
                </button>
              </motion.div>
            ) : (
              <motion.article key="post" initial={reduce ? false : { opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={reduce ? undefined : { opacity: 0, scale: 0.98 }} className={card} style={{ background: p.card, borderColor: p.border }} aria-labelledby={`${uid}-a`}>
                <header className="flex items-center gap-3 border-b px-5 py-4" style={{ borderColor: p.border }}>
                  {author.avatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={author.avatar} alt="" className="h-10 w-10 rounded-full object-cover" />
                  ) : (
                    <span className="flex h-10 w-10 items-center justify-center rounded-full text-[13px] font-semibold" style={{ background: p.chip }}>
                      {author.name[0]}
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <h3 id={`${uid}-a`} className="m-0 flex min-w-0 items-center gap-1.5 text-[14px] font-semibold">
                      <span className="min-w-0 truncate">{author.name}</span>
                      <AnimatePresence>
                        {pinned && (
                          <motion.span initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} exit={reduce ? undefined : { scale: 0 }} className="shrink-0 rounded px-1 text-[10.5px] font-semibold" style={{ background: p.chip, color: p.accent }}>
                            Pinned
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </h3>
                    <p className="m-0 text-[12px]" style={{ color: p.faint }}>
                      {author.role} · 2h ago
                    </p>
                  </div>
                  <button type="button" aria-pressed={following} onClick={() => setFollowing((f) => !f)} className={cn("relative h-8 cursor-pointer overflow-hidden rounded-full border px-3 text-[12.5px] font-medium", focus)} style={{ borderColor: following ? p.border : "transparent", background: following ? "transparent" : p.on, color: following ? p.text : p.onText, ...ring }}>
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span key={String(following)} className="block" initial={reduce ? false : { y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={reduce ? undefined : { y: -10, opacity: 0 }} transition={{ duration: 0.14 }}>
                        {following ? "Following" : "Follow"}
                      </motion.span>
                    </AnimatePresence>
                  </button>
                  <div className="relative" data-menu>
                    <button type="button" aria-label="Post options" aria-haspopup="menu" aria-expanded={menu === "post"} onClick={() => setMenu(menu === "post" ? null : "post")} className={cn("flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent", focus)} style={{ color: p.muted, ...ring }}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <circle cx="5" cy="12" r="1.8" />
                        <circle cx="12" cy="12" r="1.8" />
                        <circle cx="19" cy="12" r="1.8" />
                      </svg>
                    </button>
                    <AnimatePresence>
                      {menu === "post" &&
                        menuBox(
                          <>
                            {menuItem(pinned ? "Unpin" : "Pin to profile", () => setPinned((x) => !x))}
                            {menuItem("Copy link", () => {
                              navigator.clipboard?.writeText("https://example.com/posts/onboarding-flow").catch(() => {});
                              say("Link copied");
                            })}
                            {menuItem("Hide post", () => setHidden(true), true)}
                          </>,
                          "Post options",
                        )}
                    </AnimatePresence>
                  </div>
                </header>
                <p className="m-0 px-5 py-4 text-[14px] leading-[1.6]" style={{ color: p.muted }}>
                  {post}
                </p>
              </motion.article>
            )}
          </AnimatePresence>

          {/* 2 · Title, description and controls */}
          <article className={card} style={{ background: p.card, borderColor: p.border }} aria-labelledby={`${uid}-m`}>
            <header className="flex items-start justify-between gap-3 border-b px-5 py-4" style={{ borderColor: p.border }}>
              <div className="min-w-0">
                <h3 id={`${uid}-m`} className="m-0 text-[14px] font-semibold">
                  {metric.title}
                </h3>
                <p className="m-0 mt-0.5 text-[12.5px]" style={{ color: p.faint }}>
                  {metric.description}
                </p>
              </div>
              <div className="relative" data-menu>
                <button type="button" aria-haspopup="menu" aria-expanded={menu === "period"} onClick={() => setMenu(menu === "period" ? null : "period")} className={cn("flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border bg-transparent px-2.5 text-[12.5px] whitespace-nowrap", focus)} style={{ borderColor: p.border, color: p.text, ...ring }}>
                  {per.label}
                  <motion.svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" animate={{ rotate: menu === "period" ? 180 : 0 }} aria-hidden="true">
                    <path d="m4 6 4 4 4-4" />
                  </motion.svg>
                </button>
                <AnimatePresence>{menu === "period" && menuBox(<>{metric.periods.map((x) => menuItem(x.label, () => setPeriod(x.id), false, x.id === period))}</>, "Period")}</AnimatePresence>
              </div>
            </header>
            <div className="px-5 py-4">
              <div className="flex items-baseline gap-2">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span key={per.total} className="text-[26px] font-semibold tracking-[-0.02em] tabular-nums" initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: -6 }} transition={{ duration: 0.16 }}>
                    {per.total}
                  </motion.span>
                </AnimatePresence>
                <span className="text-[12.5px] font-semibold" style={{ color: p.green }}>
                  {per.delta}
                </span>
              </div>
              <div className="mt-4 flex h-20 items-end gap-1" role="img" aria-label={`${metric.title} ${per.label}: ${per.total}, ${per.delta}`}>
                {per.values.map((v, i) => (
                  <motion.span key={`${period}-${i}`} className="flex-1 rounded-t" style={{ background: i === per.values.length - 1 ? p.accent : p.bar }} initial={reduce ? false : { height: 0 }} animate={{ height: `${(v / max) * 100}%` }} transition={{ duration: 0.4, delay: reduce ? 0 : i * 0.025 }} />
                ))}
              </div>
            </div>
            <footer className="border-t px-5 py-3" style={{ borderColor: p.border }}>
              <a href="#" onClick={(e) => e.preventDefault()} className={cn("group inline-flex items-center gap-1 rounded text-[12.5px] font-medium no-underline", focus)} style={{ color: p.text, ...ring }}>
                View report
                <span className="transition-transform group-hover:translate-x-0.5" aria-hidden="true">
                  →
                </span>
              </a>
            </footer>
          </article>

          {/* 3 · Heading with a switch and collapse */}
          <article className={card} style={{ background: p.card, borderColor: p.border }} aria-labelledby={`${uid}-s`}>
            <header className="flex items-start gap-3 px-5 py-4">
              <div className="min-w-0 flex-1">
                <h3 id={`${uid}-s`} className="m-0 text-[14px] font-semibold">
                  {setting.title}
                </h3>
                <p className="m-0 mt-0.5 text-[12.5px]" style={{ color: p.faint }}>
                  {setting.description}
                </p>
              </div>
              <button type="button" role="switch" aria-checked={enabled} aria-labelledby={`${uid}-s`} onClick={() => setEnabled((e) => !e)} className={cn("relative mt-0.5 h-5 w-9 shrink-0 cursor-pointer rounded-full border-0 transition-colors", focus)} style={{ background: enabled ? p.green : p.chip, ...ring }}>
                <motion.span className="absolute top-0.5 h-4 w-4 rounded-full" style={{ background: enabled ? "var(--surface-1)" : p.faint }} initial={false} animate={{ left: enabled ? 18 : 2 }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 600, damping: 34 }} />
              </button>
              <button type="button" aria-label={expanded ? "Collapse" : "Expand"} aria-expanded={expanded} aria-controls={`${uid}-sbody`} onClick={() => setExpanded((x) => !x)} className={cn("-mt-1 flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent", focus)} style={{ color: p.faint, ...ring }}>
                <motion.svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" animate={{ rotate: expanded ? 180 : 0 }} aria-hidden="true">
                  <path d="m4 6 4 4 4-4" />
                </motion.svg>
              </button>
            </header>
            <AnimatePresence initial={false}>
              {expanded && (
                <motion.div id={`${uid}-sbody`} initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={reduce ? undefined : { height: 0, opacity: 0 }} transition={{ duration: 0.22 }} className="overflow-hidden">
                  <motion.fieldset className="m-0 border-0 border-t px-5 py-4" style={{ borderColor: p.border }} animate={{ opacity: enabled ? 1 : 0.4 }} disabled={!enabled}>
                    <legend className="sr-only">Digest options</legend>
                    <p className="m-0 mb-2 text-[12.5px]" style={{ color: p.muted }}>
                      Send on
                    </p>
                    <div role="radiogroup" aria-label="Send on" className="flex flex-wrap gap-1.5">
                      {["Monday", "Wednesday", "Friday"].map((d) => (
                        <button key={d} type="button" role="radio" aria-checked={day === d} onClick={() => setDay(d)} className={cn("h-8 cursor-pointer rounded-full border px-3 text-[12.5px] disabled:cursor-not-allowed", focus)} style={{ borderColor: day === d ? p.text : p.border, background: day === d ? p.chip : "transparent", color: day === d ? p.text : p.muted, ...ring }}>
                          {d}
                        </button>
                      ))}
                    </div>
                    <p className="m-0 mt-3 text-[12px]" style={{ color: p.faint }} aria-live="polite">
                      {enabled ? `Next digest: ${day} at 9:00` : "Digest is off."}
                    </p>
                  </motion.fieldset>
                </motion.div>
              )}
            </AnimatePresence>
          </article>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center px-4" aria-live="polite">
          <AnimatePresence>
            {toast && (
              <motion.div initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: 6 }} className="rounded-full px-4 py-2 text-[13px] font-medium " style={{ background: p.on, color: p.onText }}>
                {toast}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

export default CardHeading;
