"use client";

/**
 * Open Roles Board Section, from ReactFrame (https://reactframe.com).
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

export type WorkMode = "Remote" | "Hybrid" | "On-site";

export interface OpenRole {
  id: string;
  title: string;
  department: string;
  location: string;
  mode: WorkMode;
  type?: string;
  salary?: string;
  /** Shown when the row is opened. */
  summary?: string;
  highlights?: string[];
  /** ISO date the role was posted; roles from the last 7 days get a New badge. */
  posted?: string;
  href?: string;
}

export interface OpenRolesBoardProps {
  eyebrow?: string;
  title?: string;
  description?: string;
  roles?: OpenRole[];
  /** Today as YYYY-MM-DD, used for the New badge. Defaults to the newest posted date. */
  today?: string;
  /** "Get notified" form under the list. Return a promise; a rejection shows an error. Pass null to hide it. */
  onNotify?: ((email: string, departments: string[]) => void | Promise<void>) | null;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 60%, transparent)", faint: "color-mix(in srgb, var(--foreground) 38%, transparent)", card: "var(--surface-1)", border: "color-mix(in srgb, var(--foreground) 10%, transparent)", chip: "color-mix(in srgb, var(--foreground) 5%, transparent)", field: "color-mix(in srgb, var(--foreground) 4%, transparent)", on: "var(--foreground)", onText: "var(--background)", ok: "var(--brand-3)", error: "var(--destructive)", ring: "color-mix(in srgb, var(--foreground) 60%, transparent)" },
  light: { bg: "var(--background)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 60%, transparent)", faint: "color-mix(in srgb, var(--foreground) 40%, transparent)", card: "var(--surface-1)", border: "color-mix(in srgb, var(--foreground) 10%, transparent)", chip: "color-mix(in srgb, var(--foreground) 4%, transparent)", field: "var(--surface-1)", on: "var(--foreground)", onText: "var(--background)", ok: "var(--brand-3)", error: "var(--destructive)", ring: "color-mix(in srgb, var(--foreground) 50%, transparent)" },
};

const DEFAULT_ROLES: OpenRole[] = [
  { id: "pe-editor", title: "Senior Product Engineer, Editor", department: "Engineering", location: "Europe", mode: "Remote", type: "Full-time", salary: "€82k–€118k", posted: "2026-10-28", summary: "Build the real-time editor thousands of teams write their plans in.", highlights: ["TypeScript and React", "Real-time or offline sync experience", "4h overlap with UTC+0 to UTC+3"], href: "#" },
  { id: "be-sync", title: "Backend Engineer, Sync", department: "Engineering", location: "Berlin", mode: "Hybrid", type: "Full-time", salary: "€90k–€115k", posted: "2026-10-30", summary: "Make edits merge cleanly when people reconnect after a train ride.", highlights: ["Go or Rust", "Distributed systems", "Two days a week in Berlin"], href: "#" },
  { id: "sre", title: "Site Reliability Engineer", department: "Engineering", location: "Europe", mode: "Remote", type: "Full-time", salary: "€85k–€110k", posted: "2026-10-12", summary: "Keep 99.95% uptime boring.", highlights: ["Kubernetes", "On-call one week in six"], href: "#" },
  { id: "pd-editor", title: "Product Designer, Editor", department: "Design", location: "Lisbon", mode: "Hybrid", type: "Full-time", salary: "€70k–€92k", posted: "2026-10-21", summary: "Design the blocks, menus and shortcuts people use all day.", highlights: ["Interaction design", "Prototyping in code is a plus"], href: "#" },
  { id: "brand", title: "Brand Designer", department: "Design", location: "Berlin", mode: "On-site", type: "Contract, 6 months", salary: "€550 a day", posted: "2026-10-31", summary: "Shape the launch of our mobile app.", highlights: ["Motion and type", "A portfolio of launches"], href: "#" },
  { id: "pmm", title: "Product Marketing Manager", department: "Marketing", location: "New York", mode: "Hybrid", type: "Full-time", salary: "$130k–$155k", posted: "2026-10-05", summary: "Tell the story of every release, from the spec to the launch post.", highlights: ["B2B SaaS launches", "Writing samples"], href: "#" },
  { id: "ae", title: "Account Executive, Mid-market", department: "Sales", location: "New York", mode: "On-site", type: "Full-time", salary: "$95k base + commission", posted: "2026-09-29", summary: "Help 100 to 1,000 person teams move their planning to Atlantique.", highlights: ["SaaS sales, 3+ years", "Consultative selling"], href: "#" },
  { id: "support", title: "Customer Support Specialist", department: "Support", location: "Singapore", mode: "Hybrid", type: "Full-time", salary: "S$62k–S$78k", posted: "2026-10-26", summary: "Answer customers in Asia Pacific and turn their feedback into fixes.", highlights: ["Clear writing", "English, Mandarin a plus"], href: "#" },
];

