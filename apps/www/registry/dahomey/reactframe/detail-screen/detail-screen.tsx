"use client";

/**
 * Detail Screen, from ReactFrame (https://reactframe.com).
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

export interface DetailField {
  key: string;
  label: string;
  value: string;
  editable?: boolean;
  type?: "text" | "email" | "url" | "select";
  options?: string[];
}

export interface DetailEvent {
  id: string;
  who: string;
  what: string;
  when: string;
}

export interface DetailScreenProps {
  record?: { name: string; subtitle: string; avatar?: string; status: string; since: string };
  stats?: { label: string; value: string }[];
  fields?: DetailField[];
  tags?: string[];
  owner?: { name: string; avatar?: string };
  events?: DetailEvent[];
  onFieldChange?: (key: string, value: string) => void;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 62%, transparent)", faint: "color-mix(in srgb, var(--foreground) 36%, transparent)", card: "var(--surface-1)", side: "var(--surface-1)", border: "color-mix(in srgb, var(--foreground) 9%, transparent)", chip: "color-mix(in srgb, var(--foreground) 6%, transparent)", hover: "color-mix(in srgb, var(--foreground) 3.5%, transparent)", input: "var(--surface-1)", on: "var(--foreground)", onText: "var(--background)", green: "var(--brand-3)", accent: "var(--primary)", ring: "color-mix(in srgb, var(--foreground) 60%, transparent)", pop: "var(--surface-2)", shadow: "var(--foreground) 80%, transparent)" },
  light: { bg: "var(--background)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 62%, transparent)", faint: "color-mix(in srgb, var(--foreground) 40%, transparent)", card: "var(--surface-1)", side: "var(--background)", border: "color-mix(in srgb, var(--foreground) 9%, transparent)", chip: "color-mix(in srgb, var(--foreground) 5%, transparent)", hover: "color-mix(in srgb, var(--foreground) 2.5%, transparent)", input: "var(--background)", on: "var(--foreground)", onText: "var(--background)", green: "var(--brand-3)", accent: "var(--primary)", ring: "color-mix(in srgb, var(--foreground) 50%, transparent)", pop: "var(--surface-1)", shadow: "var(--foreground) 25%, transparent)" },
};
const TAG_COLORS = ["var(--primary)", "var(--brand-2)", "var(--brand-3)", "var(--muted-foreground)", "var(--foreground)", "var(--destructive)"];

const DEFAULT_RECORD = { name: "Studio Lagune", subtitle: "Design agency · Berlin, Germany", avatar: undefined, status: "Customer", since: "Customer since Mar 2023" };
const DEFAULT_STATS = [
  { label: "Lifetime value", value: "$184,200" },
  { label: "Open deals", value: "3" },
  { label: "Seats", value: "42" },
  { label: "Health", value: "92 / 100" },
];
const DEFAULT_FIELDS: DetailField[] = [
  { key: "contact", label: "Main contact", value: "Yao Tchibozo", editable: true },
  { key: "email", label: "Email", value: "priya@example.com", editable: true, type: "email" },
  { key: "website", label: "Website", value: "example.com", editable: true, type: "url" },
  { key: "plan", label: "Plan", value: "Enterprise", editable: true, type: "select", options: ["Team", "Business", "Enterprise"] },
  { key: "industry", label: "Industry", value: "Design and creative", editable: true },
  { key: "size", label: "Company size", value: "51–200 people", editable: true, type: "select", options: ["1–10 people", "11–50 people", "51–200 people", "200+ people"] },
  { key: "id", label: "Account ID", value: "acc_7Q2XH9" },
  { key: "renewal", label: "Renewal", value: "14 Mar 2027" },
];
const DEFAULT_EVENTS: DetailEvent[] = [
  { id: "e1", who: "Awa Hountondji", what: "upgraded the plan to Enterprise", when: "2 days ago" },
  { id: "e2", who: "Yao Tchibozo", what: "added 6 seats", when: "Last week" },
  { id: "e3", who: "Koffi Houngbo", what: "logged a call: renewal looks safe", when: "Oct 18" },
  { id: "e4", who: "System", what: "sent invoice NX-2026-0298", when: "Oct 1" },
];

type Tab = "overview" | "activity" | "notes";

export function DetailScreen({ record = DEFAULT_RECORD, stats = DEFAULT_STATS, fields: fieldsProp = DEFAULT_FIELDS, tags: tagsProp = ["Enterprise", "Design", "Priority"], owner = { name: "Awa Hountondji", avatar: "/demo-media/avatars/bot-kinetic.webp" }, events = DEFAULT_EVENTS, onFieldChange, theme: themeProp, className }: DetailScreenProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [fields, setFields] = React.useState(fieldsProp);
  const [editing, setEditing] = React.useState<string | null>(null);
  const [draft, setDraft] = React.useState("");
  const [saved, setSaved] = React.useState<string | null>(null);
  const [tab, setTab] = React.useState<Tab>("overview");
  const [tags, setTags] = React.useState(tagsProp);
  const [tagDraft, setTagDraft] = React.useState("");
  const [addingTag, setAddingTag] = React.useState(false);
  const [notes, setNotes] = React.useState<{ id: string; text: string; when: string }[]>([{ id: "n0", text: "Wants SSO for their contractors before renewal.", when: "Oct 22" }]);
  const [noteDraft, setNoteDraft] = React.useState("");
  const [more, setMore] = React.useState(false);
  const [following, setFollowing] = React.useState(false);
  const seq = React.useRef(0);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  React.useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  React.useEffect(() => {
    if (!more) return;
    const down = (e: MouseEvent) => !(e.target as HTMLElement).closest("[data-more]") && setMore(false);
    const key = (e: KeyboardEvent) => e.key === "Escape" && setMore(false);
    document.addEventListener("mousedown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("mousedown", down);
      document.removeEventListener("keydown", key);
    };
  }, [more]);

  const startEdit = (f: DetailField) => {
    setEditing(f.key);
    setDraft(f.value);
  };
  const commit = (f: DetailField) => {
    const v = draft.trim();
    setEditing(null);
    if (!v || v === f.value) return;
    setFields((fs) => fs.map((x) => (x.key === f.key ? { ...x, value: v } : x)));
    onFieldChange?.(f.key, v);
    setSaved(f.key);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setSaved(null), 1600);
  };
  const focusInput = React.useCallback((el: HTMLInputElement | HTMLSelectElement | null) => {
    if (!el) return;
    el.focus();
    if (el instanceof HTMLInputElement) el.select();
  }, []);

  const ring = { ["--tw-ring-color" as string]: p.ring, ["--tw-ring-offset-color" as string]: p.card } as React.CSSProperties;
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
  const tagColor = (t: string) => TAG_COLORS[[...t].reduce((s, c) => s + c.charCodeAt(0), 0) % TAG_COLORS.length];

  return (
    <section className={cn("@container w-full", className)} style={{ background: p.bg, color: p.text }}>
      <div className="mx-auto max-w-6xl px-4 py-10 @[640px]:px-6 @[640px]:py-14">
        <div className="overflow-hidden rounded-xl border" style={{ background: p.card, borderColor: p.border }}>
          {/* Header */}
          <div className="border-b p-5 @[640px]:p-6" style={{ borderColor: p.border }}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex min-w-0 items-center gap-4">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl text-[22px] font-bold" style={{ background: "var(--primary)", color: "var(--foreground)" }} aria-hidden="true">
                  {record.name[0]}
                </span>
                <div className="min-w-0">
                  <h1 className="m-0 flex flex-wrap items-center gap-2 text-[22px] font-semibold tracking-[-0.02em]">
                    {record.name}
                    <span className="rounded-full px-2 py-0.5 text-[11.5px] font-semibold" style={{ background: p.chip, color: p.green }}>
                      {record.status}
                    </span>
                  </h1>
                  <p className="m-0 mt-0.5 text-[13.5px]" style={{ color: p.muted }}>
                    {record.subtitle}
                  </p>
                  <p className="m-0 mt-0.5 text-[12px]" style={{ color: p.faint }}>
                    {record.since}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" aria-pressed={following} onClick={() => setFollowing((f) => !f)} className={cn("h-9 cursor-pointer rounded-lg border bg-transparent px-3.5 text-[13px]", focus)} style={{ borderColor: p.border, color: following ? p.green : p.text, ...ring }}>
                  {following ? "✓ Following" : "Follow"}
                </button>
                <button type="button" className={cn("h-9 cursor-pointer rounded-lg border-0 px-3.5 text-[13px] font-medium", focus)} style={{ background: p.on, color: p.onText, ...ring }}>
                  New deal
                </button>
                <div className="relative" data-more>
                  <button type="button" aria-label="More actions" aria-haspopup="menu" aria-expanded={more} onClick={() => setMore((m) => !m)} className={cn("flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border bg-transparent", focus)} style={{ borderColor: p.border, color: p.muted, ...ring }}>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <circle cx="5" cy="12" r="1.8" />
                      <circle cx="12" cy="12" r="1.8" />
                      <circle cx="19" cy="12" r="1.8" />
                    </svg>
                  </button>
                  <AnimatePresence>
                    {more && (
                      <motion.div initial={reduce ? false : { opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: -4 }} transition={{ duration: 0.14 }} className="absolute right-0 z-20 mt-1.5 w-48 rounded-xl border p-1.5" style={{ background: p.pop, borderColor: p.border, boxShadow: p.shadow }} role="menu">
                        {["Merge with…", "Export as CSV", "Copy account ID", "Archive"].map((l) => (
                          <button
                            key={l}
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              if (l === "Copy account ID") navigator.clipboard?.writeText(fields.find((f) => f.key === "id")?.value ?? "").catch(() => {});
                              setMore(false);
                            }}
                            className={cn("flex w-full cursor-pointer rounded-lg border-0 bg-transparent px-2.5 py-1.5 text-left text-[13px] hover:bg-[var(--ds-h)]", focus)}
                            style={{ color: l === "Archive" ? "var(--destructive)" : p.text, ["--ds-h" as string]: p.hover, ...ring }}
                          >
                            {l}
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
            <dl className="m-0 mt-5 grid grid-cols-2 gap-3 @[720px]:grid-cols-4">
              {stats.map((s) => (
                <div key={s.label} className="rounded-xl px-3.5 py-3" style={{ background: p.chip }}>
                  <dt className="text-[12px]" style={{ color: p.faint }}>
                    {s.label}
                  </dt>
                  <dd className="m-0 mt-0.5 text-[17px] font-semibold tabular-nums">{s.value}</dd>
                </div>
              ))}
            </dl>
            <div role="tablist" aria-label="Record sections" className="mt-5 -mb-5 flex gap-1 @[640px]:-mb-6">
              {(
                [
                  ["overview", "Overview"],
                  ["activity", "Activity"],
                  ["notes", `Notes ${notes.length}`],
                ] as [Tab, string][]
              ).map(([id, l]) => (
                <button key={id} type="button" role="tab" aria-selected={tab === id} aria-controls={`${uid}-panel`} onClick={() => setTab(id)} className={cn("relative cursor-pointer border-0 bg-transparent px-3 pt-1 pb-3 text-[13px]", focus)} style={{ color: tab === id ? p.text : p.muted, ...ring }}>
                  {l}
                  {tab === id && <motion.span layoutId={`${uid}-tab`} className="absolute inset-x-2 bottom-0 h-[2px] rounded-full" style={{ background: p.on }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 38 }} />}
                </button>
              ))}
            </div>
          </div>

          <div className="grid @[880px]:grid-cols-[1fr_300px]">
            <div id={`${uid}-panel`} role="tabpanel" className="min-w-0 p-5 @[640px]:p-6">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={tab} initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0 }} transition={{ duration: 0.16 }}>
                  {tab === "overview" && (
                    <>
                      <div className="flex items-center justify-between">
                        <h2 className="m-0 text-[14px] font-semibold">Details</h2>
                        <span className="text-[12px]" style={{ color: p.faint }}>
                          Click a value to edit
                        </span>
                      </div>
                      <dl className="m-0 mt-3 grid @[560px]:grid-cols-2">
                        {fields.map((f) => (
                          <div key={f.key} className="border-t py-3 @[560px]:pr-4" style={{ borderColor: p.border }}>
                            <dt className="flex items-center gap-2 text-[12px]" style={{ color: p.faint }}>
                              {f.label}
                              <AnimatePresence>
                                {saved === f.key && (
                                  <motion.span initial={reduce ? false : { opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }} exit={reduce ? undefined : { opacity: 0 }} style={{ color: p.green }} role="status">
                                    Saved
                                  </motion.span>
                                )}
                              </AnimatePresence>
                            </dt>
                            <dd className="m-0 mt-1">
                              {editing === f.key ? (
                                f.type === "select" ? (
                                  <select
                                    ref={focusInput}
                                    value={draft}
                                    aria-label={f.label}
                                    onChange={(e) => setDraft(e.target.value)}
                                    onBlur={() => commit(f)}
                                    onKeyDown={(e) => {
                                      if (e.key === "Enter") commit(f);
                                      if (e.key === "Escape") setEditing(null);
                                    }}
                                    className={cn("h-8 w-full rounded-md border px-2 text-[13.5px]", focus)}
                                    style={{ borderColor: p.ring, background: p.input, color: p.text, ...ring }}
                                  >
                                    {f.options?.map((o) => (
                                      <option key={o}>{o}</option>
                                    ))}
                                  </select>
                                ) : (
                                  <input
                                    ref={focusInput}
                                    type={f.type === "email" ? "email" : "text"}
                                    value={draft}
                                    aria-label={f.label}
                                    onChange={(e) => setDraft(e.target.value)}
                                    onBlur={() => commit(f)}
                                    onKeyDown={(e) => {
                                      if (e.key === "Enter") commit(f);
                                      if (e.key === "Escape") {
                                        e.preventDefault();
                                        setEditing(null);
                                      }
                                    }}
                                    className={cn("h-8 w-full rounded-md border px-2 text-[13.5px]", focus)}
                                    style={{ borderColor: p.ring, background: p.input, color: p.text, ...ring }}
                                  />
                                )
                              ) : f.editable ? (
                                <button type="button" onClick={() => startEdit(f)} aria-label={`${f.label}: ${f.value}. Edit`} className={cn("group -mx-1.5 flex w-full cursor-text items-center justify-between gap-2 rounded-md border-0 bg-transparent px-1.5 py-1 text-left text-[13.5px] hover:bg-[var(--ds-h)]", focus)} style={{ color: f.type === "url" || f.type === "email" ? p.accent : p.text, ["--ds-h" as string]: p.hover, ...ring }}>
                                  <span className="truncate">{f.value}</span>
                                  <svg className="shrink-0 opacity-0 transition-opacity group-hover:opacity-100" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={p.faint} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z" />
                                  </svg>
                                </button>
                              ) : (
                                <span className="block py-1 font-mono text-[13px]" style={{ color: p.muted }}>
                                  {f.value}
                                </span>
                              )}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </>
                  )}
                  {tab === "activity" && (
                    <ol className="m-0 list-none p-0">
                      {events.map((e, i) => (
                        <motion.li key={e.id} initial={reduce ? false : { opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: reduce ? 0 : i * 0.05 }} className="relative flex gap-3 pb-5">
                          {i < events.length - 1 && <span className="absolute top-6 bottom-0 left-[11px] w-px" style={{ background: p.border }} aria-hidden="true" />}
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold" style={{ background: p.chip, color: p.muted }} aria-hidden="true">
                            {e.who[0]}
                          </span>
                          <p className="m-0 text-[13.5px]" style={{ color: p.muted }}>
                            <span className="font-medium" style={{ color: p.text }}>
                              {e.who}
                            </span>{" "}
                            {e.what}
                            <span className="block text-[12px]" style={{ color: p.faint }}>
                              {e.when}
                            </span>
                          </p>
                        </motion.li>
                      ))}
                    </ol>
                  )}
                  {tab === "notes" && (
                    <div>
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (!noteDraft.trim()) return;
                          seq.current += 1;
                          setNotes((n) => [{ id: `n${seq.current}`, text: noteDraft.trim(), when: "Just now" }, ...n]);
                          setNoteDraft("");
                        }}
                      >
                        <label htmlFor={`${uid}-note`} className="sr-only">
                          Add a note
                        </label>
                        <textarea id={`${uid}-note`} rows={3} value={noteDraft} onChange={(e) => setNoteDraft(e.target.value)} placeholder="Add a note for your team…" className={cn("w-full resize-none rounded-xl border p-3 text-[13.5px]", focus)} style={{ borderColor: p.border, background: p.input, color: p.text, ...ring }} />
                        <div className="mt-2 flex justify-end">
                          <button type="submit" disabled={!noteDraft.trim()} className={cn("h-8 cursor-pointer rounded-lg border-0 px-3.5 text-[12.5px] font-medium disabled:cursor-not-allowed disabled:opacity-40", focus)} style={{ background: p.on, color: p.onText, ...ring }}>
                            Save note
                          </button>
                        </div>
                      </form>
                      <ul className="m-0 mt-3 flex list-none flex-col gap-2 p-0">
                        <AnimatePresence initial={false}>
                          {notes.map((n) => (
                            <motion.li key={n.id} layout={!reduce} initial={reduce ? false : { opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl border p-3.5" style={{ borderColor: p.border }}>
                              <p className="m-0 text-[13.5px] leading-[1.55]">{n.text}</p>
                              <p className="m-0 mt-1.5 text-[11.5px]" style={{ color: p.faint }}>
                                {owner.name} · {n.when}
                              </p>
                            </motion.li>
                          ))}
                        </AnimatePresence>
                      </ul>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Sidebar */}
            <aside className="border-t p-5 @[640px]:p-6 @[880px]:border-t-0 @[880px]:border-l" style={{ borderColor: p.border, background: p.side }} aria-label="About this record">
              <h3 className="m-0 text-[12px] font-medium tracking-wide uppercase" style={{ color: p.faint }}>
                Owner
              </h3>
              <div className="mt-2 flex items-center gap-2.5">
                {owner.avatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={owner.avatar} alt="" className="h-8 w-8 rounded-full object-cover" />
                ) : (
                  <span className="flex h-8 w-8 items-center justify-center rounded-full text-[12px] font-semibold" style={{ background: p.chip }}>
                    {owner.name[0]}
                  </span>
                )}
                <span className="text-[13.5px] font-medium">{owner.name}</span>
              </div>

              <h3 className="m-0 mt-6 text-[12px] font-medium tracking-wide uppercase" style={{ color: p.faint }}>
                Tags
              </h3>
              <ul className="m-0 mt-2 flex list-none flex-wrap gap-1.5 p-0">
                <AnimatePresence initial={false} mode="popLayout">
                  {tags.map((t) => (
                    <motion.li key={t} layout={!reduce} initial={reduce ? false : { opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={reduce ? undefined : { opacity: 0, scale: 0.8 }}>
                      <span className="flex h-7 items-center gap-1.5 rounded-full border pr-1 pl-2.5 text-[12.5px]" style={{ borderColor: p.border }}>
                        <span className="h-1.5 w-1.5 rounded-full" style={{ background: tagColor(t) }} aria-hidden="true" />
                        {t}
                        <button type="button" aria-label={`Remove tag ${t}`} onClick={() => setTags((x) => x.filter((y) => y !== t))} className={cn("flex h-5 w-5 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-[13px]", focus)} style={{ color: p.faint, ...ring }}>
                          ×
                        </button>
                      </span>
                    </motion.li>
                  ))}
                  <motion.li key="__add" layout={!reduce}>
                    {addingTag ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          const t = tagDraft.trim();
                          if (t && !tags.includes(t)) setTags((x) => [...x, t]);
                          setTagDraft("");
                          setAddingTag(false);
                        }}
                      >
                        <input ref={focusInput} value={tagDraft} onChange={(e) => setTagDraft(e.target.value)} onBlur={() => setAddingTag(false)} onKeyDown={(e) => e.key === "Escape" && setAddingTag(false)} aria-label="New tag" placeholder="Tag name" className={cn("h-7 w-28 rounded-full border px-2.5 text-[12.5px]", focus)} style={{ borderColor: p.ring, background: p.input, color: p.text, ...ring }} />
                      </form>
                    ) : (
                      <button type="button" onClick={() => setAddingTag(true)} className={cn("h-7 cursor-pointer rounded-full border border-dashed bg-transparent px-2.5 text-[12.5px]", focus)} style={{ borderColor: p.faint, color: p.muted, ...ring }}>
                        + Add tag
                      </button>
                    )}
                  </motion.li>
                </AnimatePresence>
              </ul>

              <h3 className="m-0 mt-6 text-[12px] font-medium tracking-wide uppercase" style={{ color: p.faint }}>
                Open deals
              </h3>
              <ul className="m-0 mt-2 flex list-none flex-col gap-1.5 p-0">
                {[
                  ["Expansion: 20 seats", "$9,600", "Proposal"],
                  ["SSO add-on", "$4,800", "Negotiation"],
                  ["Training package", "$2,400", "Qualified"],
                ].map(([n, v, s]) => (
                  <li key={n} className="rounded-lg border px-3 py-2" style={{ borderColor: p.border }}>
                    <span className="flex items-center justify-between gap-2 text-[13px]">
                      <span className="truncate">{n}</span>
                      <span className="font-medium tabular-nums">{v}</span>
                    </span>
                    <span className="text-[11.5px]" style={{ color: p.faint }}>
                      {s}
                    </span>
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}

export default DetailScreen;