const MODES: WorkMode[] = ["Remote", "Hybrid", "On-site"];
const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);

export function OpenRolesBoard({
  eyebrow = "Careers",
  title = "Open roles",
  description = "We hire slowly and on purpose. Every role lists its pay range, and everyone who applies hears back within a week.",
  roles = DEFAULT_ROLES,
  today,
  onNotify,
  theme: themeProp,
  className,
}: OpenRolesBoardProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [dept, setDept] = React.useState("All");
  const [modes, setModes] = React.useState<WorkMode[]>([]);
  const [q, setQ] = React.useState("");
  const [open, setOpen] = React.useState<string | null>(null);
  const [email, setEmail] = React.useState("");
  const [notify, setNotify] = React.useState<"idle" | "loading" | "done" | "error">("idle");
  const [emailErr, setEmailErr] = React.useState(false);
  const ref = today ?? roles.reduce((m, r) => (r.posted && r.posted > m ? r.posted : m), "0000-00-00");
  const depts = ["All", ...Array.from(new Set(roles.map((r) => r.department)))];
  const query = q.trim().toLowerCase();
  const matchesBase = (r: OpenRole) => (modes.length === 0 || modes.includes(r.mode)) && (!query || `${r.title} ${r.department} ${r.location} ${r.mode}`.toLowerCase().includes(query));
  const list = roles.filter((r) => (dept === "All" || r.department === dept) && matchesBase(r));
  const grouped = Array.from(new Set(list.map((r) => r.department))).map((d) => ({ d, items: list.filter((r) => r.department === d) }));
  const ring = { ["--tw-ring-color" as string]: p.ring, ["--tw-ring-offset-color" as string]: p.bg } as React.CSSProperties;
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
  const filtered = dept !== "All" || modes.length > 0 || !!query;
  const clear = () => {
    setDept("All");
    setModes([]);
    setQ("");
  };

  const submitNotify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setEmailErr(true);
    setNotify("loading");
    try {
      await onNotify?.(email.trim(), dept === "All" ? [] : [dept]);
      setNotify("done");
    } catch {
      setNotify("error");
    }
  };

  return (
    <section className={cn("@container w-full", className)} style={{ background: p.bg, color: p.text }}>
      <div className="mx-auto max-w-5xl px-6 py-20 @[640px]:py-24">
        <div className="flex flex-col gap-6 @[760px]:flex-row @[760px]:items-end @[760px]:justify-between">
          <div>
            {eyebrow && <p className="m-0 text-[13px] font-medium tracking-[0.12em] uppercase" style={{ color: p.faint }}>{eyebrow}</p>}
            <h2 className="mt-3 mb-0 flex items-baseline gap-3 text-[34px] leading-[1.08] font-semibold tracking-[-0.03em] @[640px]:text-[48px]">
              {title}
              <span className="text-[18px] font-medium tabular-nums @[640px]:text-[22px]" style={{ color: p.faint }}>
                {roles.length}
              </span>
            </h2>
            {description && <p className="mt-3 mb-0 max-w-[480px] text-[16px] leading-[1.6]" style={{ color: p.muted }}>{description}</p>}
          </div>
          <div className="w-full @[760px]:w-[260px]">
            <label htmlFor={`${uid}-q`} className="sr-only">
              Search roles
            </label>
            <input id={`${uid}-q`} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search roles or cities" className="h-11 w-full rounded-full border px-4 text-[16px] outline-none focus-visible:ring-2 @[760px]:text-[14px]" style={{ background: p.field, borderColor: p.border, color: p.text, ...ring }} />
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 @[760px]:flex-row @[760px]:items-center @[760px]:justify-between">
          <div role="group" aria-label="Department" className="-mx-6 flex gap-1.5 overflow-x-auto px-6 [scrollbar-width:none] @[760px]:mx-0 @[760px]:flex-wrap @[760px]:px-0 [&::-webkit-scrollbar]:hidden">
            {depts.map((d) => {
              const n = roles.filter((r) => (d === "All" || r.department === d) && matchesBase(r)).length;
              const on = dept === d;
              return (
                <button key={d} type="button" aria-pressed={on} onClick={() => setDept(d)} className={cn("relative h-9 shrink-0 cursor-pointer rounded-full border px-3.5 text-[13px] font-medium whitespace-nowrap", focus)} style={{ borderColor: on ? p.on : p.border, background: "transparent", color: on ? p.onText : n ? p.muted : p.faint, ...ring }}>
                  {on && <motion.span layoutId={`${uid}-dept`} className="absolute inset-0 rounded-full" style={{ background: p.on }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 34 }} />}
                  <span className="relative">
                    {d} <span style={{ opacity: 0.55 }}>{n}</span>
                  </span>
                </button>
              );
            })}
          </div>
          <div role="group" aria-label="Work mode" className="flex shrink-0 gap-1.5">
            {MODES.map((m) => {
              const on = modes.includes(m);
              return (
                <button key={m} type="button" aria-pressed={on} onClick={() => setModes((v) => (on ? v.filter((x) => x !== m) : [...v, m]))} className={cn("flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-[13px] font-medium", focus)} style={{ borderColor: on ? p.on : p.border, background: on ? p.chip : "transparent", color: on ? p.text : p.muted, ...ring }}>
                  <span className="flex h-3.5 w-3.5 items-center justify-center rounded-[4px] border" style={{ borderColor: on ? p.on : p.border, background: on ? p.on : "transparent", color: p.onText }} aria-hidden="true">
                    {on && (
                      <svg width="9" height="9" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <path d="m3 8.5 3 3 7-7" />
                      </svg>
                    )}
                  </span>
                  {m}
                </button>
              );
            })}
          </div>
        </div>

        <p className="m-0 mt-6 flex items-center justify-between text-[13px] tabular-nums" style={{ color: p.faint }}>
          <span aria-live="polite">
            {list.length} {list.length === 1 ? "role" : "roles"}
            {filtered ? " match" : ""}
          </span>
          {filtered && (
            <button type="button" onClick={clear} className={cn("cursor-pointer rounded border-0 bg-transparent p-0 underline underline-offset-4", focus)} style={{ color: p.muted, ...ring }}>
              Clear filters
            </button>
          )}
        </p>

        {list.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed px-6 py-12 text-center" style={{ borderColor: p.border }}>
            <p className="m-0 text-[17px] font-medium">No roles match right now</p>
            <p className="m-0 mt-2 text-[14.5px]" style={{ color: p.muted }}>
              Try fewer filters, or get an email when something opens below.
            </p>
          </div>
        ) : (
          <div className="mt-4 flex flex-col gap-8">
            <AnimatePresence initial={false} mode="popLayout">
              {grouped.map((g) => (
                <motion.div key={g.d} layout={!reduce} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={reduce ? undefined : { opacity: 0 }}>
                  <h3 className="m-0 mb-2 text-[13px] font-medium tracking-[0.08em] uppercase" style={{ color: p.faint }}>
                    {g.d} <span className="tabular-nums">· {g.items.length}</span>
                  </h3>
                  <ul className="m-0 list-none overflow-hidden rounded-xl border p-0" style={{ borderColor: p.border, background: p.card }}>
                    <AnimatePresence initial={false}>
                      {g.items.map((r) => {
                        const isOpen = open === r.id;
                        const fresh = r.posted && daysBetween(r.posted, ref) <= 7;
                        return (
                          <motion.li key={r.id} layout={!reduce} initial={reduce ? false : { opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={reduce ? undefined : { opacity: 0, height: 0 }} className="border-t first:border-t-0" style={{ borderColor: p.border }}>
                            <h4 className="m-0">
                              <button type="button" aria-expanded={isOpen} aria-controls={`${uid}-${r.id}`} onClick={() => setOpen(isOpen ? null : r.id)} className={cn("group grid w-full cursor-pointer grid-cols-[1fr_auto] items-center gap-3 border-0 bg-transparent px-5 py-4 text-left @[640px]:grid-cols-[1.6fr_1fr_auto] @[640px]:gap-6", focus)} style={{ color: p.text, ...ring, ["--tw-ring-offset-color" as string]: p.card }}>
                                <span className="min-w-0">
                                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1 @[640px]:flex-nowrap">
                                    <span className="text-[16px] font-medium @[640px]:truncate">{r.title}</span>
                                    {fresh && (
                                      <span className="shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-semibold" style={{ background: p.ok, color: "var(--foreground)" }}>
                                        New
                                      </span>
                                    )}
                                  </span>
                                  <span className="mt-0.5 block text-[13px] @[640px]:hidden" style={{ color: p.faint }}>
                                    {r.location} · {r.mode}
                                  </span>
                                </span>
                                <span className="hidden text-[14px] @[640px]:block" style={{ color: p.muted }}>
                                  {r.location} · {r.mode}
                                </span>
                                <motion.span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-full border" style={{ borderColor: p.border }} animate={{ rotate: isOpen ? 45 : 0 }} transition={{ duration: reduce ? 0 : 0.2 }}>
                                  <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                                    <path d="M8 3v10M3 8h10" />
                                  </svg>
                                </motion.span>
                              </button>
                            </h4>
                            <AnimatePresence initial={false}>
                              {isOpen && (
                                <motion.div id={`${uid}-${r.id}`} role="region" aria-label={r.title} initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={reduce ? undefined : { height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden">
                                  <div className="grid gap-5 px-5 pb-5 @[640px]:grid-cols-[1.6fr_1fr] @[640px]:gap-6">
                                    <div>
                                      {r.summary && <p className="m-0 text-[15px] leading-[1.6]" style={{ color: p.muted }}>{r.summary}</p>}
                                      {r.highlights && r.highlights.length > 0 && (
                                        <ul className="m-0 mt-3 flex list-none flex-wrap gap-1.5 p-0">
                                          {r.highlights.map((h) => (
                                            <li key={h} className="rounded-full px-2.5 py-1 text-[12.5px]" style={{ background: p.chip, color: p.text }}>
                                              {h}
                                            </li>
                                          ))}
                                        </ul>
                                      )}
                                    </div>
                                    <div className="flex flex-col gap-3">
                                      <dl className="m-0 grid grid-cols-2 gap-2 text-[13px]">
                                        {r.type && (
                                          <div>
                                            <dt style={{ color: p.faint }}>Type</dt>
                                            <dd className="m-0 mt-0.5">{r.type}</dd>
                                          </div>
                                        )}
                                        {r.salary && (
                                          <div>
                                            <dt style={{ color: p.faint }}>Pay</dt>
                                            <dd className="m-0 mt-0.5 tabular-nums">{r.salary}</dd>
                                          </div>
                                        )}
                                      </dl>
                                      {r.href && (
                                        <a href={r.href} className={cn("inline-flex h-10 items-center justify-center gap-2 self-start rounded-full px-4 text-[14px] font-medium no-underline transition-opacity hover:opacity-90", focus)} style={{ background: p.on, color: p.onText, ...ring, ["--tw-ring-offset-color" as string]: p.card }}>
                                          View and apply<span className="sr-only">: {r.title}</span> →
                                        </a>
                                      )}
                                    </div>
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </motion.li>
                        );
                      })}
                    </AnimatePresence>
                  </ul>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

        {onNotify !== null && (
          <div className="mt-10 flex flex-col gap-4 rounded-xl border p-5 @[760px]:flex-row @[760px]:items-center @[760px]:justify-between @[640px]:p-6" style={{ borderColor: p.border }}>
            <div>
              <p className="m-0 text-[16px] font-medium">Nothing for you yet?</p>
              <p className="m-0 mt-1 text-[14px]" style={{ color: p.muted }}>
                Get one email when a {dept === "All" ? "" : `${dept.toLowerCase()} `}role opens. No newsletter.
              </p>
            </div>
            {notify === "done" ? (
              <p role="status" className="m-0 text-[14px]" style={{ color: p.ok }}>
                Done. We will email {email.trim()}.
              </p>
            ) : (
              <form noValidate onSubmit={submitNotify} className="flex w-full flex-col gap-1 @[760px]:w-auto">
                <div className="flex gap-2">
                  <label htmlFor={`${uid}-n`} className="sr-only">
                    Email for new roles
                  </label>
                  <input
                    id={`${uid}-n`}
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    aria-invalid={emailErr || undefined}
                    aria-describedby={`${uid}-ne`}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setEmailErr(false);
                      setNotify("idle");
                    }}
                    className="h-10 w-full min-w-0 rounded-full border px-4 text-[16px] outline-none focus-visible:ring-2 @[760px]:w-[220px] @[760px]:text-[14px]"
                    style={{ background: p.field, borderColor: emailErr ? p.error : p.border, color: p.text, ...ring }}
                  />
                  <button type="submit" disabled={notify === "loading"} className={cn("h-10 shrink-0 cursor-pointer rounded-full border-0 px-4 text-[14px] font-medium disabled:cursor-wait disabled:opacity-60", focus)} style={{ background: p.on, color: p.onText, ...ring }}>
                    {notify === "loading" ? "Saving..." : "Notify me"}
                  </button>
                </div>
                <p id={`${uid}-ne`} role="alert" className="m-0 min-h-[18px] px-1 text-[12.5px]" style={{ color: p.error }}>
                  {emailErr ? "Add a valid email address." : notify === "error" ? "Could not save that. Please try again." : ""}
                </p>
              </form>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export default OpenRolesBoard;
